import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-report-loading-state',
  standalone: true,
  template: `
    <div style="text-align:center; padding:32px">
      <div style="width:36px; height:36px; border:3px solid #e5e7eb; border-top-color:#1b75bb; border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 10px"></div>
      <div style="font-size:11px; font-weight:700">{{ label }}</div>
      @if (progress !== null) {
        <div style="height:4px; background:#e5e7eb; border-radius:99px; margin-top:8px; overflow:hidden"><div style="height:100%; background:#1b75bb; transition:width 0.3s" [style.width.%]="progress"></div></div>
        <div style="font-size:10px; opacity:.6; margin-top:4px">{{ progress }}%</div>
      }
      <style>@keyframes spin { to { transform: rotate(360deg) } }</style>
    </div>
  `,
})
export class ReportLoadingStateComponent {
  @Input() label = 'A gerar...';
  @Input() progress: number | null = null;
}
