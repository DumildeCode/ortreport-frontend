import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { AuthService } from '../services/auth.service';
import { PermissionService } from '../services/permission.service';
import { parseApiError, mapHttpErrorResponse } from '../errors/api-error.mapper';
import { FrontendApiError } from '../errors/api-error.types';

function isAuthRequest(req: HttpRequest<unknown>): boolean {
  return (
    req.url.includes('/api/auth/login') ||
    req.url.includes('/api/auth/2fa/verify') ||
    req.url.includes('/api/auth/2fa/recovery') ||
    req.url.includes('/api/users/authenticate')
  );
}

function shouldHandleGlobally(error: FrontendApiError, req: HttpRequest<unknown>): boolean {
  // Não lidar globalmente com requests de autenticação — deixam componente tratar 401 inválido
  if (isAuthRequest(req) && error.status === 401) return false;
  if (isAuthRequest(req) && error.status === 400) return false;
  // Validation errors são FIELD_ERROR — não fazer toast global
  if (error.category === 'FIELD_ERROR') return false;
  // INLINE_ERROR / PAGE_ERROR — deixar componente decidir (ex: 404 detalhe recurso, 422 business)
  if (error.category === 'INLINE_ERROR' || error.category === 'PAGE_ERROR') {
    // Mas para 500 PAGE_ERROR faz sentido toast global como fallback, porém só se não for tratado inline
    // Para evitar duplicação, interceptor só faz toast para TOAST_ERROR/SESSION_ERROR
    return false;
  }
  return error.category === 'TOAST_ERROR' || error.category === 'SESSION_ERROR';
}

function logDevelopmentError(error: FrontendApiError, req: HttpRequest<unknown>): void {
  // Logs controlados para diagnóstico — nunca expor JWT/secrets/dados sensíveis
  // Só em desenvolvimento (check via hostname)
  const isDev = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  if (!isDev) return;
  const trace = error.traceId ? ` traceId=${error.traceId}` : '';
  // Evitar log de payloads grandes
  // Usar console.debug com prefixo
  // Não logar Authorization header
  // eslint-disable-next-line no-console
  console.debug(`[ApiError] ${req.method} ${req.url} → ${error.status} ${error.code}: ${error.message}${trace}`);
  if (error.code && !['UNAUTHORIZED','FORBIDDEN','ITEM_NOT_FOUND','VALIDATION_ERROR','RATE_LIMIT_EXCEEDED','INTERNAL_SERVER_ERROR','ITEM_ALREADY_EXISTS'].includes(error.code)) {
    // Código desconhecido — registrar para diagnóstico
    // eslint-disable-next-line no-console
    console.warn(`[ApiError] Código não catalogado: ${error.code} para ${req.url}`);
  }
}

function handleSessionExpired(auth: AuthService, permissions: PermissionService, router: Router): void {
  auth.handleUnauthorized();
  permissions.clear();
  // Limpar caches sensíveis já feito em SessionService.clear()
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);
  const router = inject(Router);
  const auth = inject(AuthService);
  const permissions = inject(PermissionService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const frontendError: FrontendApiError = mapHttpErrorResponse(error);

        // Observabilidade controlada
        if (frontendError.status === 401 || frontendError.status === 403 || frontendError.source === 'UNKNOWN_ERROR') {
          logDevelopmentError(frontendError, req);
        } else if (frontendError.status === 422 || frontendError.status === 429) {
          logDevelopmentError(frontendError, req);
        }

        // 401 — sessão terminada (exceto para login)
        if (frontendError.status === 401) {
          if (!isAuthRequest(req)) {
            handleSessionExpired(auth, permissions, router);
            // Não fazer toast adicional aqui — login page mostrará "Sessão expirada" via guarda ou mensagem
            // Mas se não for rota de navegação, mostrar feedback leve?
            // Para requests de dados, o redirect já cobre.
          }
          return throwError(() => frontendError);
        }

        // 403 — NÃO fazer logout, preservar sessão, mostrar feedback controlado
        if (frontendError.status === 403) {
          // Não navegar globalmente para /403 em XHRs de dados — permitir inline handling
          // Apenas se a requisição for de navegação/guarda? Para XHRs, deixar componente decidir.
          // Para evitar duplicação, só mostrar toast se for TOAST_ERROR (não INLINE/PAGE)
          if (shouldHandleGlobally(frontendError, req)) {
            notifications.show('error', 'Acesso negado', frontendError.message);
          }
          // Não limpar sessão
          return throwError(() => frontendError);
        }

        // 429 — rate limit
        if (frontendError.status === 429) {
          const retry = frontendError.retryAfterSeconds;
          const msg =
            retry !== null && retry > 0
              ? `Tente novamente em ${retry} segundos.`
              : frontendError.message;
          // Sempre mostrar feedback para 429 (não é FIELD/PAGE)
          if (shouldHandleGlobally(frontendError, req) || frontendError.status === 429) {
            notifications.show('warning', 'Demasiadas tentativas', msg);
          }
          // Não fazer retry automático
          return throwError(() => frontendError);
        }

        // 415 — unsupported media
        if (frontendError.status === 415) {
          if (shouldHandleGlobally(frontendError, req)) {
            notifications.show('error', 'Formato não suportado', frontendError.message);
          }
          return throwError(() => frontendError);
        }

        // 421 — misdirected
        if (frontendError.status === 421) {
          // Não mostrar detalhes técnicos — mensagem genérica já sanitizada
          if (shouldHandleGlobally(frontendError, req)) {
            notifications.show('error', 'Erro de sistema', frontendError.message);
          }
          logDevelopmentError(frontendError, req);
          return throwError(() => frontendError);
        }

        // 500 — internal
        if (frontendError.status >= 500) {
          const msg = 'Ocorreu um erro inesperado. Tente novamente.';
          // Preservar traceId para diagnóstico sem expor ao utilizador
          if (frontendError.traceId) {
            logDevelopmentError(frontendError, req);
          }
          if (shouldHandleGlobally(frontendError, req)) {
            notifications.show('error', 'Erro interno', msg);
          }
          // Retornar erro sanitizado (mapper já sanitizou message)
          return throwError(() => frontendError);
        }

        // 0 — network
        if (frontendError.status === 0) {
          if (shouldHandleGlobally(frontendError, req)) {
            notifications.show('error', 'Sem ligação', frontendError.message);
          }
          return throwError(() => frontendError);
        }

        // Outros (400, 404, 409, 422) — deixar para componente tratar via FIELD/INLINE/PAGE
        // Não fazer toast global para evitar duplicação Component+Service+Interceptor
        return throwError(() => frontendError);
      }

      // Erro não Http (ex: throwError com FrontendApiError já normalizado)
      const parsed = parseApiError(error);
      // Evitar loop de handling: se já é FrontendApiError com 401/403, aplicar mesma lógica mas sem duplicação
      if (parsed.status === 401 && !isAuthRequest(req)) {
        handleSessionExpired(auth, permissions, router);
      }
      return throwError(() => parsed);
    }),
  );
};
