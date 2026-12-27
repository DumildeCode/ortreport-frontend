import { Routes } from '@angular/router';
import { permissionGuard } from '../../core/guards/permission.guard';

export const ACCOUNTING_ROUTES: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  {
    path: 'overview',
    loadComponent: () => import('./pages/overview/overview.page').then((m) => m.OverviewPage),
    data: { title: 'Visão Geral' },
  },
  { path: 'plano', loadComponent: () => import('./pages/plano.page').then((m) => m.PlanoPage) },
  {
    path: 'contas',
    loadComponent: () => import('./pages/contas/contas.page').then((m) => m.ContasPage),
  },
  {
    path: 'exercicios',
    loadComponent: () => import('./pages/exercicios/exercicios.page').then((m) => m.ExerciciosPage),
  },
  {
    path: 'diarios',
    loadComponent: () => import('./pages/diarios/diarios.page').then((m) => m.DiariosPage),
  },
  {
    path: 'tipos-documento',
    loadComponent: () => import('./pages/tipos-documento/tipos-documento.page').then((m) => m.TiposDocumentoPage),
  },
  {
    path: 'tipos-lancamento',
    loadComponent: () => import('./pages/tipos-lancamento/tipos-lancamento.page').then((m) => m.TiposLancamentoPage),
  },
  { path: 'moedas', loadComponent: () => import('./pages/moedas/moedas.page').then((m) => m.MoedasPage) },
  { path: 'movimentos', loadComponent: () => import('./pages/lancamentos.page').then((m) => m.LancamentosPage) },
  {
    path: 'movimentos/new',
    canActivate: [permissionGuard],
    data: { permission: 'ACCOUNTING_WRITE' },
    loadComponent: () => import('./pages/release-editor/release-editor.page').then((m) => m.ReleaseEditorPage),
  },
  {
    path: 'lancamentos/new',
    canActivate: [permissionGuard],
    data: { permission: 'ACCOUNTING_WRITE' },
    loadComponent: () => import('./pages/release-editor/release-editor.page').then((m) => m.ReleaseEditorPage),
  },
  {
    path: 'releases/new',
    canActivate: [permissionGuard],
    data: { permission: 'ACCOUNTING_WRITE' },
    loadComponent: () => import('./pages/release-editor/release-editor.page').then((m) => m.ReleaseEditorPage),
  },
  { path: 'lancamentos', redirectTo: 'movimentos', pathMatch: 'full' },
  { path: 'balancetes', loadComponent: () => import('./pages/balancetes.page').then((m) => m.BalancetesPage) },
  {
    path: 'analise',
    loadComponent: () => import('./pages/analise/analise.page').then((m) => m.AnalisePage),
  },
];
