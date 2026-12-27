import { Component, Input } from '@angular/core';

import type { LedgerEntry } from '../../../../models/reporting-accounting.model';

@Component({
  selector: 'app-account-movements-table',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Descrição</th>
            <th>Lançamento</th>
            <th style="text-align:right">Débito</th>
            <th style="text-align:right">Crédito</th>
            <th style="text-align:right">Saldo</th>
          </tr>
        </thead>
        <tbody>
          @for (entry of entries; track entry.releaseNumber + entry.date + entry.description) {
            <tr>
              <td style="white-space:nowrap">{{ entry.date }}</td>
              <td style="max-width:320px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap" [attr.title]="entry.description">
                {{ entry.description }}
              </td>
              <td>
                @if (entry.releaseNumber) {
                  <span class="badge gray" style="font-family:monospace; font-size:11px">{{ entry.releaseNumber }}</span>
                } @else {
                  <span class="mini" style="opacity:.5">—</span>
                }
              </td>
              <td style="text-align:right; white-space:nowrap">{{ fmt(entry.debit) }}</td>
              <td style="text-align:right; white-space:nowrap">{{ fmt(entry.credit) }}</td>
              <td style="text-align:right; white-space:nowrap; font-weight:700">{{ fmt(entry.balance) }}</td>
            </tr>
          }
        </tbody>
        @if (entries.length > 0) {
          <tfoot>
            <tr style="font-weight:800; background:var(--surface-soft, #f8fafc)">
              <td colspan="3" style="text-align:right">Total no período</td>
              <td style="text-align:right">{{ fmt(totalDebit) }}</td>
              <td style="text-align:right">{{ fmt(totalCredit) }}</td>
              <td style="text-align:right">{{ fmt(lastBalance) }}</td>
            </tr>
          </tfoot>
        }
      </table>
    </div>

    @if (entries.length === 0) {
      <div class="empty" style="text-align:center; padding:24px; opacity:.7">
        <i class="fa-solid fa-list" style="font-size:20px"></i>
        <p class="mini">Sem movimentos para a conta e período seleccionados.</p>
      </div>
    }
  `,
})
export class AccountMovementsTableComponent {
  @Input({ required: true }) entries: readonly LedgerEntry[] = [];
  @Input() currency: string = 'Kz';

  get totalDebit(): number {
    return this.entries.reduce((acc: number, e: LedgerEntry) => acc + e.debit, 0);
  }

  get totalCredit(): number {
    return this.entries.reduce((acc: number, e: LedgerEntry) => acc + e.credit, 0);
  }

  get lastBalance(): number {
    if (this.entries.length === 0) return 0;
    const last: LedgerEntry | undefined = this.entries[this.entries.length - 1];
    return last ? last.balance : 0;
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }
}
