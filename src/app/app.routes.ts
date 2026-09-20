import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell/app-shell.component';
import { PlatformAdminShellComponent } from './platform-admin/layout/platform-admin-shell.component';
import { authGuard } from './core/guards/auth.guard';
import { platformAdminGuard } from './platform-admin/services/platform-admin.guard';
import { twoFactorGuard } from './core/guards/two-factor.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'request-code',
    loadComponent: () => import('./features/auth/request-code.page').then((m) => m.RequestCodePage),
  },
  {
    path: 'two-factor',
    canActivate: [twoFactorGuard],
    loadComponent: () => import('./features/auth/two-factor/two-factor-challenge.page').then((m) => m.TwoFactorChallengePage),
  },
  {
    path: 'two-factor/setup',
    canActivate: [authGuard],
    loadComponent: () => import('./features/auth/two-factor/two-factor-setup.page').then((m) => m.TwoFactorSetupPage),
  },
  {
    path: 'settings/two-factor',
    canActivate: [authGuard],
    loadComponent: () => import('./features/auth/two-factor/two-factor-settings.page').then((m) => m.TwoFactorSettingsPage),
  },
  {
    path: 'platform-admin',
    component: PlatformAdminShellComponent,
    canActivate: [platformAdminGuard],
    children: [
      {
        path: '',
        loadChildren: () => import('./platform-admin/platform-admin.routes').then((m) => m.PLATFORM_ADMIN_ROUTES),
      },
    ],
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
      {
        path: 'accounting',
        loadChildren: () => import('./features/accounting/accounting.routes').then((m) => m.ACCOUNTING_ROUTES),
      },
      {
        path: 'invoicing',
        loadChildren: () => import('./features/invoicing/invoicing.routes').then((m) => m.INVOICING_ROUTES),
      },
      {
        path: 'stock',
        loadChildren: () => import('./features/stock/stock.routes').then((m) => m.STOCK_ROUTES),
      },
      {
        path: 'treasury',
        loadChildren: () => import('./features/treasury/treasury.routes').then((m) => m.TREASURY_ROUTES),
      },
      {
        path: 'fixed-assets',
        loadChildren: () => import('./features/fixed-assets/fixed-assets.routes').then((m) => m.FIXED_ASSETS_ROUTES),
      },
      {
        path: 'tax',
        loadChildren: () => import('./features/tax/tax.routes').then((m) => m.TAX_ROUTES),
      },
      {
        path: 'crm',
        loadChildren: () => import('./features/crm/crm.routes').then((m) => m.CRM_ROUTES),
      },
      {
        path: 'reporting',
        loadChildren: () => import('./features/reporting/reporting.routes').then((m) => m.REPORTING_ROUTES),
      },
      {
        path: 'documents',
        loadChildren: () => import('./features/documents/documents.routes').then((m) => m.DOCUMENTS_ROUTES),
      },
      {
        path: 'integration',
        loadChildren: () => import('./features/integration/integration.routes').then((m) => m.INTEGRATION_ROUTES),
      },
      {
        path: 'ai',
        loadChildren: () => import('./features/ai/ai.routes').then((m) => m.AI_ROUTES),
      },
      {
        path: 'administration',
        loadChildren: () => import('./features/administration/administration.routes').then((m) => m.ADMINISTRATION_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
