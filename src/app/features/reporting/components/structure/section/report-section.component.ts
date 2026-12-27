import { Component, Input } from '@angular/core';
import type { ReportSection } from '../../../engine/models/report-document.model';

@Component({
  selector: 'app-report-section',
  standalone: true,
  template: `
    <div style="padding:16px 20px; break-inside: avoid">
      <div style="font-size:10px; font-weight:800; color:#1b75bb; letter-spacing:1px">{{ section.order.toString().padStart(2, '0') }}</div>
      <h3 style="font-size:14px; font-weight:900; margin:2px 0 4px">{{ section.title.toUpperCase() }}</h3>
      @if (section.subtitle) { <p style="font-size:10px; opacity:.6; margin-bottom:10px; font-style:italic">{{ section.subtitle }}</p> }
      <div style="height:2px; background:#1b75bb; margin-bottom:10px; width:40px"></div>
      <ng-content />
    </div>
  `,
})
export class ReportSectionComponent {
  @Input({ required: true }) section!: ReportSection;
}
