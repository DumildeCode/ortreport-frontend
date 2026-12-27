/**
 * TASK 93 — Mock Mode Indicator discreto (só em desenvolvimento)
 * Não deve aparecer em produção final — controlado por ACCOUNTING_DATA_MODE.
 */

import { Component } from '@angular/core';
import { ACCOUNTING_DATA_MODE } from '../../providers/accounting-data-mode';

@Component({
  selector: 'app-mock-mode-indicator',
  standalone: true,
  template: `
    @if (isMock) {
      <div style="position:fixed; bottom:70px; right:12px; z-index:800; background:var(--amber-soft); color:var(--amber-ink); border:1px solid var(--amber); border-radius:99px; padding:4px 10px; font-size:10px; font-weight:700; letter-spacing:0.5px; display:flex; gap:6px; align-items:center; opacity:0.9">
        <i class="fa-solid fa-flask"></i> MOCK MODE — DEMO DATA
      </div>
    }
  `,
})
export class MockModeIndicatorComponent {
  readonly isMock = ACCOUNTING_DATA_MODE === 'MOCK';
}
