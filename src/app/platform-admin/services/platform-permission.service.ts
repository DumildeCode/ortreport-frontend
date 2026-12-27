import { Injectable, computed, inject, signal } from '@angular/core';
import { PlatformPermission } from '../models/platform-permission.model';
import { PlatformAuthService } from './platform-auth.service';

const PLATFORM_ADMIN_PERMISSIONS: readonly PlatformPermission[] = [
  'PLAN_READ',
  'PLAN_WRITE',
  'FEATURE_WRITE',
  'PRICING_WRITE',
  'PAYMENT_READ',
  'PAYMENT_APPROVE',
  'SUBSCRIPTION_READ',
  'SUBSCRIPTION_WRITE',
  'BLOCK_ACCESS',
  'AUDIT_READ',
  'PLATFORM_ADMIN_MANAGE',
  'SETTINGS_WRITE',
] as const;

@Injectable({ providedIn: 'root' })
export class PlatformPermissionService {
  private readonly platformAuth = inject(PlatformAuthService);
  private readonly granted = signal<readonly PlatformPermission[]>([...PLATFORM_ADMIN_PERMISSIONS]);

  readonly permissions = this.granted.asReadonly();
  // Ligado ao token da plataforma: sem JWT platformAdmin, sem permissões (fecha o leak do guard anterior)
  readonly isPlatformAdmin = computed(() => this.platformAuth.isPlatformAdmin() && this.granted().length > 0);

  has(permission: PlatformPermission): boolean {
    if (!this.platformAuth.isPlatformAdmin()) return false;
    return this.granted().includes(permission);
  }

  hasAny(permissions: readonly PlatformPermission[]): boolean {
    if (!this.platformAuth.isPlatformAdmin()) return false;
    return permissions.some((p) => this.granted().includes(p));
  }
}
