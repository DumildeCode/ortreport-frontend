import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const twoFactorGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const challenge = auth.challenge();
  // Permite também se veio via history.state (será tratado no componente)
  const hasHistoryChallenge = !!(history.state as { challenge?: unknown })?.challenge;
  if (challenge || hasHistoryChallenge) return true;
  void router.navigate(['/login']);
  return false;
};
