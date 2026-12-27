import { Component, Input } from '@angular/core';
import type { ReportKpi } from '../../engine/models/report-document.model';

@Component({
  selector: 'app-report-kpi-card',
  standalone: true,
  template: `
    <div style="border:1px solid #e5e7eb; border-radius:8px; padding:12px; background:white; text-align:center">
      <div style="font-size:10px; font-weight:700; letter-spacing:0.5px; opacity:.6; text-transform:uppercase">{{ kpi.label }}</div>
      <div style="font-size:18px; font-weight:900; margin:6px 0; color:#1b75bb">{{ kpi.value }} @if (kpi.unit) { <span style="font-size:10px; opacity:.6">{{ kpi.unit }}</span> }</div>
      @if (kpi.variation) { <div style="font-size:10px; color: kpi.variation.startsWith('+') ? 'var(--green)' : 'var(--red)'">{{ kpi.variation }}</div> }
      @if (kpi.description) { <div style="font-size:9px; opacity:.5; margin-top:4px">{{ kpi.description }}</div> }
    </div>
  `,
})
export class ReportKpiCardComponent {
  @Input({ required: true }) kpi!: ReportKpi;
}
