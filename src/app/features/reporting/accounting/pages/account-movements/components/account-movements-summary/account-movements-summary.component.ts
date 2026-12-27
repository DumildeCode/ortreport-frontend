import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-account-movements-summary',
  standalone: true,
  template: `
    <div class="card" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap:12px; background:var(--surface-soft, #f8fafc)">
      <div>
        <div class="mini" style="font-weight:700; opacity:.7; letter-spacing:.04em; text-transform:uppercase">Conta</div>
        <div style="font-size:15px; font-weight:800">{{ accountCode }} — {{ accountName }}</div>
        <div class="mini" style="opacity:.6">{{ entriesCount }} lançamento(s)</div>
      </div>
      <div style="text-align:right">
        <div class="mini" style="font-weight:700; opacity:.7">Saldo inicial</div>
        <div style="font-size:14px; font-weight:800">{{ fmt(initialBalance) }}</div>
      </div>
      <div style="text-align:right">
        <div class="mini" style="font-weight:700; opacity:.7">Débito do período</div>
        <div style="font-size:13px; font-weight:700; color:var(--green-ink, #0a7a42)">+ {{ fmt(periodDebit) }}</div>
      </div>
      <div style="text-align:right">
        <div class="mini" style="font-weight:700; opacity:.7">Crédito do período</div>
        <div style="font-size:13px; font-weight:700; color:var(--red)">− {{ fmt(periodCredit) }}</div>
      </div>
      <div style="text-align:right">
        <div class="mini" style="font-weight:700; opacity:.7">Saldo final</div>
        <div style="font-size:16px; font-weight:800; color:var(--blue)">{{ fmt(finalBalance) }}</div>
      </div>
    </div>
  `,
})
export class AccountMovementsSummaryComponent {
  @Input({ required: true }) accountCode!: string;
  @Input({ required: true }) accountName!: string;
  @Input({ required: true }) initialBalance!: number;
  @Input({ required: true }) periodDebit!: number;
  @Input({ required: true }) periodCredit!: number;
  @Input({ required: true }) finalBalance!: number;
  @Input({ required: true }) entriesCount!: number;
  @Input() currency: string = 'Kz';

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }
}
