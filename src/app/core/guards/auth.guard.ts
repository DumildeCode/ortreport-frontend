import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { SessionService } from '../services/session.service';

function isInternalReturnUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.length === 0) return false;
  if (/^(https?:)?\/\//i.test(trimmed)) return false;
  if (trimmed.includes('://')) return false;
  if (!trimmed.startsWith('/')) return false;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return false;
  if (trimmed === '/login' || trimmed.startsWith('/login?') || trimmed === '/403' || trimmed === '/404') return false;
  return true;
}

export const authGuard: CanActivateFn = (route, state): boolean | UrlTree => {
  const session = inject(SessionService);
  const router = inject(Router);

  // Verifica autenticação (inclui expiração JWT 24h — sem refresh fictício)
  if (session.isAuthenticated()) {
    return true;
  }

  // Se token existe mas expirou, SessionService já o considera não autenticado
  // Guardar returnUrl apenas para rotas internas
  const attemptedUrl = state.url;
  const returnUrl = isInternalReturnUrl(attemptedUrl) ? attemptedUrl : undefined;

  // Construir UrlTree para /login com returnUrl seguro
  if (returnUrl) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
  }
  return router.createUrlTree(['/login']);
};
