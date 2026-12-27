import { Component, Input } from '@angular/core';
import type { ReleaseBalanceCheck } from '../../models/release.model';

@Component({
  selector: 'app-balance-card',
  standalone: true,
  template: `
    <div class="card" style="padding:16px">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px">
        <h3 style="font-size:13px; font-weight:700; display:flex; gap:8px; align-items:center">
          <i class="fa-solid fa-scale-balanced" style="color:var(--blue)"></i> Equilíbrio
        </h3>
        <span class="badge" [class]="data?.balanced ? 'green' : 'red'">
          <i class="fa-solid" [class.fa-check]="data?.balanced" [class.fa-triangle-exclamation]="!data?.balanced"></i>
          {{ data?.balanced ? "EQUILIBRADO" : 'NÃO EQUILIBRADO' }}
        </span>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap:12px; text-align:center">
        <div>
          <div class="mini">Total Débito</div>
          <div style="font-size:15px; font-weight:800; color:var(--blue); margin-top:4px">{{ format(data?.totalDebit ?? 0) }}</div>
        </div>
        <div>
          <div class="mini">Total Crédito</div>
          <div style="font-size:15px; font-weight:800; color:var(--blue); margin-top:4px">{{ format(data?.totalCredit ?? 0) }}</div>
        </div>
        <div>
          <div class="mini">Diferença</div>
          <div style="font-size:15px; font-weight:800; margin-top:4px" [style.color]="data?.balanced ? 'var(--green)' : 'var(--red)'">{{ format(data?.difference ?? 0) }}</div>
        </div>
      </div>
      <div class="mini" style="margin-top:10px; display:flex; justify-content:space-between">
        <span>Linhas: {{ data?.lineCount ?? lineCount }}</span>
        <span>Regra: Σ Débito = Σ Crédito · mín. 2 linhas</span>
      </div>
      @if (hint) {
        <p class="mini" style="margin-top:8px; color:var(--muted)">{{ hint }}</p>
      }
    </div>
  `,
})
export class BalanceCardComponent {
  @Input() data: ReleaseBalanceCheck | null = null;
  @Input() lineCount: number = 0;
  @Input() hint: string | null = null;

  format(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' Kz';
  }
}
