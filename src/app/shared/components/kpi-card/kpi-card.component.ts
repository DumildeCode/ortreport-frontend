import { Component, Input } from '@angular/core';

export type KpiVariant = '' | 'g' | 'a' | 'v' | 'r';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  template: `
    <div class="kpi" [class]="variant">
      <div class="icon"><i [class]="'fa-solid ' + icon"></i></div>
      <div class="label">{{ label }}</div>
      <div class="value">{{ value }}</div>
      @if (delta) {
        <div class="delta" [class]="deltaUp ? 'up' : 'down'">
          <i [class]="deltaUp ? 'fa-solid fa-arrow-trend-up' : 'fa-solid fa-arrow-trend-down'"></i>
          {{ delta }}
        </div>
      }
    </div>
  `,
})
export class KpiCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string;
  @Input() icon = 'fa-coins';
  @Input() variant: KpiVariant = '';
  @Input() delta?: string;
  @Input() deltaUp = true;
}
