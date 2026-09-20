import { Routes } from '@angular/router';

export const ACCOUNTING_ROUTES: Routes = [
  { path: '', redirectTo: 'plano', pathMatch: 'full' },
  { path: 'plano', loadComponent: () => import('./pages/plano.page').then((m) => m.PlanoPage) },
  { path: 'lancamentos', loadComponent: () => import('./pages/lancamentos.page').then((m) => m.LancamentosPage) },
  { path: 'balancetes', loadComponent: () => import('./pages/balancetes.page').then((m) => m.BalancetesPage) },
  {
    path: 'overview',
    loadComponent: () => import('../../shared/components/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
    data: { title: 'Visão Geral', description: 'Visão consolidada da contabilidade' },
  },
  {
    path: 'contas',
    loadComponent: () => import('../../shared/components/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
    data: { title: 'Contas', description: 'Gestão de contas do PGC' },
  },
  {
    path: 'exercicios',
    loadComponent: () => import('../../shared/components/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
    data: { title: 'Exercícios', description: 'Gestão de exercícios fiscais' },
  },
  {
    path: 'diarios',
    loadComponent: () => import('../../shared/components/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
    data: { title: 'Diários', description: 'Diários contabilísticos' },
  },
  {
    path: 'tipos-documento',
    loadComponent: () => import('../../shared/components/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
    data: { title: 'Tipos de Documento', description: 'Tipos de documento contabilístico' },
  },
  {
    path: 'tipos-lancamento',
    loadComponent: () => import('../../shared/components/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
    data: { title: 'Tipos de Lançamento', description: 'Configuração de tipos de lançamento' },
  },
  {
    path: 'analise',
    loadComponent: () => import('../../shared/components/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
    data: { title: 'Análise / Equilíbrio', description: 'Análise de equilíbrio e balanço' },
  },
];
