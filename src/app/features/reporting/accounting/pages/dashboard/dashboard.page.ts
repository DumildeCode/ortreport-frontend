import { Component, signal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import type { ReportPeriod } from '../../models/reporting-accounting.model';

@Component({
  selector: 'app-accounting-reporting-dashboard',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header title="Relatórios de Contabilidade" moduleLabel="Reporting" description="Demonstrações e análises contabilísticas da empresa — Balancete como base, sem duplicar motor" />
    <div class="card" style="display:flex; gap:12px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">Empresa: Kamba Comércio, Lda.</span>
      <span class="badge gray">Exercício: {{ period().exercise }}</span>
      <span class="badge gray">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge violet">{{ period().currency }}</span>
      <div style="margin-left:auto; display:flex; gap:6px">
        <button class="btn sm" type="button" (click)="setPeriod('MONTHLY')">Mês</button>
        <button class="btn sm" type="button" (click)="setPeriod('QUARTERLY')">Trimestre</button>
        <button class="btn sm" type="button" (click)="setPeriod('SEMIANNUAL')">Semestre</button>
        <button class="btn sm primary" type="button" (click)="setPeriod('ANNUAL')">Ano</button>
      </div>
    </div>

    <h3 style="margin:16px 0 8px; font-size:13px; font-weight:800">DEMONSTRAÇÕES FINANCEIRAS</h3>
    <div class="kpis" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
      <div class="kpi"><div class="icon" style="background:var(--blue-soft); color:var(--blue)"><i class="fa-solid fa-scale-balanced"></i></div><div class="label">Balanço</div><p class="mini">Posição financeira da empresa no período.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/balance-sheet']" [queryParams]="{ start: period().startDate, end: period().endDate }">Gerar relatório</a></div>
      <div class="kpi"><div class="icon" style="background:var(--green-soft); color:var(--green-ink)"><i class="fa-solid fa-chart-line"></i></div><div class="label">DRE</div><p class="mini">Proveitos, custos e resultado.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/income-statement']" [queryParams]="{ start: period().startDate }">Gerar relatório</a></div>
      <div class="kpi"><div class="icon" style="background:var(--violet-soft); color:var(--violet-ink)"><i class="fa-solid fa-money-bill-transfer"></i></div><div class="label">DFC</div><p class="mini">Entradas e saídas de caixa por actividade.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/cash-flow']">Gerar relatório</a></div>
      <div class="kpi"><div class="icon"><i class="fa-solid fa-note-sticky"></i></div><div class="label">Notas às Contas</div><p class="mini">Informações complementares.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/notes']">Gerar relatório</a></div>
    </div>

    <h3 style="margin:16px 0 8px; font-size:13px; font-weight:800">BALANCETES E LIVROS</h3>
    <div class="kpis" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-table"></i></div><div class="label">Balancete</div><p class="mini">Resumo dos movimentos e saldos por conta.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/trial-balance']">Gerar relatório</a></div>
      <div class="kpi"><div class="icon"><i class="fa-solid fa-book"></i></div><div class="label">Livro Diário</div><p class="mini">Movimentos em ordem cronológica.</p><a class="btn sm" [routerLink]="['/reporting/accounting/journal']">Gerar relatório</a></div>
      <div class="kpi"><div class="icon"><i class="fa-solid fa-book-open"></i></div><div class="label">Livro Razão</div><p class="mini">Movimentos e saldos por conta.</p><a class="btn sm" [routerLink]="['/reporting/accounting/ledger']">Gerar relatório</a></div>
      <div class="kpi"><div class="icon"><i class="fa-solid fa-list"></i></div><div class="label">Movimentos por Conta</div><p class="mini">Extrato e evolução de cada conta.</p><a class="btn sm" [routerLink]="['/reporting/accounting/account-movements']">Gerar relatório</a></div>
    </div>

    <div class="card" style="background:linear-gradient(135deg, #1b75bb, #0f5c99); color:white; border:none; margin:16px 0 8px; padding:16px; display:flex; gap:12px; align-items:center">
      <div style="width:48px; height:48px; background:rgba(255,255,255,.15); border-radius:10px; display:grid; place-items:center"><i class="fa-solid fa-file-lines" style="font-size:20px"></i></div>
      <div style="flex:1">
        <div style="font-weight:800; font-size:14px">Relatório Geral da Contabilidade</div>
        <div style="font-size:11px; opacity:.9">Selecione o que entra (Balanço, DRE, DFC, Balancetes sempre no final) e exporte em PDF/XLSX/DOCX — já com exemplo 2025 pronto</div>
      </div>
      <a class="btn sm" style="background:white; color:#1b75bb; border-color:white; font-weight:800" [routerLink]="['/reporting/accounting/general']">Abrir Relatório Geral →</a>
    </div>

    <h3 style="margin:16px 0 8px; font-size:13px; font-weight:800">ANÁLISES</h3>
    <div class="kpis" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-code-compare"></i></div><div class="label">Comparativos</div><p class="mini">Comparação entre períodos e exercícios.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/comparative']">Gerar relatório</a></div>
      <div class="kpi"><div class="icon"><i class="fa-solid fa-chart-column"></i></div><div class="label">Indicadores</div><p class="mini">Margem, liquidez, autonomia.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/indicators']">Gerar relatório</a></div>
      <div class="kpi"><div class="icon"><i class="fa-solid fa-file"></i></div><div class="label">Relatório Geral</div><p class="mini">Tudo num só documento, com seleção.</p><a class="btn sm primary" [routerLink]="['/reporting/accounting/general']">Gerar relatório</a></div>
    </div>
    <p class="mini" style="margin-top:12px; text-align:center">Escolha um relatório para gerar o documento do período.</p>
  `,
})
export class DashboardPage {
  period = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    exercise: 2026,
    currency: 'Kz',
  });

  setPeriod(type: ReportPeriod['type']): void {
    if (type === 'MONTHLY') this.period.set({ type, label: 'Março 2026', startDate: '2026-03-01', endDate: '2026-03-31', exercise: 2026, currency: 'Kz' });
    if (type === 'QUARTERLY') this.period.set({ type, label: 'Q1 2026', startDate: '2026-01-01', endDate: '2026-03-31', exercise: 2026, currency: 'Kz' });
    if (type === 'SEMIANNUAL') this.period.set({ type, label: 'H1 2026', startDate: '2026-01-01', endDate: '2026-06-30', exercise: 2026, currency: 'Kz' });
    if (type === 'ANNUAL') this.period.set({ type, label: 'Exercício 2026', startDate: '2026-01-01', endDate: '2026-12-31', exercise: 2026, currency: 'Kz' });
  }
}
