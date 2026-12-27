import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import type { IncomeStatementReport, ReportPeriod } from '../../models/reporting-accounting.model';

type IncomeLineView = {
  readonly name: string;
  readonly current: number;
  readonly comparative: number | null;
  readonly variation: number | null;
  readonly variationPercent: number | null;
};

@Component({
  selector: 'app-income-statement-page',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header
      title="Demonstração de Resultados por Natureza"
      moduleLabel="Reporting → Contabilidade"
      description="Proveitos, custos e resultados — DRE por Natureza (PGC Angola)"
    />

    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }}</span>
      @if (showComparative()) {
        <span class="badge violet">Comparativo: {{ comparativePeriod().label }}</span>
      }
      <label style="display:flex; align-items:center; gap:6px; font-size:12px; font-weight:600; cursor:pointer">
        <input type="checkbox" [checked]="showComparative()" (change)="toggleComparative($event)" />
        Comparativo 2025 / 2026
      </label>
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
      <div class="card">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
          <h3><i class="fa-solid fa-chart-line"></i> DRE — {{ r.metadata.period.label }}</h3>
          <span class="mini">Gerado em {{ r.metadata.generatedAt.slice(0, 19).replace('T', ' ') }}</span>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rubrica</th>
                <th style="text-align:right">{{ period().label }}</th>
                @if (showComparative()) {
                  <th style="text-align:right">{{ comparativePeriod().label }}</th>
                  <th style="text-align:right">Variação (abs.)</th>
                  <th style="text-align:right">Var. %</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.name) {
                <tr [style.fontWeight]="isResultado(row.name) ? '800' : '400'" [style.background]="isResultado(row.name) ? 'var(--surface-soft, #f8fafc)' : 'transparent'">
                  <td>
                    {{ row.name }}
                    @if (isResultado(row.name)) {
                      <span class="badge blue" style="margin-left:6px; font-size:10px">Resultado</span>
                    }
                  </td>
                  <td style="text-align:right">{{ fmt(row.current) }}</td>
                  @if (showComparative()) {
                    <td style="text-align:right">{{ row.comparative !== null ? fmt(row.comparative) : '—' }}</td>
                    <td style="text-align:right">
                      @if (row.variation !== null) {
                        <span [style.color]="row.variation > 0 ? 'var(--green-ink, #0a7a42)' : row.variation < 0 ? 'var(--red)' : 'inherit'">
                          {{ fmtVariation(row.variation) }}
                        </span>
                      } @else {
                        —
                      }
                    </td>
                    <td style="text-align:right">
                      @if (row.variationPercent === null) {
                        <span class="badge gray">N/A</span>
                      } @else {
                        <span [style.color]="row.variationPercent > 0 ? 'var(--green-ink, #0a7a42)' : row.variationPercent < 0 ? 'var(--red)' : 'inherit'">
                          {{ fmtPercent(row.variationPercent) }}
                        </span>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="card" style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap; align-items:center; background:var(--surface-soft, #f8fafc)">
          <span class="mini" style="opacity:.7">Legenda:</span>
          <span class="badge green">Proveitos (+)</span>
          <span class="badge red">Custos (−)</span>
          <span class="badge blue">Resultado</span>
          <span class="badge gray">N/A — base 0 no comparativo</span>
          <span style="flex:1"></span>
          <a class="btn sm" [routerLink]="['/reporting/accounting/trial-balance']">Ver Balancete</a>
          <a class="btn sm" [routerLink]="['/reporting/accounting/balance-sheet']">Ver Balanço</a>
        </div>
      </div>
    }
  `,
})
export class IncomeStatementPage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);

  readonly period = signal<ReportPeriod>({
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

  readonly showComparative = signal<boolean>(true);

  readonly report = signal<IncomeStatementReport | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly rows = computed<readonly IncomeLineView[]>(() => {
    const r: IncomeStatementReport | null = this.report();
    if (!r) return [];
    const showComp: boolean = this.showComparative();
    return r.lines.map((l) => {
      // Se showComparative false, esconde comparativo mesmo que mock já tenha
      const comparative: number | null = showComp ? (l.comparative ?? this.resolveComparativeFromAlt(r, l.name)) : null;
      // variação já vem no mock; se não vier calcula
      let variation: number | null = null;
      let variationPercent: number | null = null;
      if (showComp && comparative !== null) {
        if (l.variation !== undefined) {
          variation = l.variation ?? l.current - comparative;
        } else {
          variation = l.current - comparative;
        }
        if (l.variationPercent !== undefined) {
          variationPercent = l.variationPercent ?? null;
        } else {
          variationPercent = comparative === 0 ? null : (variation / Math.abs(comparative)) * 100;
        }
        // Se base 0 → N/A
        if (comparative === 0) variationPercent = null;
      }
      return {
        name: l.name,
        current: l.current,
        comparative,
        variation,
        variationPercent,
      };
    });
  });

  ngOnInit(): void {
    this.load();
  }

  toggleComparative(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.showComparative.set(target.checked);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const comparative: ReportPeriod | null = this.showComparative() ? this.comparativePeriod() : null;
    this.facade.getIncomeStatement(this.period(), comparative).subscribe({
      next: (r: IncomeStatementReport) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar DRE';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  isResultado(name: string): boolean {
    const n: string = name.toLowerCase();
    return n.includes('resultado');
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' Kz';
  }

  fmtVariation(value: number): string {
    const sign: string = value > 0 ? '+' : '';
    return sign + this.fmt(value);
  }

  fmtPercent(value: number): string {
    const sign: string = value > 0 ? '+' : '';
    return sign + new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value) + '%';
  }

  exportFile(format: string): void {
    const content = `Relatório DRE — ${this.period().label} — Formato ${format} — Gerado em ${new Date().toLocaleString('pt-PT')}`;
    const blob = new Blob([content], { type: format === 'PDF' ? 'application/pdf' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DRE_${this.period().label}.${format.toLowerCase()}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private resolveComparativeFromAlt(report: IncomeStatementReport, name: string): number | null {
    if (report.comparative && report.comparative.lines) {
      const found = report.comparative.lines.find((x) => x.name === name);
      if (found) return found.current;
    }
    return null;
  }
}
