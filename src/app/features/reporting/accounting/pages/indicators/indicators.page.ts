import { Component, inject, OnInit, signal } from '@angular/core';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import type { AccountingIndicator, ReportPeriod } from '../../models/reporting-accounting.model';
import { IndicatorsFilterComponent } from './components/indicators-filter/indicators-filter.component';
import { IndicatorsGridComponent } from './components/indicators-grid/indicators-grid.component';

@Component({
  selector: 'app-indicators-page',
  standalone: true,
  imports: [PageHeaderComponent, IndicatorsFilterComponent, IndicatorsGridComponent],
  template: `
    <app-page-header
      title="Indicadores"
      moduleLabel="Reporting → Contabilidade"
      description="Indicadores económico-financeiros — Margem, Liquidez, Autonomia e outros rácios"
    />

    <app-indicators-filter
      [period]="period()"
      [loading]="loading()"
      (periodChange)="onPeriodChange($event)"
      (search)="onSearch($event)"
    />

    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }}</span>
      @if (indicators().length > 0) {
        <span class="badge violet">{{ indicators().length }} indicadores</span>
      }
      <span style="flex:1"></span>
      <button class="btn sm" type="button" (click)="load()" [disabled]="loading()">Actualizar</button>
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
        <div><h4>Erro ao carregar indicadores</h4><p>{{ error() }}</p></div>
      </div>
    }

    @if (!loading() && !error()) {
      <div class="card">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
          <h3><i class="fa-solid fa-chart-column"></i> Indicadores — {{ period().label }}</h3>
          <span class="mini">Moeda: {{ period().currency }}</span>
        </div>

        <app-indicators-grid [indicators]="indicators()" />

        <p class="mini" style="margin-top:12px; opacity:.7">
          Margem = Resultado / Vendas · Liquidez = Activo Corrente / Passivo Corrente · Autonomia = Capital Próprio / Activo. Valores calculados sobre o read model do Reporting.
        </p>
      </div>
    }
  `,
})
export class IndicatorsPage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);

  readonly period = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    exercise: 2026,
    currency: 'Kz',
  });

  readonly indicators = signal<readonly AccountingIndicator[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  onPeriodChange(next: ReportPeriod): void {
    this.period.set(next);
  }

  onSearch(next: ReportPeriod): void {
    this.period.set(next);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.facade.getIndicators(this.period()).subscribe({
      next: (data: readonly AccountingIndicator[]) => {
        this.indicators.set(data);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar indicadores';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  exportFile(format: string): void {
    console.log(
      `Exportar ${format} — placeholder. Backend: /api/reports/export?reportType=INDICATORS&format=${format}&start=${this.period().startDate}&end=${this.period().endDate}`
    );
  }
}
