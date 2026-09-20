import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { Permission } from '../models/permission.model';
import { PermissionService } from '../services/permission.service';

export const permissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const perms = inject(PermissionService);
  const router = inject(Router);
  const required = route.data['permission'] as Permission | readonly Permission[] | undefined;
  if (!required) return true;
  const needed: readonly Permission[] = Array.isArray(required) ? required : [required];
  if (perms.hasAnyPermission(needed)) return true;
  void router.navigate(['/dashboard']);
  return false;
};
