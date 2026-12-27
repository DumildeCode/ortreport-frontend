import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, UrlTree } from '@angular/router';
import { Permission } from '../models/permission.model';
import { PermissionService } from '../services/permission.service';
import { SessionService } from '../services/session.service';

export type PermissionMode = 'ANY' | 'ALL';

export const permissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot): boolean | UrlTree => {
  const perms = inject(PermissionService);
  const session = inject(SessionService);
  const router = inject(Router);

  // Se não autenticado, delegar para authGuard lógica — mas aqui também proteger
  if (!session.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const single = route.data['permission'] as Permission | undefined;
  const multiple = route.data['permissions'] as readonly Permission[] | undefined;
  const mode = (route.data['permissionMode'] as PermissionMode | undefined) ?? 'ANY';
  const modulePerm = route.data['modulePermission'] as Permission | undefined;

  // Caso 1: permissão única
  if (single) {
    if (perms.hasPermission(single)) return true;
    return router.createUrlTree(['/403']);
  }

  // Caso 2: múltiplas permissões com modo
  if (multiple && multiple.length > 0) {
    const ok = mode === 'ALL' ? perms.hasAllPermissions(multiple) : perms.hasAnyPermission(multiple);
    if (ok) return true;
    return router.createUrlTree(['/403']);
  }

  // Caso 3: permissão de módulo (ex: canAccessModule)
  if (modulePerm) {
    if (perms.canAccessModule(modulePerm)) return true;
    return router.createUrlTree(['/403']);
  }

  // Sem restrição de permissão explícita → permite (autenticado basta)
  // Mas se a rota tem data.module, verificar implicitamente?
  const moduleId = route.data['module'] as string | undefined;
  if (moduleId) {
    // Mapear module id → permission se existir, mas não bloquear se não houver mapeamento
    // O MODULE_NAVIGATION contém requiredPermission por módulo — o guard da rota já deve ter sido configurado com permission
    // Aqui não interferimos
  }

  return true;
};
