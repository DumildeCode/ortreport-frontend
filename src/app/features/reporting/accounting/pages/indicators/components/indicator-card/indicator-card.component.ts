import { Component, Input } from '@angular/core';

import type { AccountingIndicator } from '../../../../models/reporting-accounting.model';

@Component({
  selector: 'app-indicator-card',
  standalone: true,
  template: `
    <div class="kpi" style="display:flex; flex-direction:column; gap:8px">
      <div style="display:flex; align-items:center; gap:10px">
        <div class="icon" [style.background]="bg" [style.color]="color"><i [class]="icon"></i></div>
        <div style="flex:1">
          <div class="label" style="margin:0; font-size:13px; font-weight:800">{{ indicator.name }}</div>
          <div class="mini" style="opacity:.65">{{ indicator.description }}</div>
        </div>
      </div>
      <div style="display:flex; align-items:baseline; gap:6px; flex-wrap:wrap">
        <span style="font-size:22px; font-weight:900; letter-spacing:-.02em">{{ displayValue }}</span>
        @if (indicator.unit) {
          <span class="badge gray" style="font-size:11px">{{ indicator.unit }}</span>
        }
      </div>
    </div>
  `,
})
export class IndicatorCardComponent {
  @Input({ required: true }) indicator!: AccountingIndicator;

  get displayValue(): string {
    const v: number | string = this.indicator.value;
    if (typeof v === 'number') {
      // Se for ratio / x, formata com 2 casas; se já vier formatado em string, mantém
      return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
    }
    return v;
  }

  get icon(): string {
    const name: string = this.indicator.name.toLowerCase();
    if (name.includes('margem')) return 'fa-solid fa-percent';
    if (name.includes('liquidez')) return 'fa-solid fa-droplet';
    if (name.includes('autonomia')) return 'fa-solid fa-scale-balanced';
    if (name.includes('endivid')) return 'fa-solid fa-building-columns';
    if (name.includes('rentab')) return 'fa-solid fa-arrow-trend-up';
    return 'fa-solid fa-chart-column';
  }

  get bg(): string {
    const name: string = this.indicator.name.toLowerCase();
    if (name.includes('margem')) return 'var(--green-soft, #e6f4ea)';
    if (name.includes('liquidez')) return 'var(--blue-soft, #e8f0fe)';
    if (name.includes('autonomia')) return 'var(--violet-soft, #f3e8ff)';
    return 'var(--surface-soft, #f8fafc)';
  }

  get color(): string {
    const name: string = this.indicator.name.toLowerCase();
    if (name.includes('margem')) return 'var(--green-ink, #0a7a42)';
    if (name.includes('liquidez')) return 'var(--blue, #1a73e8)';
    if (name.includes('autonomia')) return 'var(--violet-ink, #6b21a8)';
    return 'var(--text, #111)';
  }
}
