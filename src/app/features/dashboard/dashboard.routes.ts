import { Routes } from '@angular/router';
import { permissionGuard } from '../../core/guards/permission.guard';

export const DASHBOARD_ROUTES: Routes = [
  { path: '', redirectTo: 'geral', pathMatch: 'full' },
  {
    path: 'geral',
    canActivate: [permissionGuard],
    data: { permission: 'REPORTING_READ' },
    loadComponent: () => import('./pages/geral.page').then((m) => m.GeralPage),
  },
  {
    path: 'financeiro',
    canActivate: [permissionGuard],
    data: { permission: 'REPORTING_READ' },
    loadComponent: () => import('./pages/financeiro.page').then((m) => m.FinanceiroPage),
  },
  {
    path: 'vendas',
    canActivate: [permissionGuard],
    data: { permission: 'REPORTING_READ' },
    loadComponent: () => import('./pages/vendas.page').then((m) => m.VendasPage),
  },
  {
    path: 'alertas',
    canActivate: [permissionGuard],
    data: { permission: 'REPORTING_READ' },
    loadComponent: () => import('./pages/alertas.page').then((m) => m.AlertasPage),
  },
];
