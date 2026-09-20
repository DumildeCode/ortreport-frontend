
import { Component, Input } from '@angular/core';
import { Feature } from '../models/feature.model';
import { Plan } from '../models/plan.model';
@Component({
  selector: 'app-feature-matrix',
  standalone: true,
  template: `
    <div class="table-wrap"><table><thead><tr><th>Feature</th><th>FREE</th><th>BASE</th><th>PRO</th><th>MAX</th></tr></thead><tbody>
      @for (f of features; track f.id) {
        <tr>
          <td><b>{{f.moduleId}}</b> — {{f.name}} <span class="mini">{{f.id}}</span></td>
          @for (pid of ['FREE','BASE','PRO','MAX']; track pid) {
            <td><span [class]="has(f.id,pid)?'badge green':'badge gray'">{{has(f.id,pid)?'✓':'—'}}</span></td>
          }
        </tr>
      }
    </tbody></table></div>
  `,
})
export class FeatureMatrixComponent {
  @Input({required:true}) features: readonly Feature[] = [];
  @Input({required:true}) plans: readonly Plan[] = [];
  has(featureId: string, planId: string): boolean {
    const plan = this.plans.find((pl) => pl.id === planId);
    return plan ? plan.featureIds.includes(featureId) : false;
  }
}
