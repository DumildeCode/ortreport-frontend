import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-appendix',
  standalone: true,
  template: `
    <div style="padding:16px 20px; border-top:2px solid #1b75bb; margin-top:12px">
      <div style="font-size:10px; letter-spacing:2px; opacity:.5">ANEXO {{ letter }}</div>
      <h3 style="font-size:14px; font-weight:900; margin:4px 0">{{ title }}</h3>
      @if (subtitle) { <p style="font-size:10px; opacity:.6; font-style:italic">{{ subtitle }}</p> }
      <div style="margin-top:10px; font-size:11px; line-height:1.6"><ng-content /></div>
      @if (source) { <div style="font-size:9px; opacity:.5; margin-top:8px; border-top:1px solid #e5e7eb; padding-top:6px">Fonte: {{ source }}</div> }
    </div>
  `,
})
export class ReportAppendixComponent {
  @Input({ required: true }) letter!: string;
  @Input({ required: true }) title!: string;
  @Input() subtitle?: string;
  @Input() source?: string;
}
