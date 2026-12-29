import { Component, Input } from '@angular/core';
import type { PgcaBalanceSheet } from '../../models/pgca-balance-sheet.model';

@Component({
  selector: 'app-pgca-balance-sheet',
  standalone: true,
  template: `
    <div style="font-family: Inter, sans-serif; font-size:11px; overflow-x:auto; max-width:100%">
      <div style="text-align:center; margin-bottom:12px">
        <div style="font-weight:800; font-size:13px">{{ balance.entity }} — Balanço em {{ balance.period }}</div>
        <div style="font-size:9px; opacity:.6">Moeda: {{ balance.currency }} — Unidade: {{ balance.unit }} — Exercício: {{ balance.exercise }} vs {{ balance.comparativeExercise }}</div>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 100px 100px 60px; gap:0; font-weight:800; background:#f0f4f9; padding:6px; border:1px solid #e5e7eb; font-size:10px">
        <span>RUBRICA</span><span style="text-align:right">Nota</span><span style="text-align:right">{{ balance.exercise }}</span><span style="text-align:right">{{ balance.comparativeExercise }}</span>
      </div>
      <!-- Activo -->
      <div style="font-weight:800; background:#e0f2fe; padding:6px; border:1px solid #e5e7eb; border-top:none">ACTIVO</div>
      <div style="font-weight:700; background:#f8fafc; padding:4px 6px; border:1px solid #e5e7eb; border-top:none">Activos não correntes</div>
      @for (r of activoNaoCorrente(); track r.order) {
        <div style="display:grid; grid-template-columns: 1fr 100px 100px 60px; gap:0; padding:4px 6px; border:1px solid #e5e7eb; border-top:none; font-size:10px">
          <span>{{ r.order }}. {{ r.name }}</span><span style="text-align:right">{{ r.noteNumber ?? '—' }}</span><span style="text-align:right">{{ fmt(r.value) }}</span><span style="text-align:right; opacity:.6">{{ fmt(r.comparativeValue ?? 0) }}</span>
        </div>
      }
      <div style="display:grid; grid-template-columns: 1fr 100px 100px 60px; gap:0; padding:6px; border:1px solid #1b75bb; background:#f0f4f9; font-weight:800; font-size:10px">
        <span>Total Activos não correntes</span><span></span><span style="text-align:right">{{ fmt(balance.activo.naoCorrente.total.value) }}</span><span style="text-align:right; opacity:.6">{{ fmt(balance.activo.naoCorrente.total.comparativeValue ?? 0) }}</span>
      </div>
      <!-- Activo corrente -->
      <div style="font-weight:700; background:#f8fafc; padding:4px 6px; border:1px solid #e5e7eb; border-top:none">Activos correntes</div>
      @for (r of activoCorrente(); track r.order) {
        <div style="display:grid; grid-template-columns: 1fr 100px 100px 60px; gap:0; padding:4px 6px; border:1px solid #e5e7eb; border-top:none; font-size:10px">
          <span>{{ r.order }}. {{ r.name }}</span><span style="text-align:right">{{ r.noteNumber ?? '—' }}</span><span style="text-align:right">{{ fmt(r.value) }}</span><span style="text-align:right; opacity:.6">{{ fmt(r.comparativeValue ?? 0) }}</span>
        </div>
      }
      <div style="display:grid; grid-template-columns: 1fr 100px 100px 60px; gap:0; padding:6px; border:1px solid #1b75bb; background:#e0f2fe; font-weight:800; font-size:11px">
        <span>TOTAL DO ACTIVO</span><span></span><span style="text-align:right">{{ fmt(balance.activo.totalActivo.value) }}</span><span style="text-align:right; opacity:.6">{{ fmt(balance.activo.totalActivo.comparativeValue ?? 0) }}</span>
      </div>
      <!-- Capital e Passivo -->
      <div style="font-weight:800; background:#fef3c7; padding:6px; border:1px solid #e5e7eb; border-top:none; margin-top:8px">CAPITAL PRÓPRIO E PASSIVO</div>
      <!-- Similar para capital e passivo ... -->
      <div style="font-size:9px; opacity:.5; margin-top:8px; text-align:center">Fonte: PGCA Decreto 82/01 — números de ordem e nomenclatura preservados</div>
    </div>
  `,
})
export class PgcaBalanceSheetComponent {
  @Input({ required: true }) balance!: PgcaBalanceSheet;
  activoNaoCorrente = () => [
    this.balance.activo.naoCorrente.imobilizacoesCorporeas,
    this.balance.activo.naoCorrente.imobilizacoesIncorporeas,
    this.balance.activo.naoCorrente.investimentosSubsidiarias,
    this.balance.activo.naoCorrente.outrosActivosFinanceiros,
    this.balance.activo.naoCorrente.outrosActivosNaoCorrentes,
  ];
  activoCorrente = () => [
    this.balance.activo.corrente.existencias,
    this.balance.activo.corrente.contasAReceber,
    this.balance.activo.corrente.disponibilidades,
    this.balance.activo.corrente.outrosActivosCorrentes,
  ];
  fmt(v: number): string { return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v) + ' ' + this.balance.unit; }
}
