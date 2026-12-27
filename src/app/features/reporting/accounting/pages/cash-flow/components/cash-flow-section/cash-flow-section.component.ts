import { Component, Input } from '@angular/core';

import type { CashFlowSection } from '../../../../models/reporting-accounting.model';

@Component({
  selector: 'app-cash-flow-section',
  standalone: true,
  template: `
    <div class="card" style="padding:12px">
      <div class="card-head" style="display:flex; justify-content:space-between; align-items:center">
        <h4 style="margin:0; font-size:13px; font-weight:800; letter-spacing:.03em; text-transform:uppercase">{{ section.name }}</h4>
        <span class="badge" [class]="section.total >= 0 ? 'green' : 'red'" style="font-size:11px">{{ section.total >= 0 ? 'Entrada líquida' : 'Saída líquida' }}</span>
      </div>
      <div class="table-wrap" style="margin-top:8px">
        <table>
          <thead>
            <tr>
              <th>Rubrica</th>
              <th style="text-align:right">Valor</th>
            </tr>
          </thead>
          <tbody>
            @for (line of section.lines; track line.name) {
              <tr>
                <td>{{ line.name }}</td>
                <td style="text-align:right" [style.color]="line.value < 0 ? 'var(--red)' : 'var(--green-ink, #0a7a42)'">{{ fmt(line.value) }}</td>
              </tr>
            }
          </tbody>
          <tfoot>
            <tr style="font-weight:800; background:var(--surface-soft, #f8fafc)">
              <td>Total {{ section.name }}</td>
              <td style="text-align:right">{{ fmt(section.total) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `,
})
export class CashFlowSectionComponent {
  @Input({ required: true }) section!: CashFlowSection;
  @Input() currency: string = 'Kz';

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }
}
