import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-page-number',
  standalone: true,
  template: `<span style="font-size:9px; color:#6b7280">Página {{ current }} de {{ total }}</span>`,
})
export class ReportPageNumberComponent {
  @Input({ required: true }) current!: number;
  @Input({ required: true }) total!: number;
}
