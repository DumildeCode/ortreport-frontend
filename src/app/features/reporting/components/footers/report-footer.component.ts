import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-footer',
  standalone: true,
  template: `
    <div style="display:flex; gap:8px; align-items:center; justify-content:space-between; padding:8px 14px; border-top:1px solid #e5e7eb; background:#fafbfc; font-size:9px; color:#6b7280">
      <span>{{ company }} · {{ reportTitle }}</span>
      <span>Página {{ pageNumber }} de {{ totalPages }}</span>
    </div>
  `,
})
export class ReportFooterComponent {
  @Input({ required: true }) company!: string;
  @Input({ required: true }) reportTitle!: string;
  @Input({ required: true }) pageNumber!: number;
  @Input({ required: true }) totalPages!: number;
}
