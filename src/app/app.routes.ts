import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell/app-shell.component';
import { PlatformAdminShellComponent } from './platform-admin/layout/platform-admin-shell.component';
import { AuthShellComponent } from './features/auth/auth-shell.component';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { platformAdminGuard } from './platform-admin/services/platform-admin.guard';
import { twoFactorGuard } from './core/guards/two-factor.guard';
import { permissionGuard } from './core/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
    component: AuthShellComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/components/login-form.component').then((m) => m.LoginFormComponent),
        data: { animation: 'login', image: 'login.png' },
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/components/register-form.component').then((m) => m.RegisterFormComponent),
        data: { animation: 'register', image: 'register.png' },
      },
      {
        path: 'request-code',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/components/request-code-form.component').then((m) => m.RequestCodeFormComponent),
        data: { animation: 'request-code', image: 'login.png' },
      },
      {
        path: 'two-factor',
        canActivate: [twoFactorGuard],
        loadComponent: () => import('./features/auth/two-factor/two-factor-challenge-form.component').then((m) => m.TwoFactorChallengeFormComponent),
        data: { animation: 'two-factor', image: 'login.png' },
      },
    ],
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
    path: 'platform-admin/login',
    loadComponent: () => import('./platform-admin/pages/platform-login.page').then((m) => m.PlatformLoginPage),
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
    path: '403',
    loadComponent: () => import('./features/errors/forbidden.page').then((m) => m.ForbiddenPage),
  },
  {
    path: '404',
    loadComponent: () => import('./features/errors/not-found.page').then((m) => m.NotFoundPage),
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
        canActivate: [permissionGuard],
        data: { permission: 'ACCOUNTING_READ' },
        loadChildren: () => import('./features/accounting/accounting.routes').then((m) => m.ACCOUNTING_ROUTES),
      },
      {
        path: 'invoicing',
        canActivate: [permissionGuard],
        data: { permission: 'INVOICING_READ' },
        loadChildren: () => import('./features/invoicing/invoicing.routes').then((m) => m.INVOICING_ROUTES),
      },
      {
        path: 'stock',
        // Stock sem RBAC dedicado no backend actual — apenas auth
        loadChildren: () => import('./features/stock/stock.routes').then((m) => m.STOCK_ROUTES),
      },
      {
        path: 'treasury',
        canActivate: [permissionGuard],
        data: { permission: 'TREASURY_READ' },
        loadChildren: () => import('./features/treasury/treasury.routes').then((m) => m.TREASURY_ROUTES),
      },
      {
        path: 'fixed-assets',
        canActivate: [permissionGuard],
        data: { permission: 'FIXED_ASSETS_READ' },
        loadChildren: () => import('./features/fixed-assets/fixed-assets.routes').then((m) => m.FIXED_ASSETS_ROUTES),
      },
      {
        path: 'tax',
        canActivate: [permissionGuard],
        data: { permission: 'TAX_READ' },
        loadChildren: () => import('./features/tax/tax.routes').then((m) => m.TAX_ROUTES),
      },
      {
        path: 'crm',
        canActivate: [permissionGuard],
        data: { permission: 'CRM_READ' },
        loadChildren: () => import('./features/crm/crm.routes').then((m) => m.CRM_ROUTES),
      },
      {
        path: 'reporting',
        canActivate: [permissionGuard],
        data: { permission: 'REPORTING_READ' },
        loadChildren: () => import('./features/reporting/reporting.routes').then((m) => m.REPORTING_ROUTES),
      },
      {
        path: 'documents',
        canActivate: [permissionGuard],
        data: { permission: 'DOCUMENT_READ' },
        loadChildren: () => import('./features/documents/documents.routes').then((m) => m.DOCUMENTS_ROUTES),
      },
      {
        path: 'integration',
        canActivate: [permissionGuard],
        data: { permission: 'INTEGRATION_READ' },
        loadChildren: () => import('./features/integration/integration.routes').then((m) => m.INTEGRATION_ROUTES),
      },
      {
        path: 'ai',
        canActivate: [permissionGuard],
        data: { permission: 'AI_USE' },
        loadChildren: () => import('./features/ai/ai.routes').then((m) => m.AI_ROUTES),
      },
      {
        path: 'administration',
        canActivate: [permissionGuard],
        data: { permissions: ['USER_MANAGE', 'ROLE_MANAGE'], permissionMode: 'ANY' },
        loadChildren: () => import('./features/administration/administration.routes').then((m) => m.ADMINISTRATION_ROUTES),
      },
      {
        path: 'configuracoes',
        canActivate: [authGuard],
        loadChildren: () => import('./features/configuracoes/configuracoes.routes').then((m) => m.CONFIGURACOES_ROUTES),
      },
    ],
  },
  { path: '**', loadComponent: () => import('./features/errors/not-found.page').then((m) => m.NotFoundPage) },
];
