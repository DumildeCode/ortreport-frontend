import { Component, EventEmitter, Input, Output } from '@angular/core';

import type { ReportPeriod } from '../../../../models/reporting-accounting.model';

export interface AccountMovementsFilterValue {
  readonly accountCode: string;
  readonly period: ReportPeriod;
}

@Component({
  selector: 'app-account-movements-filter',
  standalone: true,
  template: `
    <div class="card" style="display:flex; gap:12px; align-items:end; flex-wrap:wrap">
      <div style="display:flex; flex-direction:column; gap:4px; min-width:min(160px, 100%)">
        <label for="mov-account" style="font-size:11px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; opacity:.7">Conta (PGC)</label>
        <input
          id="mov-account"
          type="text"
          class="input"
          [value]="accountCode"
          (input)="onAccountInput($event)"
          placeholder="Ex.: 21, 32, 61"
          style="padding:8px 10px; border:1px solid var(--border); border-radius:8px; font-size:13px; font-weight:600"
        />
        <span class="mini" style="opacity:.6">Consulte o extracto completo da conta</span>
      </div>

      <div style="display:flex; flex-direction:column; gap:4px">
        <span style="font-size:11px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; opacity:.7">Período</span>
        <div style="display:flex; gap:6px; flex-wrap:wrap">
          <button class="btn sm" [class.primary]="period.type === 'MONTHLY'" type="button" (click)="selectPeriod('MONTHLY')">Mês</button>
          <button class="btn sm" [class.primary]="period.type === 'QUARTERLY'" type="button" (click)="selectPeriod('QUARTERLY')">Trimestre</button>
          <button class="btn sm" [class.primary]="period.type === 'SEMIANNUAL'" type="button" (click)="selectPeriod('SEMIANNUAL')">Semestre</button>
          <button class="btn sm" [class.primary]="period.type === 'ANNUAL'" type="button" (click)="selectPeriod('ANNUAL')">Ano</button>
        </div>
        <span class="mini" style="opacity:.7">{{ period.label }} · {{ period.startDate }} → {{ period.endDate }} · {{ period.currency }}</span>
      </div>

      <span style="flex:1"></span>

      <div style="display:flex; gap:8px; align-items:center">
        <button class="btn sm primary" type="button" (click)="emitSearch()" [disabled]="loading || accountCode.trim().length === 0">
          <i class="fa-solid fa-magnifying-glass"></i> Pesquisar
        </button>
      </div>
    </div>
  `,
})
export class AccountMovementsFilterComponent {
  @Input({ required: true }) accountCode!: string;
  @Input({ required: true }) period!: ReportPeriod;
  @Input() loading: boolean = false;

  @Output() readonly accountCodeChange = new EventEmitter<string>();
  @Output() readonly periodChange = new EventEmitter<ReportPeriod>();
  @Output() readonly search = new EventEmitter<AccountMovementsFilterValue>();

  onAccountInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value: string = target.value.trimStart();
    this.accountCodeChange.emit(value);
  }

  selectPeriod(type: ReportPeriod['type']): void {
    let next: ReportPeriod;
    if (type === 'MONTHLY') {
      next = { type, label: 'Março 2026', startDate: '2026-03-01', endDate: '2026-03-31', exercise: 2026, currency: this.period.currency };
    } else if (type === 'QUARTERLY') {
      next = { type, label: 'Q1 2026', startDate: '2026-01-01', endDate: '2026-03-31', exercise: 2026, currency: this.period.currency };
    } else if (type === 'SEMIANNUAL') {
      next = { type, label: 'H1 2026', startDate: '2026-01-01', endDate: '2026-06-30', exercise: 2026, currency: this.period.currency };
    } else {
      next = { type, label: 'Exercício 2026', startDate: '2026-01-01', endDate: '2026-12-31', exercise: 2026, currency: this.period.currency };
    }
    this.periodChange.emit(next);
  }

  emitSearch(): void {
    const code: string = this.accountCode.trim();
    if (code.length === 0) return;
    this.search.emit({ accountCode: code, period: this.period });
  }
}
