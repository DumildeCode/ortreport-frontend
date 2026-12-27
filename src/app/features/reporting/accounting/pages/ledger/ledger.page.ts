import { Component, inject, OnInit, signal } from '@angular/core';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import type { LedgerReport, ReportPeriod } from '../../models/reporting-accounting.model';
import { LedgerFilterComponent } from './components/ledger-filter/ledger-filter.component';
import { LedgerSummaryComponent } from './components/ledger-summary/ledger-summary.component';
import { LedgerTableComponent } from './components/ledger-table/ledger-table.component';

@Component({
  selector: 'app-ledger-page',
  standalone: true,
  imports: [PageHeaderComponent, LedgerFilterComponent, LedgerSummaryComponent, LedgerTableComponent],
  template: `
    <app-page-header
      title="Livro Razão"
      moduleLabel="Reporting → Contabilidade"
      description="Movimentos por conta com saldo progressivo — selecção de conta e período"
    />

    <app-ledger-filter
      [accountCode]="accountCode()"
      [period]="period()"
      [loading]="loading()"
      (accountCodeChange)="onAccountCodeChange($event)"
      (periodChange)="onPeriodChange($event)"
      (search)="onSearch($event)"
    />

    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }}</span>
      <span class="badge violet">Conta {{ accountCode() }}</span>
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
        <div><h4>Erro ao carregar razão</h4><p>{{ error() }}</p></div>
      </div>
    }

    @if (report(); as r) {
      <app-ledger-summary
        [accountCode]="r.accountCode"
        [accountName]="r.accountName"
        [initialBalance]="r.initialBalance"
        [finalBalance]="r.finalBalance"
        [entriesCount]="r.entries.length"
        [currency]="r.metadata.currency"
      />

      <div class="card">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
          <h3><i class="fa-solid fa-book-open"></i> Razão — {{ r.accountCode }} · {{ r.accountName }}</h3>
          <span class="mini">{{ period().label }} · Saldo progressivo por movimento</span>
        </div>

        <app-ledger-table [entries]="r.entries" [currency]="r.metadata.currency" />

        <p class="mini" style="margin-top:8px; opacity:.7">
          Colunas: Data · Descrição · Lançamento · Débito · Crédito · Saldo progressivo. O saldo é calculado movimento a movimento a partir do saldo inicial.
        </p>
      </div>
    }
  `,
})
export class LedgerPage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);

  readonly accountCode = signal<string>('21');
  readonly period = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    exercise: 2026,
    currency: 'Kz',
  });

  readonly report = signal<LedgerReport | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  onAccountCodeChange(value: string): void {
    this.accountCode.set(value);
  }

  onPeriodChange(next: ReportPeriod): void {
    this.period.set(next);
  }

  onSearch(value: { readonly accountCode: string; readonly period: ReportPeriod }): void {
    this.accountCode.set(value.accountCode);
    this.period.set(value.period);
    this.load();
  }

  load(): void {
    const code: string = this.accountCode().trim();
    if (code.length === 0) {
      this.error.set('Indique o código da conta (PGC) para consultar o razão.');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.facade.getLedger(code, this.period()).subscribe({
      next: (r: LedgerReport) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar livro razão';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  exportFile(format: string): void {
    const code: string = this.accountCode();
    console.log(
      `Exportar ${format} — placeholder. Backend: /api/reports/export?reportType=LEDGER&format=${format}&accountCode=${code}&start=${this.period().startDate}&end=${this.period().endDate}`
    );
  }
}
