import { Component, inject, OnInit, signal } from '@angular/core';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import type { AccountMovementReport, ReportPeriod } from '../../models/reporting-accounting.model';
import { AccountMovementsFilterComponent } from './components/account-movements-filter/account-movements-filter.component';
import { AccountMovementsSummaryComponent } from './components/account-movements-summary/account-movements-summary.component';
import { AccountMovementsTableComponent } from './components/account-movements-table/account-movements-table.component';

@Component({
  selector: 'app-account-movements-page',
  standalone: true,
  imports: [PageHeaderComponent, AccountMovementsFilterComponent, AccountMovementsSummaryComponent, AccountMovementsTableComponent],
  template: `
    <app-page-header
      title="Movimentos por Conta"
      moduleLabel="Reporting → Contabilidade"
      description="Extracto detalhado por conta — saldo inicial, movimentos do período e saldo final"
    />

    <app-account-movements-filter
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
        <div><h4>Erro ao carregar movimentos</h4><p>{{ error() }}</p></div>
      </div>
    }

    @if (report(); as r) {
      <app-account-movements-summary
        [accountCode]="r.accountCode"
        [accountName]="r.accountName"
        [initialBalance]="r.initialBalance"
        [periodDebit]="r.periodDebit"
        [periodCredit]="r.periodCredit"
        [finalBalance]="r.finalBalance"
        [entriesCount]="r.entries.length"
        [currency]="r.metadata.currency"
      />

      <div class="card">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
          <h3><i class="fa-solid fa-list"></i> Movimentos — {{ r.accountCode }} · {{ r.accountName }}</h3>
          <span class="mini">{{ period().label }} · Saldo inicial → final</span>
        </div>

        <app-account-movements-table [entries]="r.entries" [currency]="r.metadata.currency" />

        <p class="mini" style="margin-top:8px; opacity:.7">
          Saldo inicial {{ fmt(r.initialBalance, r.metadata.currency) }} + débitos {{ fmt(r.periodDebit, r.metadata.currency) }} − créditos {{ fmt(r.periodCredit, r.metadata.currency) }} = saldo final {{ fmt(r.finalBalance, r.metadata.currency) }}.
        </p>
      </div>
    }
  `,
})
export class AccountMovementsPage implements OnInit {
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

  readonly report = signal<AccountMovementReport | null>(null);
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
      this.error.set('Indique o código da conta (PGC) para consultar os movimentos.');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.facade.getAccountMovements(code, this.period()).subscribe({
      next: (r: AccountMovementReport) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar movimentos por conta';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  fmt(value: number, currency: string): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + currency;
  }

  exportFile(format: string): void {
    const code: string = this.accountCode();
    console.log(
      `Exportar ${format} — placeholder. Backend: /api/reports/export?reportType=ACCOUNT_MOVEMENTS&format=${format}&accountCode=${code}&start=${this.period().startDate}&end=${this.period().endDate}`
    );
  }
}
