/**
 * Tipos fortemente tipados para erros da API backend.
 * Baseado nos schemas reais de `GeneralExceptionHandler` e DTOs `ErrorResponseDTO`.
 */

export type HttpStatusCode =
  | 0
  | 400
  | 401
  | 403
  | 404
  | 405
  | 409
  | 415
  | 421
  | 422
  | 429
  | 500;

export type ErrorSource =
  | 'API_ERROR'
  | 'VALIDATION_ERROR'
  | 'BUSINESS_ERROR'
  | 'AUTH_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export type ErrorCategory =
  | 'FIELD_ERROR'
  | 'INLINE_ERROR'
  | 'TOAST_ERROR'
  | 'PAGE_ERROR'
  | 'REDIRECT_ERROR'
  | 'SESSION_ERROR';

export interface ErrorDetail {
  readonly field: string;
  readonly message: string;
}

/**
 * Payload bruto do backend — `ErrorResponseDTO.ErrorResponse`.
 * Campos conforme `GeneralExceptionHandler`:
 *  - status: number
 *  - code: string
 *  - message: string | null
 *  - retryAfter: number | null
 *  - errors: string[] | null
 */
export interface BackendErrorPayload {
  readonly status: number;
  readonly code: string;
  readonly message: string | null;
  readonly retryAfter: number | null;
  readonly errors: readonly string[] | null;
}

/**
 * Payload bruto de desafio 2FA (202).
 * Gerado por `TwoFactorRequiredException` / `MfaAuthService.login`
 */
export interface TwoFactorChallengePayload {
  readonly authenticated: false;
  readonly requiresTwoFactor: true;
  readonly challengeId: string;
  readonly expiresAt: string;
  readonly methods: readonly string[];
}

/**
 * Modelo normalizado interno — derivado do schema real mas com garantias de UI.
 * Preserva `code` e `message` originais para BUSINESS_ERROR.
 */
export interface FrontendApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly details: readonly ErrorDetail[];
  readonly source: ErrorSource;
  readonly category: ErrorCategory;
  readonly retryAfterSeconds: number | null;
  readonly traceId: string | null;
  readonly timestamp: string;
}

export type BusinessErrorCode =
  | 'EXERCISE_CLOSED'
  | 'RELEASES_DISABLED'
  | 'UNBALANCED_ENTRY'
  | 'INSUFFICIENT_LINES'
  | 'INVALID_ACCOUNTS'
  | 'INVALID_STATUS'
  | 'DEFINITIVE_EXISTS'
  | 'ALREADY_DEFINITIVE'
  | 'UNBALANCED_BLANCETE'
  | 'ALREADY_CLOSED'
  | 'DRAFTS_PENDING'
  | 'CANNOT_ANNUL_RECTIFICATION'
  | 'INVALID_DATE'
  | 'SYSTEM_LAUNCH_TYPE'
  | 'COMPANY_MISMATCH'
  | 'BOTH_DEBIT_CREDIT'
  | 'EXCHANGE_RATE_REQUIRED'
  | 'INVALID_ACCOUNT_LEVEL'
  | 'HAS_RECENT_MOVEMENTS'
  | 'INVALID_REPORT_TYPE'
  | 'INVALID_PERIOD'
  | 'CATEGORY_INACTIVE'
  | 'DOCUMENTO_BLOQUEADO'
  | 'SAFT_ACEITE'
  | 'INVALID_CHANNEL'
  | 'PHONE_EXISTS'
  | 'ALREADY_ACTIVE'
  | 'ALREADY_INACTIVE'
  | 'ALREADY_ENABLED'
  | 'ALREADY_QUALIFIED'
  | 'ALREADY_DISQUALIFIED'
  | 'ALREADY_DELETED'
  | 'ALREADY_DISPOSED'
  | 'ASSET_DISPOSED'
  | 'INVALID_ASSET_STATUS'
  | 'FULLY_DEPRECIATED'
  | 'FILE_TOO_LARGE'
  | 'CHALLENGE_EXPIRED'
  | 'CHALLENGE_LOCKED'
  | 'PLAN_VALIDATION'
  | 'CONVERSAO_INVALIDA'
  | 'LOTE_INSUFICIENTE'
  | 'IDEMPOTENCY_KEY_EXISTS'
  | 'ACTIVATION_FAILED'
  | 'DEACTIVATION_FAILED'
  | 'HAS_RECENT_MOVEMENTS'
  | 'PROOF_REQUIRED';

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'MALFORMED_BODY'
  | 'INVALID_DATA'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'ITEM_NOT_FOUND'
  | 'ITEM_ALREADY_EXISTS'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'MISDIRECTED_REQUEST'
  | 'RATE_LIMIT_EXCEEDED'
  | 'INTERNAL_SERVER_ERROR'
  | BusinessErrorCode
  | string;

export function isFrontendApiError(value: unknown): value is FrontendApiError {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['status'] === 'number' &&
    typeof obj['code'] === 'string' &&
    typeof obj['message'] === 'string' &&
    Array.isArray(obj['details']) &&
    typeof obj['source'] === 'string' &&
    typeof obj['category'] === 'string'
  );
}

export function isBackendErrorPayload(value: unknown): value is BackendErrorPayload {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['status'] === 'number' &&
    typeof obj['code'] === 'string' &&
    (typeof obj['message'] === 'string' || obj['message'] === null) &&
    (typeof obj['retryAfter'] === 'number' || obj['retryAfter'] === null || typeof obj['retryAfter'] === 'string') &&
    (Array.isArray(obj['errors']) || obj['errors'] === null || obj['errors'] === undefined)
  );
}

export function isTwoFactorChallengePayload(value: unknown): value is TwoFactorChallengePayload {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    obj['requiresTwoFactor'] === true &&
    typeof obj['challengeId'] === 'string' &&
    typeof obj['expiresAt'] === 'string'
  );
}
