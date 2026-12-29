import { Component, Input } from '@angular/core';
import type { BlanceteEquilibrium } from '../../models/blancete.model';

@Component({
  selector: 'app-equilibrium-card',
  standalone: true,
  template: `
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-scale-balanced"></i> Equilíbrio do Balancete</h3>
        @if (data) {
          <span class="badge" [class]="data.balanced ? 'green' : 'red'">
            <i class="fa-solid" [class.fa-check]="data.balanced" [class.fa-triangle-exclamation]="!data.balanced"></i>
            {{ data.balanced ? "Equilibrado" : "Diferença" }}
          </span>
        }
      </div>
      @if (data) {
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; text-align:center">
          <div><div class="mini">Total Acumulado Débito</div><div style="font-weight:800; color:var(--blue); margin-top:4px">{{ fmt(data.totalAccumulatedDebit) }}</div></div>
          <div><div class="mini">Total Acumulado Crédito</div><div style="font-weight:800; color:var(--blue); margin-top:4px">{{ fmt(data.totalAccumulatedCredit) }}</div></div>
          <div><div class="mini">Diferença</div><div style="font-weight:800; margin-top:4px" [style.color]="data.balanced ? 'var(--green)' : 'var(--red)'">{{ fmt(data.difference) }}</div></div>
        </div>
        <div class="mini" style="margin-top:10px; display:flex; justify-content:space-between">
          <span>Linhas: {{ data.lineCount }}</span>
          <span>Totais apurados automaticamente</span>
        </div>
      } @else {
        <p class="mini" style="text-align:center; padding:12px">Seleccione um balancete para ver o equilíbrio.</p>
      }
    </div>
  `,
})
export class EquilibriumCardComponent {
  @Input() data: BlanceteEquilibrium | null = null;

  fmt(v: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) + ' Kz';
  }
}
