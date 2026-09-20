import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { ApiError } from '../models/pagination.model';

function toApiError(error: HttpErrorResponse): ApiError {
  const body = error.error as unknown;
  if (body !== null && typeof body === 'object') {
    const obj = body as Record<string, unknown>;
    if (typeof obj['message'] === 'string') {
      return {
        status: error.status,
        code: typeof obj['code'] === 'string' ? obj['code'] : `HTTP_${error.status}`,
        message: obj['message'],
        details: Array.isArray(obj['details'])
          ? (obj['details'] as string[])
          : undefined,
        traceId: typeof obj['traceId'] === 'string' ? obj['traceId'] : undefined,
      };
    }
  }
  const message =
    error.status === 0
      ? 'Sem ligação ao servidor.'
      : error.status === 401
        ? 'Sessão expirada. Por favor faça login novamente.'
        : error.status === 403
          ? 'Sem permissão para esta operação.'
          : error.status === 404
            ? 'Recurso não encontrado.'
            : 'Erro inesperado. Tente novamente.';

  return { status: error.status, code: `HTTP_${error.status}`, message };
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);
  const router = inject(Router);
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const apiError = toApiError(error);
        if (apiError.status === 401) {
          void router.navigate(['/login']);
        } else if (apiError.status >= 500) {
          notifications.show('error', 'Erro inesperado', apiError.message);
        }
        return throwError(() => apiError);
      }
      const fallback: ApiError = { status: 0, code: 'UNKNOWN', message: 'Erro desconhecido' };
      return throwError(() => fallback);
    }),
  );
};
