import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-note',
  standalone: true,
  template: `
    <div style="border-left:3px solid #1b75bb; padding:10px 12px; background:#f0f4f9; border-radius:0 6px 6px 0; margin:8px 0">
      <div style="font-size:11px; font-weight:800">Nota {{ number }} — {{ title }}</div>
      <p style="font-size:10px; line-height:1.5; margin-top:4px">{{ content }}</p>
      @if (reference) { <div style="font-size:9px; opacity:.6; margin-top:4px">Ref: {{ reference }}</div> }
    </div>
  `,
})
export class ReportNoteComponent {
  @Input({ required: true }) number!: number;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) content!: string;
  @Input() reference?: string;
}
