
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Plan } from '../models/plan.model';
@Component({
  selector: 'app-plan-table',
  standalone: true,
  template: `
    <div class="table-wrap"><table><thead><tr><th>Plan</th><th>Version</th><th>Status</th><th>Modules</th><th>Action</th></tr></thead><tbody>
      @for (plan of plans; track plan.id) {
        <tr>
          <td><b>{{plan.id}}</b></td><td><span class="code">v{{plan.version}}</span></td>
          <td><span [class]="plan.status==='ACTIVE'?'badge green':'badge amber'">{{plan.status}}</span></td>
          <td><span class="mini">{{plan.moduleIds.join(', ') || '—'}}</span></td>
          <td><button class="btn sm" (click)="select.emit(plan.id)">Ver</button></td>
        </tr>
      }
      @if (plans.length===0) { <tr><td colspan="5" style="text-align:center; padding:24px" class="mini">Nenhum plano</td></tr> }
    </tbody></table></div>
  `,
})
export class PlanTableComponent {
  @Input({required:true}) plans: readonly Plan[] = [];
  @Output() select = new EventEmitter<string>();
}
