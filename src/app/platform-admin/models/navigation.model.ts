export type PlatformAdminRoute =
  | '/platform-admin'
  | '/platform-admin/plans'
  | '/platform-admin/modules'
  | '/platform-admin/features'
  | '/platform-admin/pricing'
  | '/platform-admin/payment-methods'
  | '/platform-admin/subscriptions'
  | '/platform-admin/payments'
  | '/platform-admin/blocking'
  | '/platform-admin/audit'
  | '/platform-admin/admins'
  | '/platform-admin/settings';

export interface PlatformAdminMenuItem {
  readonly id: string;
  readonly label: string;
  readonly route: string;
  readonly icon: string;
}

export const PLATFORM_ADMIN_MENU: readonly PlatformAdminMenuItem[] = [
  { id: 'overview', label: 'Overview', route: '/platform-admin', icon: 'fa-gauge-high' },
  { id: 'plans', label: 'Plans', route: '/platform-admin/plans', icon: 'fa-layer-group' },
  { id: 'modules', label: 'Modules', route: '/platform-admin/modules', icon: 'fa-cubes' },
  { id: 'features', label: 'Features', route: '/platform-admin/features', icon: 'fa-puzzle-piece' },
  { id: 'pricing', label: 'Pricing', route: '/platform-admin/pricing', icon: 'fa-coins' },
  { id: 'payment-methods', label: 'Payment Methods', route: '/platform-admin/payment-methods', icon: 'fa-credit-card' },
  { id: 'subscriptions', label: 'Subscriptions', route: '/platform-admin/subscriptions', icon: 'fa-file-contract' },
  { id: 'payments', label: 'Payments', route: '/platform-admin/payments', icon: 'fa-money-bill-transfer' },
  { id: 'blocking', label: 'Blocking', route: '/platform-admin/blocking', icon: 'fa-ban' },
  { id: 'audit', label: 'Audit', route: '/platform-admin/audit', icon: 'fa-clipboard-list' },
  { id: 'admins', label: 'Platform Administrators', route: '/platform-admin/admins', icon: 'fa-user-shield' },
  { id: 'settings', label: 'Settings', route: '/platform-admin/settings', icon: 'fa-gear' },
] as const;
