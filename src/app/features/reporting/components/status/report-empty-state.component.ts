import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-empty-state',
  standalone: true,
  template: `
    <div style="text-align:center; padding:32px 16px; border:1px dashed #d1d5db; border-radius:8px; background:#f9fafb">
      <i class="fa-regular fa-folder-open" style="font-size:24px; opacity:.4"></i>
      <p style="font-size:11px; font-weight:700; margin-top:8px">{{ title }}</p>
      <p style="font-size:10px; opacity:.6">{{ description }}</p>
    </div>
  `,
})
export class ReportEmptyStateComponent {
  @Input() title = 'Não existem dados para o período seleccionado.';
  @Input() description = 'Tente outro período ou exercício.';
}
