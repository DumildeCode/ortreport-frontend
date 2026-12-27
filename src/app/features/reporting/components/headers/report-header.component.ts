import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-header',
  standalone: true,
  template: `
    <div style="display:flex; gap:8px; align-items:center; padding:8px 14px; border-bottom:1px solid #e5e7eb; background:#f8fafc; font-size:10px">
      @if (logo) { <img [src]="logo" alt="logo" style="height:16px" /> }
      <span style="font-weight:700">{{ reportTitle }}</span>
      <span style="opacity:.6">— {{ periodLabel }}</span>
      <span style="flex:1"></span>
      <span style="opacity:.5">{{ company }}</span>
    </div>
  `,
})
export class ReportHeaderComponent {
  @Input() logo?: string;
  @Input({ required: true }) reportTitle!: string;
  @Input({ required: true }) periodLabel!: string;
  @Input({ required: true }) company!: string;
}
