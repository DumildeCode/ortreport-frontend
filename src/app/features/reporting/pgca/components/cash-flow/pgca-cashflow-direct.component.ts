import { Component, Input } from '@angular/core';
import type { PgcaCashFlowDirect } from '../../models/pgca-cashflow.model';

@Component({
  selector: 'app-pgca-cashflow-direct',
  standalone: true,
  template: `
    <div style="font-family: Inter, sans-serif; font-size:11px; overflow-x:auto; max-width:100%">
      <div style="text-align:center; margin-bottom:10px">
        <div style="font-weight:800">{{ cashflow.entity }} — Demonstração de Fluxos de Caixa (Directa)</div>
        <div style="font-size:9px; opacity:.6">{{ cashflow.period }} · {{ cashflow.currency }} — {{ cashflow.unit }}</div>
      </div>
      <div style="font-weight:800; background:#e0f2fe; padding:6px; border:1px solid #e5e7eb">Fluxos das actividades operacionais</div>
      <div style="display:grid; grid-template-columns: 1fr 120px; gap:0; padding:4px 6px; border:1px solid #e5e7eb; border-top:none; font-size:10px">
        <span>Recebimentos de clientes</span><span style="text-align:right">{{ fmt(cashflow.operacional.recebimentosClientes) }}</span>
        <span>Pagamentos a fornecedores e empregados</span><span style="text-align:right">{{ fmt(cashflow.operacional.pagamentosFornecedores) }}</span>
        <span style="font-weight:700">Caixa gerada pelas operações</span><span style="text-align:right; font-weight:700">{{ fmt(cashflow.operacional.caixaGerada) }}</span>
        <span>Juros pagos</span><span style="text-align:right">{{ fmt(cashflow.operacional.jurosPagos) }}</span>
        <span>Impostos sobre os lucros pagos</span><span style="text-align:right">{{ fmt(cashflow.operacional.impostosPagos) }}</span>
        <span style="font-weight:700">Caixa líquida proveniente das actividades operacionais</span><span style="text-align:right; font-weight:700">{{ fmt(cashflow.operacional.caixaLiquidaOperacional) }}</span>
      </div>
      <div style="font-weight:800; background:#fef3c7; padding:6px; border:1px solid #e5e7eb; border-top:none; margin-top:8px">Fluxos das actividades de investimento</div>
      <div style="display:grid; grid-template-columns: 1fr 120px; gap:0; padding:4px 6px; border:1px solid #e5e7eb; border-top:none; font-size:10px">
        <span>Caixa líquida usada nas actividades de investimento</span><span style="text-align:right; font-weight:700">{{ fmt(cashflow.investimento.caixaLiquidaInvestimento) }}</span>
      </div>
      <div style="font-weight:800; background:#ede9fe; padding:6px; border:1px solid #e5e7eb; border-top:none; margin-top:8px">Fluxos das actividades de financiamento</div>
      <div style="display:grid; grid-template-columns: 1fr 120px; gap:0; padding:4px 6px; border:1px solid #e5e7eb; border-top:none; font-size:10px">
        <span>Caixa líquida proveniente das actividades de financiamento</span><span style="text-align:right; font-weight:700">{{ fmt(cashflow.financiamento.caixaLiquidaFinanciamento) }}</span>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 120px; gap:0; padding:8px 6px; border:2px solid #1b75bb; background:#f0f4f9; font-weight:800; font-size:11px; margin-top:8px">
        <span>Aumento líquido de caixa e seus equivalentes</span><span style="text-align:right">{{ fmt(cashflow.aumentoLiquido) }}</span>
        <span>Caixa no início do período</span><span style="text-align:right">{{ fmt(cashflow.caixaInicio) }}</span>
        <span>Caixa no fim do período</span><span style="text-align:right">{{ fmt(cashflow.caixaFim) }}</span>
      </div>
      <div style="font-size:9px; opacity:.5; margin-top:6px; text-align:center">PGCA — 3 fluxos: operacional/investimento/financiamento — {{ cashflow.operacional.caixaLiquidaOperacional }} + {{ cashflow.investimento.caixaLiquidaInvestimento }} + {{ cashflow.financiamento.caixaLiquidaFinanciamento }} = {{ cashflow.aumentoLiquido }}</div>
    </div>
  `,
})
export class PgcaCashFlowDirectComponent {
  @Input({ required: true }) cashflow!: PgcaCashFlowDirect;
  fmt(v: number): string { return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v) + ' ' + this.cashflow.unit; }
}
