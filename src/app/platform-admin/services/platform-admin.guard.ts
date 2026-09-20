import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../../core/services/session.service';
import { PlatformPermissionService } from './platform-permission.service';

export const platformAdminGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const perms = inject(PlatformPermissionService);
  const router = inject(Router);
  if (!session.isAuthenticated()) {
    void router.navigate(['/login']);
    return false;
  }
  if (perms.isPlatformAdmin()) return true;
  void router.navigate(['/dashboard']);
  return false;
};
