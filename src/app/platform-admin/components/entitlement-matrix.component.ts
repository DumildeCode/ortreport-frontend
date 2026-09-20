
import { Component, Input } from '@angular/core';
import { Entitlement } from '../models/entitlement.model';
@Component({
  selector: 'app-entitlement-matrix',
  standalone: true,
  template: `
    <div class="pill-row">
      @for (ent of entitlements; track ent.moduleId) {
        <span [class]="ent.core ? 'badge green' : ent.enabled ? 'badge blue' : 'badge gray'">
          {{ent.moduleId}} {{ent.core ? 'CORE ALWAYS' : ent.enabled ? 'ENABLED' : 'DISABLED'}}
        </span>
      }
    </div>
  `,
})
export class EntitlementMatrixComponent {
  @Input({required:true}) entitlements: readonly Entitlement[] = [];
}
