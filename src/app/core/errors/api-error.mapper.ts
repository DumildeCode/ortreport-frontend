import { HttpErrorResponse } from '@angular/common/http';
import {
  FrontendApiError,
  BackendErrorPayload,
  ErrorSource,
  ErrorCategory,
  ErrorDetail,
  isBackendErrorPayload,
} from './api-error.types';
import { parseValidationErrors } from './validation-error.mapper';
import { getBusinessErrorEntry } from './business-error-map';

/**
 * Pipeline de normalização:
 * HTTP RESPONSE → HttpErrorResponse → Backend Schema Detection → Typed Parser → FrontendError → UI
 */

function extractRetryAfter(headers: unknown): number | null {
  if (headers === null || typeof headers !== 'object') return null;
  const get = (headers as { get?: (name: string) => string | null })['get'];
  if (typeof get !== 'function') return null;
  const raw =
    get.call(headers, 'Retry-After') ?? get.call(headers, 'retry-after') ?? get.call(headers, 'X-Retry-After');
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function inferSource(status: number, code: string): ErrorSource {
  if (status === 0) return 'NETWORK_ERROR';
  if (status === 401 || status === 403) return 'AUTH_ERROR';
  if (status === 400 && code === 'VALIDATION_ERROR') return 'VALIDATION_ERROR';
  if (status === 422) return 'BUSINESS_ERROR';
  if (code === 'RATE_LIMIT_EXCEEDED') return 'API_ERROR';
  if (status >= 400 && status < 500) return 'API_ERROR';
  if (status >= 500) return 'API_ERROR';
  return 'UNKNOWN_ERROR';
}

function inferCategory(status: number, code: string): ErrorCategory {
  if (status === 401) return 'SESSION_ERROR';
  if (status === 403) return 'PAGE_ERROR';
  if (status === 404) return 'PAGE_ERROR';
  if (status === 409) return 'INLINE_ERROR';
  if (status === 422) return 'INLINE_ERROR';
  if (status === 400 && code === 'VALIDATION_ERROR') return 'FIELD_ERROR';
  if (status === 400) return 'INLINE_ERROR';
  if (status === 429) return 'TOAST_ERROR';
  if (status === 415) return 'INLINE_ERROR';
  if (status === 421) return 'TOAST_ERROR';
  if (status >= 500) return 'PAGE_ERROR';
  if (status === 0) return 'TOAST_ERROR';
  return 'TOAST_ERROR';
}

function safeMessageFromPayload(payload: BackendErrorPayload, status: number): string {
  if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
    // Para 500, não expor detalhes internos — sanitizar
    if (status >= 500) {
      // Se backend já sanitizou ("Unexpected internal error"), pode mostrar, senão genérica
      const lower = payload.message.toLowerCase();
      if (lower.includes('unexpected') || lower.includes('internal')) {
        return 'Ocorreu um erro inesperado. Tente novamente.';
      }
      // Mesmo que backend envie algo, evitar stack trace / SQL — preferir genérica
      return 'Ocorreu um erro inesperado. Tente novamente.';
    }
    return payload.message.trim();
  }
  // Sem mensagem, tentar derivar de errors list
  if (payload.errors && payload.errors.length > 0) {
    return payload.errors[0] ?? 'Erro ao processar pedido.';
  }
  return fallbackMessageForStatus(status, payload.code);
}

export function fallbackMessageForStatus(status: number, code: string): string {
  const normalizedCode = code.trim().toUpperCase();
  // Priorizar mapeamento por código conhecido + status
  if (normalizedCode && normalizedCode !== `HTTP_${status}`) {
    const businessEntry = getBusinessErrorEntry(normalizedCode);
    if (businessEntry) return businessEntry.message;
  }
  switch (status) {
    case 0:
      return 'Não foi possível contactar o servidor. Verifique a sua ligação.';
    case 400:
      if (normalizedCode === 'VALIDATION_ERROR') return 'Verifique os campos assinalados.';
      if (normalizedCode === 'MALFORMED_BODY') return 'Pedido malformado. Verifique os dados enviados.';
      if (normalizedCode === 'INVALID_DATA') return 'Dados inválidos.';
      return 'Pedido inválido.';
    case 401:
      return 'Sessão expirada. Por favor faça login novamente.';
    case 403:
      return 'Sem permissão para esta operação.';
    case 404:
      return 'Recurso não encontrado.';
    case 409:
      return 'Conflito: recurso já existe.';
    case 415:
      return 'O ficheiro enviado não possui um formato suportado.';
    case 421:
      return 'Pedido mal direccionado. Tente novamente.';
    case 422: {
      const entry = getBusinessErrorEntry(normalizedCode);
      if (entry) return entry.message;
      return 'Regra de negócio violada.';
    }
    case 429:
      return 'Demasiadas tentativas. Tente novamente mais tarde.';
    case 500:
      return 'Ocorreu um erro inesperado. Tente novamente.';
    default:
      return 'Erro inesperado. Tente novamente.';
  }
}

function buildFrontendError(
  status: number,
  code: string,
  message: string,
  details: readonly ErrorDetail[],
  source: ErrorSource,
  category: ErrorCategory,
  retryAfterSeconds: number | null,
  traceId: string | null,
): FrontendApiError {
  return {
    status,
    code,
    message,
    details,
    source,
    category,
    retryAfterSeconds,
    traceId,
    timestamp: new Date().toISOString(),
  };
}

function extractTraceId(payload: unknown): string | null {
  if (payload === null || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;
  const candidates = ['traceId', 'correlationId', 'requestId', 'trace_id', 'correlation_id'];
  for (const key of candidates) {
    const v = obj[key];
    if (typeof v === 'string' && v.trim().length > 0) return v.trim();
  }
  return null;
}

/**
 * Detecta e normaliza `HttpErrorResponse` para `FrontendApiError`.
 * Aceita apenas formatos previamente identificados (type guards).
 */
export function mapHttpErrorResponse(error: HttpErrorResponse): FrontendApiError {
  const status = error.status;
  const headersRetry = extractRetryAfter(error.headers as unknown);

  // Network / offline (status 0)
  if (status === 0) {
    return buildFrontendError(
      0,
      'NETWORK_ERROR',
      'Não foi possível contactar o servidor. Verifique a sua ligação.',
      [],
      'NETWORK_ERROR',
      'TOAST_ERROR',
      null,
      null,
    );
  }

  const body: unknown = error.error;
  const headerRetryAfter = headersRetry;

  // Tentativa 1: BackendErrorPayload canónico (GeneralExceptionHandler / EntryPoint / AccessDeniedHandler)
  if (isBackendErrorPayload(body)) {
    const payload = body;
    // retryAfter pode vir do body OU do header Retry-After — header tem precedência
    const retryAfterSeconds =
      headerRetryAfter ?? (typeof payload.retryAfter === 'number' ? payload.retryAfter : null);
    const message = safeMessageFromPayload(payload, status);
    const code = payload.code || `HTTP_${status}`;
    const source = inferSource(status, code);
    const category = inferCategory(status, code);
    const traceId = extractTraceId(body);

    // Validation errors: converter errors[] -> details
    if (code === 'VALIDATION_ERROR' && payload.errors) {
      const rawDetails = parseValidationErrors(payload.errors);
      // Humanização leve — mas preservar original para debug
      const details = rawDetails;
      return buildFrontendError(status, code, message, details, source, category, retryAfterSeconds, traceId);
    }

    // Business error 422: preservar code/message originais
    if (status === 422) {
      return buildFrontendError(status, code, message, [], source, category, retryAfterSeconds, traceId);
    }

    // Rate limit
    if (status === 429) {
      return buildFrontendError(status, code, message, [], source, category, retryAfterSeconds, traceId);
    }

    return buildFrontendError(status, code, message, [], source, category, retryAfterSeconds, traceId);
  }

  // Tentativa 2: body é objeto genérico com message/code (ex: CustomAuthenticationEntryPoint produz Map)
  if (body !== null && typeof body === 'object') {
    const obj = body as Record<string, unknown>;
    const codeRaw = obj['code'];
    const msgRaw = obj['message'];
    const errorsRaw = obj['errors'];
    const retryRaw = obj['retryAfter'];
    const traceId = extractTraceId(body);
    if (typeof codeRaw === 'string' || typeof msgRaw === 'string') {
      const code = typeof codeRaw === 'string' && codeRaw.trim().length > 0 ? codeRaw.trim() : `HTTP_${status}`;
      const message =
        typeof msgRaw === 'string' && msgRaw.trim().length > 0
          ? (status >= 500 ? fallbackMessageForStatus(status, code) : msgRaw.trim())
          : fallbackMessageForStatus(status, code);
      const source = inferSource(status, code);
      const category = inferCategory(status, code);
      const retryAfterSeconds =
        headerRetryAfter ?? (typeof retryRaw === 'number' ? retryRaw : null);
      const details =
        Array.isArray(errorsRaw) && errorsRaw.length > 0
          ? parseValidationErrors(errorsRaw as readonly string[])
          : [];
      return buildFrontendError(status, code, message, details, source, category, retryAfterSeconds, traceId);
    }
  }

  // Tentativa 3: body é string (ex: HTML error page ou texto)
  if (typeof body === 'string' && body.trim().length > 0) {
    const code = `HTTP_${status}`;
    const traceId = null;
    // Não expor HTML/stack trace — sanitizar
    const isHtml = body.trim().startsWith('<');
    const message = isHtml || status >= 500 ? fallbackMessageForStatus(status, code) : body.trim().slice(0, 400);
    const source = inferSource(status, code);
    const category = inferCategory(status, code);
    return buildFrontendError(status, code, message, [], source, category, headerRetryAfter, traceId);
  }

  // Fallback: erro sem body reconhecível
  const code = `HTTP_${status}`;
  return buildFrontendError(
    status,
    code,
    fallbackMessageForStatus(status, code),
    [],
    inferSource(status, code),
    inferCategory(status, code),
    headerRetryAfter,
    null,
  );
}

/**
 * Normaliza qualquer `unknown` capturado em `catchError` para `FrontendApiError`.
 * Lida com: HttpErrorResponse, FrontendApiError já normalizado, Error genérico, unknown.
 */
export function parseApiError(error: unknown): FrontendApiError {
  if (error instanceof HttpErrorResponse) {
    return mapHttpErrorResponse(error);
  }
  // Já normalizado (evitar double-wrap)
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'code' in error &&
    'message' in error &&
    'source' in error
  ) {
    const maybe = error as Record<string, unknown>;
    if (
      typeof maybe['status'] === 'number' &&
      typeof maybe['code'] === 'string' &&
      typeof maybe['message'] === 'string'
    ) {
      return error as FrontendApiError;
    }
  }
  // Network-like sem status
  if (error !== null && typeof error === 'object' && 'status' in error) {
    const maybe = error as Record<string, unknown>;
    if (maybe['status'] === 0) {
      return buildFrontendError(
        0,
        'NETWORK_ERROR',
        'Não foi possível contactar o servidor.',
        [],
        'NETWORK_ERROR',
        'TOAST_ERROR',
        null,
        null,
      );
    }
  }
  // Fallback UNKNOWN
  const message =
    error !== null && typeof error === 'object' && 'message' in error && typeof (error as { message: unknown }).message === 'string'
      ? (error as { message: string }).message
      : 'Erro desconhecido.';
  // Sanitizar 500-like messages que possam conter stack
  const sanitized =
    message.length > 500 || message.toLowerCase().includes('exception') || message.toLowerCase().includes('stack')
      ? 'Ocorreu um erro inesperado. Tente novamente.'
      : message;
  return buildFrontendError(0, 'UNKNOWN', sanitized, [], 'UNKNOWN_ERROR', 'TOAST_ERROR', null, null);
}
