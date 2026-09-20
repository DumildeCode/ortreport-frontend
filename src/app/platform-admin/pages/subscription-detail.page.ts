
import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Subscription } from '../models/subscription.model';
import { EntitlementMatrixComponent } from '../components/entitlement-matrix.component';
import { Entitlement, buildEntitlements } from '../models/entitlement.model';
import { PLATFORM_MODULES } from '../models/module.model';
@Component({
  selector: 'app-sub-detail',
  standalone: true,
  imports: [PageHeaderComponent, EntitlementMatrixComponent],
  template: `
    <app-page-header title="Subscription Detail" moduleLabel="Platform Admin" description="Entitlements — Reporting CORE always included" />
    @if (loading()) { <div class="card"><div class="skeleton sk-line"></div></div> }
    @else if (!sub()) { <div class="card" style="text-align:center; padding:40px"><p class="mini">Resource not found.</p></div> }
    @else {
      <div class="card">
        <div class="detail-grid">
          <div class="detail-item"><div class="mini">Subscription Ref</div><b>{{sub()!.subscriptionRef}}</b></div>
          <div class="detail-item"><div class="mini">Tenant Ref</div><b>{{sub()!.tenantRef}}</b></div>
          <div class="detail-item"><div class="mini">Plan</div><span class="badge blue">{{sub()!.planId}} v{{sub()!.planVersion}}</span></div>
          <div class="detail-item"><div class="mini">Cycle</div><b>{{sub()!.billingCycle}}</b></div>
          <div class="detail-item"><div class="mini">Amount</div><b>{{fmt(sub()!.amount)}}</b></div>
          <div class="detail-item"><div class="mini">Status</div><span [class]="sub()!.status==='ACTIVE'?'badge green':'badge red'">{{sub()!.status}}</span></div>
          <div class="detail-item"><div class="mini">Start</div><b>{{sub()!.startDate}}</b></div>
          <div class="detail-item"><div class="mini">Expiration</div><b>{{sub()!.expirationDate}}</b></div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-shield-halved"></i> EntitlementMatrix (reutilizável)</h3></div>
        <app-entitlement-matrix [entitlements]="entitlements()" />
        <p class="mini" style="margin-top:10px">Reporting sempre CORE — nunca bloqueável. Entitlements derivados de <code class="code">buildEntitlements()</code>.</p>
      </div>
    }
  `,
})
export class SubscriptionDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(PlatformApiService);
  sub = signal<Subscription | undefined>(undefined);
  loading = signal(true);
  entitlements = computed<readonly Entitlement[]>(() => {
    const s = this.sub();
    if (!s) return [];
    // No N+1: módulos e features já agregados no subscription, mas demonstramos buildEntitlements reutilizável
    return buildEntitlements(PLATFORM_MODULES, s.moduleIds, []);
  });
  ngOnInit(): void {
    const ref = this.route.snapshot.paramMap.get('ref') ?? '';
    this.api.getSubscription(ref).subscribe({ next: (v)=>{ this.sub.set(v); this.loading.set(false); }, error:()=>this.loading.set(false)});
  }
  fmt(v:number){ return new Intl.NumberFormat('pt-PT').format(v)+' Kz'; }
}
