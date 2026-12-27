import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-report-error-state',
  standalone: true,
  template: `
    <div style="border:1px solid #fecaca; background:#fef2f2; border-radius:8px; padding:16px; display:flex; gap:12px; align-items:center">
      <div style="width:32px; height:32px; background:#fee2e2; border-radius:50%; display:grid; place-items:center; color:#dc2626"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <div style="flex:1">
        <div style="font-size:11px; font-weight:800">{{ title }}</div>
        <div style="font-size:10px; opacity:.7">{{ message }}</div>
      </div>
      <button class="btn sm" type="button" (click)="retry.emit()">Tentar novamente</button>
    </div>
  `,
})
export class ReportErrorStateComponent {
  @Input() title = 'Não foi possível gerar o relatório.';
  @Input({ required: true }) message!: string;
  @Output() retry = new EventEmitter<void>();
}
