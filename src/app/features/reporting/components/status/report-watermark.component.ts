import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-watermark',
  standalone: true,
  template: `
    @if (visible) {
      <div style="position:absolute; inset:0; display:grid; place-items:center; pointer-events:none; opacity:.06; transform: rotate(-30deg); font-size:72px; font-weight:900; letter-spacing:8px; color:#1b75bb">
        {{ text }}
      </div>
    }
  `,
})
export class ReportWatermarkComponent {
  @Input() text: 'DRAFT' | 'CONFIDENCIAL' | 'DEMO' = 'DEMO';
  @Input() visible = true;
}
