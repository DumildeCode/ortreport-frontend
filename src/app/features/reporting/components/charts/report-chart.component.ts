import { Component, Input } from '@angular/core';
import type { ReportChart } from '../../engine/models/report-document.model';

@Component({
  selector: 'app-report-chart',
  standalone: true,
  template: `
    <div style="border:1px solid #e5e7eb; border-radius:6px; padding:12px; background:white">
      <h4 style="font-size:11px; font-weight:800; margin-bottom:8px">{{ chart.title }}</h4>
      <div style="display:flex; gap:4px; align-items:end; height:80px; padding:8px; background:#f8fafc; border-radius:4px">
        @for (d of chart.data; track d.label) {
          <div style="flex:1; background:#1b75bb; border-radius:2px 2px 0 0" [style.height.%]="heightPercent(d.value)" [title]="d.label + ': ' + d.value"></div>
        }
      </div>
      <div style="display:flex; gap:4px; margin-top:4px; font-size:8px; opacity:.6">
        @for (d of chart.data; track d.label) { <span style="flex:1; text-align:center">{{ d.label }}</span> }
      </div>
      <p style="font-size:9px; opacity:.5; margin-top:6px">Valores do período seleccionado</p>
    </div>
  `,
})
export class ReportChartComponent {
  @Input({ required: true }) chart!: ReportChart;
  heightPercent(value: number): number {
    const max = Math.max(...this.chart.data.map((d: { readonly value: number }) => d.value), 1);
    return Math.max(8, (value / max) * 100);
  }
}
