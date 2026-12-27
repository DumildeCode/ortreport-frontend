import { Component, Input } from '@angular/core';

import type { AccountingIndicator } from '../../../../models/reporting-accounting.model';
import { IndicatorCardComponent } from '../indicator-card/indicator-card.component';

@Component({
  selector: 'app-indicators-grid',
  standalone: true,
  imports: [IndicatorCardComponent],
  template: `
    @if (indicators.length === 0) {
      <div class="empty" style="text-align:center; padding:24px; opacity:.7">
        <i class="fa-solid fa-chart-column" style="font-size:20px"></i>
        <p class="mini">Sem indicadores para o período seleccionado.</p>
      </div>
    } @else {
      <div class="kpis" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
        @for (indicator of indicators; track indicator.name) {
          <app-indicator-card [indicator]="indicator" />
        }
      </div>
    }
  `,
})
export class IndicatorsGridComponent {
  @Input({ required: true }) indicators: readonly AccountingIndicator[] = [];
}
