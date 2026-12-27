import { Component, Input } from '@angular/core';
import type { ReportSection } from '../../../engine/models/report-document.model';

@Component({
  selector: 'app-report-toc',
  standalone: true,
  template: `
    <div style="padding:16px 20px">
      <h3 style="font-size:12px; font-weight:800; margin-bottom:10px; color:#1b75bb; letter-spacing:1px">Índice</h3>
      @for (s of sections; track s.id) {
        <div style="display:flex; gap:8px; font-size:11px; padding:4px 0; border-bottom:1px dotted #e5e7eb">
          <span style="font-weight:600">{{ s.order }}. {{ s.title }}</span>
          <span style="flex:1; border-bottom:1px dotted #d1d5db; margin-bottom:3px"></span>
          <span style="font-size:10px; opacity:.6">{{ pageFor(s.id) }}</span>
        </div>
        @if (s.subtitle) { <div style="font-size:10px; opacity:.6; margin-left:12px; margin-bottom:4px">{{ s.subtitle }}</div> }
      }
    </div>
  `,
})
export class ReportTocComponent {
  @Input({ required: true }) sections: readonly ReportSection[] = [];
  @Input() pageFor: (sectionId: string) => number = () => 0;
}
