import { Routes } from '@angular/router';

export const CONFIGURACOES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./configuracoes.page').then((m) => m.ConfiguracoesPage),
    children: [
      { path: '', redirectTo: 'perfil', pathMatch: 'full' },
      { path: 'perfil', loadComponent: () => import('./pages/perfil.page').then((m) => m.PerfilPage) },
      { path: 'seguranca', loadComponent: () => import('./pages/seguranca.page').then((m) => m.SegurancaPage) },
      { path: 'sessoes', loadComponent: () => import('./pages/sessoes.page').then((m) => m.ConfigSessoesPage) },
      { path: 'preferencias', loadComponent: () => import('./pages/preferencias.page').then((m) => m.ConfigPreferenciasPage) },
    ],
  },
];
