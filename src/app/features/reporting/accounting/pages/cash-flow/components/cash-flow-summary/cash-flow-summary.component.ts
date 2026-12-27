import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-cash-flow-summary',
  standalone: true,
  template: `
    <div class="card" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:12px; background:var(--surface-soft, #f8fafc)">
      <div>
        <div class="mini" style="font-weight:700; opacity:.7">Variação Líquida de Caixa</div>
        <div style="font-size:18px; font-weight:800" [style.color]="variacaoLiquida < 0 ? 'var(--red)' : 'var(--green-ink, #0a7a42)'">{{ fmt(variacaoLiquida) }}</div>
        <div class="mini" style="opacity:.6">Operacional + Investimento + Financiamento</div>
      </div>
      <div>
        <div class="mini" style="font-weight:700; opacity:.7">Caixa Inicial</div>
        <div style="font-size:16px; font-weight:700">{{ fmt(caixaInicial) }}</div>
      </div>
      <div>
        <div class="mini" style="font-weight:700; opacity:.7">Caixa Final</div>
        <div style="font-size:16px; font-weight:800">{{ fmt(caixaFinal) }}</div>
        <div class="mini" style="opacity:.6">Inicial + Variação</div>
      </div>
      <div style="display:flex; align-items:center; justify-content:flex-end">
        <span class="badge" [class]="variacaoLiquida >= 0 ? 'green' : 'red'" style="font-size:11px; padding:6px 10px">
          {{ variacaoLiquida >= 0 ? 'Fluxo positivo' : 'Fluxo negativo' }}
        </span>
      </div>
    </div>
  `,
})
export class CashFlowSummaryComponent {
  @Input({ required: true }) variacaoLiquida!: number;
  @Input({ required: true }) caixaInicial!: number;
  @Input({ required: true }) caixaFinal!: number;
  @Input() currency: string = 'Kz';

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }
}
