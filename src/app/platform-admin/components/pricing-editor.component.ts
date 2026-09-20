
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { PlanPrice } from '../models/plan.model';
@Component({
  selector: 'app-pricing-editor',
  standalone: true,
  template: `
    <div class="table-wrap"><table><thead><tr><th>Cycle</th><th>Base</th><th>Commercial</th><th></th></tr></thead><tbody>
      @for (pr of prices; track pr.cycle) {
        <tr><td><span class="badge gray">{{pr.cycle}}</span></td><td>{{pr.calculatedBasePrice}} Kz</td><td><b style="color:var(--blue)">{{pr.commercialPrice}} Kz</b></td><td><button class="btn sm" (click)="edit.emit(pr)">Editar</button></td></tr>
      }
    </tbody></table></div>
  `,
})
export class PricingEditorComponent {
  @Input({required:true}) prices: readonly PlanPrice[] = [];
  @Output() edit = new EventEmitter<PlanPrice>();
}
