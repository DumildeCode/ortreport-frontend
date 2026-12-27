import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-cash-flow-gap-alert',
  standalone: true,
  template: `
    @if (gap) {
      <div class="alert-item" style="border-color:var(--amber, #f59e0b); background:var(--amber-soft, #fef3c7); display:flex; gap:12px; align-items:flex-start; padding:12px; border:1px solid; border-radius:8px">
        <div class="ai-icon" style="background:var(--amber, #f59e0b); color:white; width:32px; height:32px; display:flex; align-items:center; justify-content:center; border-radius:50%; flex-shrink:0">
          <i class="fa-solid fa-triangle-exclamation"></i>
        </div>
        <div>
          <h4 style="margin:0 0 4px; font-size:13px; font-weight:800">Dados insuficientes — DFC incompleta</h4>
          <p class="mini" style="margin:0; opacity:.85">{{ gap }}</p>
          <p class="mini" style="margin:6px 0 0; opacity:.7">Verifique se o período tem movimentos de tesouraria classificados. O cálculo depende de lançamentos conciliados.</p>
        </div>
      </div>
    }
  `,
})
export class CashFlowGapAlertComponent {
  @Input() gap: string | null | undefined = null;
}
