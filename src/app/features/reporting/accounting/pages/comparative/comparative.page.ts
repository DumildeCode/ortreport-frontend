import { Component, inject, OnInit, signal } from '@angular/core';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import type { ComparativeReport, ReportPeriod } from '../../models/reporting-accounting.model';
import { ComparativeFilterComponent } from './components/comparative-filter/comparative-filter.component';
import { ComparativeTableComponent } from './components/comparative-table/comparative-table.component';

@Component({
  selector: 'app-comparative-page',
  standalone: true,
  imports: [PageHeaderComponent, ComparativeFilterComponent, ComparativeTableComponent],
  template: `
    <app-page-header
      title="Comparativos"
      moduleLabel="Reporting → Contabilidade"
      description="Comparação entre período actual e período comparativo — Rubrica / Actual / Comparativo / Diferença / Var. %"
    />

    <app-comparative-filter
      [current]="currentPeriod()"
      [comparative]="comparativePeriod()"
      [loading]="loading()"
      (currentChange)="onCurrentChange($event)"
      (comparativeChange)="onComparativeChange($event)"
      (search)="onSearch($event)"
    />

    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">Actual: {{ currentPeriod().label }} · {{ currentPeriod().startDate }} → {{ currentPeriod().endDate }}</span>
      <span class="badge violet">Comparativo: {{ comparativePeriod().label }} · {{ comparativePeriod().startDate }} → {{ comparativePeriod().endDate }}</span>
      <span class="badge gray">{{ currentPeriod().currency }}</span>
      @if (report(); as r) {
        <span class="mini" style="opacity:.7">Gerado em {{ r.metadata.generatedAt.slice(0, 19).replace('T', ' ') }}</span>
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
        <div><h4>Erro ao carregar comparativo</h4><p>{{ error() }}</p></div>
      </div>
    }

    @if (report(); as r) {
      <div class="card">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
          <h3><i class="fa-solid fa-code-compare"></i> Comparativo — {{ r.metadata.period.label }} vs {{ r.comparativePeriod.label }}</h3>
          <span class="mini">Rubrica · Actual · Comparativo · Diferença · Var. %</span>
        </div>

        <app-comparative-table [rows]="r.rows" [currency]="r.metadata.currency" />

        <p class="mini" style="margin-top:8px; opacity:.7">
          Variação % = Diferença / |Comparativo| × 100. Quando o comparativo é 0, a variação é N/A.
        </p>
      </div>
    }
  `,
})
export class ComparativePage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);

  readonly currentPeriod = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    exercise: 2026,
    currency: 'Kz',
  });

  readonly comparativePeriod = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2025',
    startDate: '2025-01-01',
    endDate: '2025-12-31',
    exercise: 2025,
    currency: 'Kz',
  });

  readonly report = signal<ComparativeReport | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  onCurrentChange(next: ReportPeriod): void {
    this.currentPeriod.set(next);
  }

  onComparativeChange(next: ReportPeriod): void {
    this.comparativePeriod.set(next);
  }

  onSearch(value: { readonly current: ReportPeriod; readonly comparative: ReportPeriod }): void {
    this.currentPeriod.set(value.current);
    this.comparativePeriod.set(value.comparative);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.facade.getComparative(this.currentPeriod(), this.comparativePeriod()).subscribe({
      next: (r: ComparativeReport) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar comparativo';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  exportFile(format: string): void {
    console.log(
      `Exportar ${format} — placeholder. Backend: /api/reports/export?reportType=COMPARATIVE&format=${format}&start=${this.currentPeriod().startDate}&end=${this.currentPeriod().endDate}&comparativeStart=${this.comparativePeriod().startDate}&comparativeEnd=${this.comparativePeriod().endDate}`
    );
  }
}
