import { Component, Input } from '@angular/core';
import type { ReportColumn, ReportTable } from '../../engine/models/report-document.model';

@Component({
  selector: 'app-report-table',
  standalone: true,
  template: `
    <div style="border:1px solid #e5e7eb; border-radius:6px; overflow:hidden">
      <div style="display:grid; gap:0; font-size:10px; font-weight:700; background:#f0f4f9; padding:8px; border-bottom:1px solid #e5e7eb" [style.gridTemplateColumns]="'repeat(' + table.columns.length + ', 1fr)'">
        @for (c of table.columns; track c.key) {
          <span [style.textAlign]="c.align">{{ c.label }}</span>
        }
      </div>
      <ng-container>
        @for (row of table.rows; track $index) {
          <div style="display:grid; gap:0; font-size:10px; padding:7px 8px; border-bottom:1px solid #f1f5f9" [style.gridTemplateColumns]="'repeat(' + table.columns.length + ', 1fr)'">
            @for (c of table.columns; track c.key) {
              <span [style.textAlign]="c.align">{{ formatCell(row[c.key], c.format) }}</span>
            }
          </div>
        }
      </ng-container>
      <ng-container>
        @if (table.totals) {
          <div style="display:grid; gap:0; font-size:10px; font-weight:800; padding:8px; background:#f8fafc; border-top:2px solid #1b75bb" [style.gridTemplateColumns]="'repeat(' + table.columns.length + ', 1fr)'">
            @for (c of table.columns; track c.key) {
              <span [style.textAlign]="c.align">{{ formatCell((table.totals)[c.key], c.format) }}</span>
            }
          </div>
        }
      </ng-container>
    </div>
  `,
})
export class ReportTableComponent<T> {
  @Input({ required: true }) table!: ReportTable<T>;
  formatCell(value: unknown, format: string): string {
    if (value === null || value === undefined) return '—';
    if (format === 'CURRENCY') return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(Number(value)) + ' Kz';
    if (format === 'PERCENTAGE') return Number(value).toFixed(1) + '%';
    return String(value);
  }
}
