import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { SessionService } from '../services/session.service';

const PUBLIC_AUTH_PATTERNS: readonly string[] = [
  '/api/auth/login',
  '/api/auth/2fa/verify',
  '/api/auth/2fa/recovery',
  '/api/users/register',
  '/api/users/authenticate',
  '/api/users/recover-password',
  '/api/users/update-password-with-code',
  '/api/users/request-code',
  '/api/public/',
];

function isPublicAuthRequest(url: string): boolean {
  return PUBLIC_AUTH_PATTERNS.some((pattern) => url.includes(pattern));
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  // Scope PLATFORM: /api/platform-admin/** usa JWT da plataforma, nunca o token da empresa
  if (req.url.includes('/api/platform-admin/')) {
    if (req.url.includes('/api/platform-admin/auth/login') && req.method === 'POST') return next(req);
    try {
      const raw = localStorage.getItem('ortreport.platform');
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed === 'object' && parsed !== null && typeof (parsed as Record<string, unknown>)['token'] === 'string') {
          const platformToken = (parsed as Record<string, unknown>)['token'] as string;
          if (!req.headers.has('Authorization')) {
            return next(req.clone({ headers: req.headers.set('Authorization', `Bearer ${platformToken}`) }));
          }
        }
      }
    } catch {
      // ignore — segue sem token, backend responde 401/403
    }
    return next(req);
  }

  const token = session.token();
  const company = session.company();

  // Não duplicar autenticação em requests públicas de login — evita enviar token stale durante login
  if (isPublicAuthRequest(req.url) && req.method === 'POST') {
    // Ainda enviar X-Company-Id se já houver contexto? Não — login não tem empresa ainda.
    return next(req);
  }

  if (!token && !company) return next(req);
  let headers = req.headers;
  if (token) {
    // Nunca duplicar se já existe
    if (!headers.has('Authorization')) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
  }
  if (company) {
    if (!headers.has('X-Company-Id')) {
      headers = headers.set('X-Company-Id', company.id);
    }
  }
  return next(req.clone({ headers }));
};
