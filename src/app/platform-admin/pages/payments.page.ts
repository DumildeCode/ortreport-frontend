
import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Payment } from '../models/payment.model';
@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header title="Payments" moduleLabel="Platform Admin" description="paymentRef · subscriptionRef · amount · method · status · reviewStatus" />
    @if (loading()) { <div class="card"><div class="skeleton sk-line"></div></div> }
    @else {
      <div class="card" style="padding:0; overflow:hidden">
        <div class="table-wrap" style="border:none"><table><thead><tr><th>paymentRef</th><th>subscriptionRef</th><th>Amount</th><th>Method</th><th>Status</th><th>CreatedAt</th><th>Review</th></tr></thead><tbody>
          @for (p of payments(); track p.paymentRef) {
            <tr class="clickable" [routerLink]="'/platform-admin/payments/' + p.paymentRef">
              <td><span class="code">{{p.paymentRef}}</span></td>
              <td><span class="hash">{{p.subscriptionRef}}</span></td>
              <td><b>{{fmt(p.amount)}}</b></td>
              <td><span class="badge blue">{{p.method}}</span></td>
              <td><span [class]="p.status==='APPROVED'?'badge green':p.status==='PENDING'?'badge amber':'badge blue'">{{p.status}}</span></td>
              <td class="mini">{{p.createdAt}}</td>
              <td><span [class]="p.reviewStatus==='APPROVED'?'badge green':p.reviewStatus==='REJECTED'?'badge red':'badge amber'">{{p.reviewStatus}}</span></td>
            </tr>
          }
        </tbody></table></div>
      </div>
    }
  `,
})
export class PaymentsPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  payments = signal<readonly Payment[]>([]);
  loading = signal(true);
  ngOnInit(): void { this.api.getPayments().subscribe({ next: (res)=>{ this.payments.set(res.content); this.loading.set(false); }, error:()=>this.loading.set(false)}); }
  fmt(v:number){ return new Intl.NumberFormat('pt-PT').format(v)+' Kz'; }
}
