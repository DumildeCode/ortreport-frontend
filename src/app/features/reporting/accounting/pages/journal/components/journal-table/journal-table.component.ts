import { Component, Input } from '@angular/core';

import type { JournalLine } from '../../../../models/reporting-accounting.model';

@Component({
  selector: 'app-journal-table',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Número</th>
            <th>Diário</th>
            <th>Documento</th>
            <th>Descrição</th>
            <th style="text-align:right">Débito</th>
            <th style="text-align:right">Crédito</th>
          </tr>
        </thead>
        <tbody>
          @for (line of lines; track line.lineId) {
            <tr>
              <td style="white-space:nowrap">{{ line.date }}</td>
              <td><span class="badge gray" style="font-family:monospace">{{ line.number }}</span></td>
              <td><span class="badge blue" style="font-size:11px">{{ line.diary }}</span></td>
              <td style="white-space:nowrap">{{ line.document }}</td>
              <td style="max-width:280px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap" [attr.title]="line.description">{{ line.description }}</td>
              <td style="text-align:right; white-space:nowrap">{{ fmt(line.debit) }}</td>
              <td style="text-align:right; white-space:nowrap">{{ fmt(line.credit) }}</td>
            </tr>
          }
        </tbody>
        @if (lines.length > 0) {
          <tfoot>
            <tr style="font-weight:800; background:var(--surface-soft, #f8fafc)">
              <td colspan="5" style="text-align:right">Total do período</td>
              <td style="text-align:right">{{ fmt(totalDebit) }}</td>
              <td style="text-align:right">{{ fmt(totalCredit) }}</td>
            </tr>
          </tfoot>
        }
      </table>
    </div>
    @if (lines.length === 0) {
      <div class="empty" style="text-align:center; padding:24px; opacity:.7">
        <i class="fa-solid fa-book" style="font-size:20px"></i>
        <p class="mini">Sem lançamentos no período seleccionado.</p>
      </div>
    }
  `,
})
export class JournalTableComponent {
  @Input({ required: true }) lines: readonly JournalLine[] = [];
  @Input() currency: string = 'Kz';

  get totalDebit(): number {
    return this.lines.reduce((acc: number, l: JournalLine) => acc + l.debit, 0);
  }

  get totalCredit(): number {
    return this.lines.reduce((acc: number, l: JournalLine) => acc + l.credit, 0);
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }
}
