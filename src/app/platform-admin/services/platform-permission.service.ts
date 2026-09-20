import { Injectable, computed, signal } from '@angular/core';
import { PlatformPermission } from '../models/platform-permission.model';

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
  private readonly granted = signal<readonly PlatformPermission[]>([...PLATFORM_ADMIN_PERMISSIONS]);

  readonly permissions = this.granted.asReadonly();
  readonly isPlatformAdmin = computed(() => this.granted().length > 0);

  has(permission: PlatformPermission): boolean {
    return this.granted().includes(permission);
  }

  hasAny(permissions: readonly PlatformPermission[]): boolean {
    return permissions.some((p) => this.granted().includes(p));
  }
}
