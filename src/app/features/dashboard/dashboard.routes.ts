import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes = [
  { path: '', redirectTo: 'geral', pathMatch: 'full' },
  { path: 'geral', loadComponent: () => import('./pages/geral.page').then((m) => m.GeralPage) },
  { path: 'financeiro', loadComponent: () => import('./pages/financeiro.page').then((m) => m.FinanceiroPage) },
  { path: 'vendas', loadComponent: () => import('./pages/vendas.page').then((m) => m.VendasPage) },
  { path: 'alertas', loadComponent: () => import('./pages/alertas.page').then((m) => m.AlertasPage) },
];
