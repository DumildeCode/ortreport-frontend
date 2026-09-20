import { Injectable, computed, inject, signal } from '@angular/core';
import { Permission, ROLE_PERMISSIONS } from '../models/permission.model';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly session = inject(SessionService);
  private readonly overridePermissions = signal<readonly Permission[] | null>(null);

  readonly permissions = computed<readonly Permission[]>(() => {
    const override = this.overridePermissions();
    if (override !== null) return override;
    const user = this.session.user();
    if (!user) return [];
    return ROLE_PERMISSIONS[user.role] ?? [];
  });

  hasPermission(permission: Permission): boolean {
    return this.permissions().includes(permission);
  }

  hasAnyPermission(perms: readonly Permission[]): boolean {
    const mine = this.permissions();
    return perms.some((p) => mine.includes(p));
  }

  hasAllPermissions(perms: readonly Permission[]): boolean {
    const mine = this.permissions();
    return perms.every((p) => mine.includes(p));
  }

  setOverride(perms: readonly Permission[] | null): void {
    this.overridePermissions.set(perms);
  }
}
