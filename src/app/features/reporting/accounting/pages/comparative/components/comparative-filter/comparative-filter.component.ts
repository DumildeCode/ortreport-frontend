import { Component, EventEmitter, Input, Output } from '@angular/core';

import type { ReportPeriod } from '../../../../models/reporting-accounting.model';

export interface ComparativeFilterValue {
  readonly current: ReportPeriod;
  readonly comparative: ReportPeriod;
}

@Component({
  selector: 'app-comparative-filter',
  standalone: true,
  template: `
    <div class="card" style="display:flex; gap:16px; align-items:end; flex-wrap:wrap">
      <div style="display:flex; flex-direction:column; gap:4px; flex:1; min-width:min(220px, 100%)">
        <span style="font-size:11px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; opacity:.7">Período actual</span>
        <div style="display:flex; gap:6px; flex-wrap:wrap">
          <button class="btn sm" [class.primary]="current.type === 'MONTHLY'" type="button" (click)="selectCurrent('MONTHLY')">Mês</button>
          <button class="btn sm" [class.primary]="current.type === 'QUARTERLY'" type="button" (click)="selectCurrent('QUARTERLY')">Trimestre</button>
          <button class="btn sm" [class.primary]="current.type === 'SEMIANNUAL'" type="button" (click)="selectCurrent('SEMIANNUAL')">Semestre</button>
          <button class="btn sm" [class.primary]="current.type === 'ANNUAL'" type="button" (click)="selectCurrent('ANNUAL')">Ano</button>
        </div>
        <span class="badge blue" style="align-self:flex-start">{{ current.label }} · {{ current.startDate }} → {{ current.endDate }}</span>
      </div>

      <div style="display:flex; flex-direction:column; gap:4px; flex:1; min-width:min(220px, 100%)">
        <span style="font-size:11px; font-weight:800; letter-spacing:.04em; text-transform:uppercase; opacity:.7">Período comparativo</span>
        <div style="display:flex; gap:6px; flex-wrap:wrap">
          <button class="btn sm" [class.violet]="comparative.exercise === 2025" type="button" (click)="selectComparative(2025)">2025</button>
          <button class="btn sm" [class.violet]="comparative.exercise === 2024" type="button" (click)="selectComparative(2024)">2024</button>
          <button class="btn sm" [class.gray]="comparative.type === 'QUARTERLY'" type="button" (click)="selectComparativeQuarter()">Q1 2025</button>
        </div>
        <span class="badge violet" style="align-self:flex-start">{{ comparative.label }} · {{ comparative.startDate }} → {{ comparative.endDate }}</span>
      </div>

      <div style="display:flex; gap:8px; align-items:center">
        <button class="btn sm primary" type="button" (click)="emitSearch()" [disabled]="loading">
          <i class="fa-solid fa-code-compare"></i> Comparar
        </button>
      </div>
    </div>
  `,
})
export class ComparativeFilterComponent {
  @Input({ required: true }) current!: ReportPeriod;
  @Input({ required: true }) comparative!: ReportPeriod;
  @Input() loading: boolean = false;

  @Output() readonly currentChange = new EventEmitter<ReportPeriod>();
  @Output() readonly comparativeChange = new EventEmitter<ReportPeriod>();
  @Output() readonly search = new EventEmitter<ComparativeFilterValue>();

  selectCurrent(type: ReportPeriod['type']): void {
    let next: ReportPeriod;
    if (type === 'MONTHLY') {
      next = { type, label: 'Março 2026', startDate: '2026-03-01', endDate: '2026-03-31', exercise: 2026, currency: this.current.currency };
    } else if (type === 'QUARTERLY') {
      next = { type, label: 'Q1 2026', startDate: '2026-01-01', endDate: '2026-03-31', exercise: 2026, currency: this.current.currency };
    } else if (type === 'SEMIANNUAL') {
      next = { type, label: 'H1 2026', startDate: '2026-01-01', endDate: '2026-06-30', exercise: 2026, currency: this.current.currency };
    } else {
      next = { type, label: 'Exercício 2026', startDate: '2026-01-01', endDate: '2026-12-31', exercise: 2026, currency: this.current.currency };
    }
    this.currentChange.emit(next);
  }

  selectComparative(exercise: number): void {
    const next: ReportPeriod = {
      type: 'ANNUAL',
      label: `Exercício ${exercise}`,
      startDate: `${exercise}-01-01`,
      endDate: `${exercise}-12-31`,
      exercise,
      currency: this.comparative.currency,
    };
    this.comparativeChange.emit(next);
  }

  selectComparativeQuarter(): void {
    const next: ReportPeriod = {
      type: 'QUARTERLY',
      label: 'Q1 2025',
      startDate: '2025-01-01',
      endDate: '2025-03-31',
      exercise: 2025,
      currency: this.comparative.currency,
    };
    this.comparativeChange.emit(next);
  }

  emitSearch(): void {
    this.search.emit({ current: this.current, comparative: this.comparative });
  }
}
