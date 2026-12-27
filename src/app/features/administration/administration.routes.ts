import { Routes } from '@angular/router';
import { permissionGuard } from '../../core/guards/permission.guard';

export const ADMINISTRATION_ROUTES: Routes = [
  { path: '', redirectTo: 'empresas', pathMatch: 'full' },
  {
    path: 'empresas',
    canActivate: [permissionGuard],
    data: { permission: 'USER_MANAGE' },
    loadComponent: () => import('./pages/empresas.page').then((m) => m.EmpresasPage),
  },
  {
    path: 'utilizadores',
    canActivate: [permissionGuard],
    data: { permission: 'USER_MANAGE' },
    loadComponent: () => import('./pages/utilizadores.page').then((m) => m.UtilizadoresPage),
  },
  {
    path: 'roles',
    canActivate: [permissionGuard],
    data: { permission: 'ROLE_MANAGE' },
    loadComponent: () => import('./pages/roles.page').then((m) => m.RolesPage),
  },
  {
    path: 'permissoes',
    canActivate: [permissionGuard],
    data: { permission: 'ROLE_MANAGE' },
    loadComponent: () => import('./pages/permissoes.page').then((m) => m.PermissoesPage),
  },
  {
    path: 'sessoes',
    canActivate: [permissionGuard],
    data: { permission: 'USER_MANAGE' },
    loadComponent: () => import('./pages/sessoes.page').then((m) => m.SessoesPage),
  },
  {
    path: 'auditoria',
    canActivate: [permissionGuard],
    data: { permissions: ['USER_MANAGE', 'ROLE_MANAGE'], permissionMode: 'ANY' },
    loadComponent: () => import('./pages/auditoria.page').then((m) => m.AuditoriaPage),
  },
  {
    path: 'dashboard',
    canActivate: [permissionGuard],
    data: { permissions: ['USER_MANAGE', 'ROLE_MANAGE'], permissionMode: 'ANY' },
    loadComponent: () => import('./pages/dashboard.page').then((m) => m.AdminDashboardPage),
  },
  {
    path: 'definicoes',
    canActivate: [permissionGuard],
    data: { permission: 'USER_MANAGE' },
    loadComponent: () => import('./pages/definicoes.page').then((m) => m.DefinicoesPage),
  },
];
