import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { Diary } from '../../models/diary.model';
import type { DocumentType } from '../../models/document-type.model';
import type { LaunchType } from '../../models/launch-type.model';

export interface AccountingFilters {
  readonly query: string;
  readonly status: string;
  readonly diaryId: number | null;
  readonly documentTypeId: number | null;
  readonly launchTypeId: number | null;
  readonly dateFrom: string;
  readonly dateTo: string;
}

@Component({
  selector: 'app-accounting-filters',
  standalone: true,
  template: `
    <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center">
      <div class="search-input" style="flex:1; min-width:220px">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="text" placeholder="Pesquisar número, descrição, documento..." [value]="filters.query" (input)="onQuery($event)" />
      </div>
      <select [value]="filters.status" (change)="onStatus($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px">
        <option value="">Todos estados</option>
        <option value="0">RASCUNHO</option>
        <option value="1">CONFIRMADO</option>
        <option value="2">CANCELADO</option>
        <option value="3">ANULADO</option>
      </select>
      <select [value]="filters.diaryId ?? ''" (change)="onDiary($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px">
        <option value="">Todos diários</option>
        @for (d of diaries; track d.id) { <option [value]="d.id">{{ d.name }}</option> }
      </select>
      <select [value]="filters.documentTypeId ?? ''" (change)="onDocType($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px">
        <option value="">Todos documentos</option>
        @for (d of documentTypes; track d.id) { <option [value]="d.id">{{ d.name }}</option> }
      </select>
      <select [value]="filters.launchTypeId ?? ''" (change)="onLaunchType($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px">
        <option value="">Todos lanç. tipos</option>
        @for (t of launchTypes; track t.id) { <option [value]="t.id">{{ t.name }}</option> }
      </select>
      <input type="date" [value]="filters.dateFrom" (input)="onDateFrom($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px" />
      <input type="date" [value]="filters.dateTo" (input)="onDateTo($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px" />
      @if (hasActiveFilters) {
        <button class="btn sm" type="button" (click)="clear.emit()">Limpar filtros</button>
      }
    </div>
  `,
})
export class AccountingFiltersComponent {
  @Input({ required: true }) filters!: AccountingFilters;
  @Input() diaries: readonly Diary[] = [];
  @Input() documentTypes: readonly DocumentType[] = [];
  @Input() launchTypes: readonly LaunchType[] = [];
  @Output() filtersChange = new EventEmitter<AccountingFilters>();
  @Output() clear = new EventEmitter<void>();

  get hasActiveFilters(): boolean {
    return !!this.filters.query || !!this.filters.status || this.filters.diaryId !== null || this.filters.documentTypeId !== null || this.filters.launchTypeId !== null || !!this.filters.dateFrom || !!this.filters.dateTo;
  }

  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.emit({ ...this.filters, query: target.value });
  }
  onStatus(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.emit({ ...this.filters, status: target.value });
  }
  onDiary(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const v = target.value ? Number(target.value) : null;
    this.emit({ ...this.filters, diaryId: v !== null && Number.isFinite(v) ? v : null });
  }
  onDocType(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const v = target.value ? Number(target.value) : null;
    this.emit({ ...this.filters, documentTypeId: v !== null && Number.isFinite(v) ? v : null });
  }
  onLaunchType(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const v = target.value ? Number(target.value) : null;
    this.emit({ ...this.filters, launchTypeId: v !== null && Number.isFinite(v) ? v : null });
  }
  onDateFrom(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.emit({ ...this.filters, dateFrom: target.value });
  }
  onDateTo(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.emit({ ...this.filters, dateTo: target.value });
  }

  private emit(next: AccountingFilters): void {
    this.filtersChange.emit(next);
  }
}
