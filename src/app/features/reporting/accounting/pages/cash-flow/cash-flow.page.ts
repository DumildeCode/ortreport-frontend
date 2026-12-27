import { Component, inject, OnInit, signal } from '@angular/core';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import type { CashFlowReport, ReportPeriod } from '../../models/reporting-accounting.model';
import { CashFlowSectionComponent } from './components/cash-flow-section/cash-flow-section.component';
import { CashFlowSummaryComponent } from './components/cash-flow-summary/cash-flow-summary.component';
import { CashFlowGapAlertComponent } from './components/cash-flow-gap-alert/cash-flow-gap-alert.component';

@Component({
  selector: 'app-cash-flow-page',
  standalone: true,
  imports: [PageHeaderComponent, CashFlowSectionComponent, CashFlowSummaryComponent, CashFlowGapAlertComponent],
  template: `
    <app-page-header
      title="Demonstração dos Fluxos de Caixa"
      moduleLabel="Reporting → Contabilidade"
      description="DFC — método directo/indirecto por actividades (Operacional, Investimento, Financiamento)"
    />

    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }}</span>
      @if (report(); as r) {
        <span class="badge" [class]="r.method === 'DIRECT' ? 'violet' : 'gray'" style="font-weight:700">Método {{ r.method === 'DIRECT' ? 'Directo' : 'Indirecto' }}</span>
        
      }
      <span style="flex:1"></span>
      <button class="btn sm" type="button" (click)="load()">Actualizar</button>
      <button class="btn sm" type="button" (click)="exportFile('PDF')">Exportar PDF</button>
      <button class="btn sm" type="button" (click)="exportFile('EXCEL')">Exportar Excel</button>
    </div>

    @if (loading()) {
      <div class="skeleton sk-line"></div>
      <div class="skeleton sk-line"></div>
      <div class="skeleton sk-card"></div>
    }

    @if (error()) {
      <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
        <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div><h4>Erro ao carregar</h4><p>{{ error() }}</p></div>
      </div>
    }

    @if (report(); as r) {
      <app-cash-flow-gap-alert [gap]="r.gap" />

      <div class="card">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
          <h3><i class="fa-solid fa-money-bill-transfer"></i> DFC — {{ r.metadata.period.label }}</h3>
          <span class="mini">Gerado em {{ r.metadata.generatedAt.slice(0, 19).replace('T', ' ') }} · {{ r.metadata.currency }}</span>
        </div>

        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:12px; margin-top:12px">
          <app-cash-flow-section [section]="r.operacional" [currency]="r.metadata.currency" />
          <app-cash-flow-section [section]="r.investimento" [currency]="r.metadata.currency" />
          <app-cash-flow-section [section]="r.financiamento" [currency]="r.metadata.currency" />
        </div>

        <div style="margin-top:12px">
          <app-cash-flow-summary
            [variacaoLiquida]="r.variacaoLiquida"
            [caixaInicial]="r.caixaInicial"
            [caixaFinal]="r.caixaFinal"
            [currency]="r.metadata.currency"
          />
        </div>

        <p class="mini" style="margin-top:8px; opacity:.7">
          Método: <b>{{ r.method === 'DIRECT' ? 'Directo' : 'Indirecto' }}</b> · Total operacional {{ fmt(r.operacional.total, r.metadata.currency) }} ·
          investimento {{ fmt(r.investimento.total, r.metadata.currency) }} · financiamento {{ fmt(r.financiamento.total, r.metadata.currency) }}.
          @if (r.gap) { <span style="color:var(--amber, #b45309)">Aviso: {{ r.gap }}</span> }
        </p>
      </div>
    }
  `,
})
export class CashFlowPage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);

  readonly period = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    exercise: 2026,
    currency: 'Kz',
  });

  readonly report = signal<CashFlowReport | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.facade.getCashFlow(this.period()).subscribe({
      next: (r: CashFlowReport) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar DFC';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  fmt(value: number, currency: string): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + currency;
  }

  exportFile(format: string): void {
    console.log(
      `Exportar ${format} — placeholder. Backend: /api/reports/export?reportType=CASH_FLOW&format=${format}&start=${this.period().startDate}&end=${this.period().endDate}`
    );
  }
}
