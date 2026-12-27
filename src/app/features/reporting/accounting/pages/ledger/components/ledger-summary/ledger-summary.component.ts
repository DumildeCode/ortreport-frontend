import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ledger-summary',
  standalone: true,
  template: `
    <div class="card" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:12px; background:var(--surface-soft, #f8fafc)">
      <div>
        <div class="mini" style="font-weight:700; opacity:.7; letter-spacing:.04em; text-transform:uppercase">Conta</div>
        <div style="font-size:15px; font-weight:800">{{ accountCode }} — {{ accountName }}</div>
        <div class="mini" style="opacity:.6">{{ entriesCount }} movimento(s) no período</div>
      </div>
      <div style="text-align:right">
        <div class="mini" style="font-weight:700; opacity:.7">Saldo inicial</div>
        <div style="font-size:14px; font-weight:800">{{ fmt(initialBalance) }}</div>
      </div>
      <div style="text-align:right">
        <div class="mini" style="font-weight:700; opacity:.7">Saldo final</div>
        <div style="font-size:16px; font-weight:800; color:var(--blue)">{{ fmt(finalBalance) }}</div>
      </div>
      <div style="display:flex; align-items:center; justify-content:flex-end; gap:6px">
        <span class="badge" [class]="finalBalance >= 0 ? 'blue' : 'red'" style="font-size:11px; padding:6px 10px">
          {{ finalBalance >= 0 ? 'Saldo devedor' : 'Saldo credor' }}
        </span>
      </div>
    </div>
  `,
})
export class LedgerSummaryComponent {
  @Input({ required: true }) accountCode!: string;
  @Input({ required: true }) accountName!: string;
  @Input({ required: true }) initialBalance!: number;
  @Input({ required: true }) finalBalance!: number;
  @Input({ required: true }) entriesCount!: number;
  @Input() currency: string = 'Kz';

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }
}
