import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PlatformAuthService } from './platform-auth.service';

export const platformAdminGuard: CanActivateFn = () => {
  const platformAuth = inject(PlatformAuthService);
  const router = inject(Router);
  // Exige JWT da plataforma (claim platformAdmin:true, 12h). Tokens de empresa são rejeitados.
  if (platformAuth.isPlatformAdmin()) return true;
  void router.navigate(['/platform-admin/login']);
  return false;
};
