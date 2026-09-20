
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from '../models/subscription.model';
@Component({
  selector: 'app-subscription-table',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="table-wrap"><table><thead><tr><th>Subscription Ref</th><th>Tenant Ref</th><th>Plan</th><th>Cycle</th><th>Amount</th><th>Status</th><th>Payment</th></tr></thead><tbody>
      @for (s of subscriptions; track s.subscriptionRef) {
        <tr class="clickable" [routerLink]="'/platform-admin/subscriptions/' + s.subscriptionRef">
          <td><span class="code">{{s.subscriptionRef}}</span></td><td><span class="hash">{{s.tenantRef}}</span></td><td><span class="badge blue">{{s.planId}} v{{s.planVersion}}</span></td><td>{{s.billingCycle}}</td><td><b>{{s.amount}} Kz</b></td><td><span [class]="s.status==='ACTIVE'?'badge green':s.status==='BLOCKED'?'badge red':'badge amber'">{{s.status}}</span></td><td><span [class]="s.paymentStatus==='PAID'?'badge green':'badge amber'">{{s.paymentStatus}}</span></td>
        </tr>
      }
      @if (subscriptions.length===0) { <tr><td colspan="7" style="text-align:center" class="mini">Nenhuma subscrição</td></tr> }
    </tbody></table></div>
  `,
})
export class SubscriptionTableComponent {
  @Input({required:true}) subscriptions: readonly Subscription[] = [];
}
