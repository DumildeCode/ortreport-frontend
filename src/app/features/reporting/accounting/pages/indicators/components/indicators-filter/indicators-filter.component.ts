import { Component, EventEmitter, Input, Output } from '@angular/core';

import type { ReportPeriod } from '../../../../models/reporting-accounting.model';

@Component({
  selector: 'app-indicators-filter',
  standalone: true,
  template: `
    <div class="card" style="display:flex; gap:12px; align-items:center; flex-wrap:wrap">
      <span style="font-size:11px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; opacity:.7">Período</span>
      <div style="display:flex; gap:6px; flex-wrap:wrap">
        <button class="btn sm" [class.primary]="period.type === 'MONTHLY'" type="button" (click)="selectPeriod('MONTHLY')">Mês</button>
        <button class="btn sm" [class.primary]="period.type === 'QUARTERLY'" type="button" (click)="selectPeriod('QUARTERLY')">Trimestre</button>
        <button class="btn sm" [class.primary]="period.type === 'SEMIANNUAL'" type="button" (click)="selectPeriod('SEMIANNUAL')">Semestre</button>
        <button class="btn sm" [class.primary]="period.type === 'ANNUAL'" type="button" (click)="selectPeriod('ANNUAL')">Ano</button>
      </div>
      <span class="badge blue">{{ period.label }} · {{ period.startDate }} → {{ period.endDate }}</span>
      <span class="badge gray">{{ period.currency }}</span>
      <span style="flex:1"></span>
      <button class="btn sm primary" type="button" (click)="search.emit(period)" [disabled]="loading">
        <i class="fa-solid fa-chart-column"></i> Actualizar
      </button>
    </div>
  `,
})
export class IndicatorsFilterComponent {
  @Input({ required: true }) period!: ReportPeriod;
  @Input() loading: boolean = false;

  @Output() readonly periodChange = new EventEmitter<ReportPeriod>();
  @Output() readonly search = new EventEmitter<ReportPeriod>();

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
    this.search.emit(next);
  }
}
