import { Component, Input } from '@angular/core';
import type { PgcaIncomeStatementNature } from '../../models/pgca-income-statement.model';

@Component({
  selector: 'app-pgca-income-nature',
  standalone: true,
  template: `
    <div style="font-family: Inter, sans-serif; font-size:11px; overflow-x:auto; max-width:100%">
      <div style="text-align:center; margin-bottom:10px">
        <div style="font-weight:800">{{ statement.entity }} — Demonstração de Resultados por Natureza</div>
        <div style="font-size:9px; opacity:.6">{{ statement.period }} · {{ statement.currency }} — {{ statement.unit }}</div>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 60px 100px 100px; gap:0; font-weight:800; background:#f0f4f9; padding:6px; border:1px solid #e5e7eb; font-size:10px">
        <span>RUBRICA</span><span style="text-align:right">Nota</span><span style="text-align:right">{{ statement.exercise }}</span><span style="text-align:right">{{ statement.comparativeExercise }}</span>
      </div>
      @for (r of lines(); track r.order) {
        <div style="display:grid; grid-template-columns: 1fr 60px 100px 100px; gap:0; padding:5px 6px; border:1px solid #e5e7eb; border-top:none; font-size:10px" [style.fontWeight]="r.isResult ? '800' : '400'" [style.background]="r.isResult ? '#f8fafc' : 'white'">
          <span>{{ r.order }}. {{ r.name }}</span><span style="text-align:right">{{ r.noteNumber ?? '—' }}</span><span style="text-align:right">{{ fmt(r.value) }}</span><span style="text-align:right; opacity:.6">{{ fmt(r.comparativeValue ?? 0) }}</span>
        </div>
      }
      <div style="font-size:9px; opacity:.5; margin-top:6px; text-align:center">PGCA — ordem e nomenclatura preservadas — Vendas (Nota 22) → Resultado líquido</div>
    </div>
  `,
})
export class PgcaIncomeStatementNatureComponent {
  @Input({ required: true }) statement!: PgcaIncomeStatementNature;
  lines = () => [
    this.statement.vendas, this.statement.prestacoesServicos, this.statement.outrosProveitosOperacionais,
    this.statement.variacaoProdutos, this.statement.trabalhosPropriaEmpresa, this.statement.custoMercadorias,
    this.statement.custosPessoal, this.statement.amortizacoes, this.statement.outrosCustosOperacionais,
    this.statement.resultadosOperacionais, this.statement.resultadosFinanceiros, this.statement.resultadosFiliais,
    this.statement.resultadosNaoOperacionais, this.statement.resultadosAntesImpostos, this.statement.impostoRendimento,
    this.statement.resultadosActividadesCorrentes, this.statement.resultadosExtraordinarios, this.statement.impostoExtraordinarios, this.statement.resultadosLiquidos,
  ];
  fmt(v: number): string { return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v) + ' ' + this.statement.unit; }
}
