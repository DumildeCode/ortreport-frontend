import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface DataTableColumn {
  readonly key: string;
  readonly header: string;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            @for (col of columns; track col.key) {
              <th>{{ col.header }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @if (rows.length === 0) {
            <tr>
              <td [attr.colspan]="columns.length" style="text-align:center; padding:34px; color:var(--muted)">
                <i class="fa-regular fa-folder-open" style="font-size:22px; display:block; margin-bottom:8px; opacity:.4"></i>
                Sem registos
              </td>
            </tr>
          } @else {
            @for (row of rows; track $index) {
              <tr (click)="rowClick.emit($index)" [class.clickable]="clickable">
                @for (col of columns; track col.key) {
                  <td [innerHTML]="getCell(row, col.key)"></td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `,
})
export class DataTableComponent<T extends Record<string, unknown>> {
  @Input({ required: true }) columns: readonly DataTableColumn[] = [];
  @Input({ required: true }) rows: readonly T[] = [];
  @Input() clickable = false;
  @Output() rowClick = new EventEmitter<number>();

  getCell(row: T, key: string): string {
    const val = row[key];
    if (val === null || val === undefined) return '<span class="mini">—</span>';
    return String(val);
  }
}
