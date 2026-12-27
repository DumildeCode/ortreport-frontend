import { Component, Input } from '@angular/core';

import type { ComparativeRow } from '../../../../models/reporting-accounting.model';

@Component({
  selector: 'app-comparative-table',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Rubrica</th>
            <th style="text-align:right">Actual</th>
            <th style="text-align:right">Comparativo</th>
            <th style="text-align:right">Diferença</th>
            <th style="text-align:right">Var. %</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row.rubrica) {
            <tr>
              <td style="font-weight:600">{{ row.rubrica }}</td>
              <td style="text-align:right; white-space:nowrap">{{ fmt(row.current) }}</td>
              <td style="text-align:right; white-space:nowrap">{{ fmt(row.comparative) }}</td>
              <td style="text-align:right; white-space:nowrap" [style.color]="row.difference === 0 ? 'inherit' : row.difference > 0 ? 'var(--green-ink, #0a7a42)' : 'var(--red)'">
                {{ fmtSigned(row.difference) }}
              </td>
              <td style="text-align:right; white-space:nowrap">
                @if (row.variationPercent === null) {
                  <span class="badge gray">N/A</span>
                } @else {
                  <span [style.color]="row.variationPercent > 0 ? 'var(--green-ink, #0a7a42)' : row.variationPercent < 0 ? 'var(--red)' : 'inherit'">
                    {{ fmtPercent(row.variationPercent) }}
                  </span>
                }
              </td>
            </tr>
          }
        </tbody>
        @if (rows.length > 0) {
          <tfoot>
            <tr style="font-weight:800; background:var(--surface-soft, #f8fafc)">
              <td>Total / análise</td>
              <td style="text-align:right">{{ fmt(totalCurrent) }}</td>
              <td style="text-align:right">{{ fmt(totalComparative) }}</td>
              <td style="text-align:right">{{ fmtSigned(totalDifference) }}</td>
              <td style="text-align:right">
                @if (totalVariationPercent === null) {
                  <span class="badge gray">N/A</span>
                } @else {
                  {{ fmtPercent(totalVariationPercent) }}
                }
              </td>
            </tr>
          </tfoot>
        }
      </table>
    </div>

    @if (rows.length === 0) {
      <div class="empty" style="text-align:center; padding:24px; opacity:.7">
        <i class="fa-solid fa-code-compare" style="font-size:20px"></i>
        <p class="mini">Sem dados comparativos para os períodos seleccionados.</p>
      </div>
    }
  `,
})
export class ComparativeTableComponent {
  @Input({ required: true }) rows: readonly ComparativeRow[] = [];
  @Input() currency: string = 'Kz';

  get totalCurrent(): number {
    return this.rows.reduce((acc: number, r: ComparativeRow) => acc + r.current, 0);
  }

  get totalComparative(): number {
    return this.rows.reduce((acc: number, r: ComparativeRow) => acc + r.comparative, 0);
  }

  get totalDifference(): number {
    return this.rows.reduce((acc: number, r: ComparativeRow) => acc + r.difference, 0);
  }

  get totalVariationPercent(): number | null {
    const base: number = this.totalComparative;
    if (base === 0) return null;
    return (this.totalDifference / Math.abs(base)) * 100;
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }

  fmtSigned(value: number): string {
    const sign: string = value > 0 ? '+' : '';
    return sign + this.fmt(value);
  }

  fmtPercent(value: number): string {
    const sign: string = value > 0 ? '+' : '';
    return sign + new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value) + '%';
  }
}
