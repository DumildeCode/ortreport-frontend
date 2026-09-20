import { Routes } from '@angular/router';

export const PLATFORM_ADMIN_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/overview.page').then((m) => m.OverviewPage) },
  { path: 'plans', loadComponent: () => import('./pages/plans.page').then((m) => m.PlansPage) },
  { path: 'modules', loadComponent: () => import('./pages/modules.page').then((m) => m.ModulesPage) },
  { path: 'features', loadComponent: () => import('./pages/features.page').then((m) => m.FeaturesPage) },
  { path: 'pricing', loadComponent: () => import('./pages/pricing.page').then((m) => m.PricingPage) },
  { path: 'payment-methods', loadComponent: () => import('./pages/payment-methods.page').then((m) => m.PaymentMethodsPage) },
  { path: 'subscriptions', loadComponent: () => import('./pages/subscriptions.page').then((m) => m.SubscriptionsPage) },
  { path: 'subscriptions/:ref', loadComponent: () => import('./pages/subscription-detail.page').then((m) => m.SubscriptionDetailPage) },
  { path: 'payments', loadComponent: () => import('./pages/payments.page').then((m) => m.PaymentsPage) },
  { path: 'payments/:ref', loadComponent: () => import('./pages/payment-detail.page').then((m) => m.PaymentDetailPage) },
  { path: 'blocking', loadComponent: () => import('./pages/blocking.page').then((m) => m.BlockingPage) },
  { path: 'audit', loadComponent: () => import('./pages/audit.page').then((m) => m.AuditPage) },
  { path: 'admins', loadComponent: () => import('./pages/admins.page').then((m) => m.AdminsPage) },
  { path: 'settings', loadComponent: () => import('./pages/settings.page').then((m) => m.SettingsPage) },
];
