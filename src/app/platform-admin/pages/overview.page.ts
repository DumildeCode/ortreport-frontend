
import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Subscription } from '../models/subscription.model';
import { Payment } from '../models/payment.model';
@Component({
  selector: 'app-platform-overview',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Overview" moduleLabel="Platform Admin" description="SaaS Control Plane — visão agregada sem dados de clientes" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line" style="width:60%"></div><div class="skeleton sk-line" style="width:40%"></div></div>
    } @else if (error()) {
      <div class="card" style="text-align:center; padding:40px"><i class="fa-solid fa-triangle-exclamation" style="color:var(--red); font-size:24px"></i><p class="mini" style="margin-top:8px">Unexpected error. Tente novamente.</p><button class="btn primary" style="margin-top:12px" (click)="load()">Tentar novamente</button></div>
    } @else {
      <div class="kpis">
        <div class="kpi"><div class="icon"><i class="fa-solid fa-file-contract"></i></div><div class="label">Active Subscriptions</div><div class="value">{{active}}</div><div class="delta up">+3 este mês</div></div>
        <div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Pending Payments</div><div class="value">{{pending}}</div><div class="delta neutral">under review</div></div>
        <div class="kpi r"><div class="icon"><i class="fa-solid fa-ban"></i></div><div class="label">Blocked</div><div class="value">{{blocked}}</div></div>
        <div class="kpi g"><div class="icon"><i class="fa-solid fa-coins"></i></div><div class="label">Revenue (aggregated)</div><div class="value">{{revenue}}</div></div>
      </div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><h3><i class="fa-solid fa-chart-pie"></i> Plan Distribution</h3></div>
          <div class="pill-row"><span class="badge gray">FREE 18%</span><span class="badge blue">BASE 42%</span><span class="badge violet">PRO 28%</span><span class="badge green">MAX 12%</span></div>
          <div class="progress" style="margin-top:14px"><div style="width:42%"></div></div><div class="progress g" style="margin-top:8px"><div style="width:28%"></div></div>
        </div>
        <div class="card"><div class="card-head"><h3><i class="fa-solid fa-heart-pulse"></i> Platform Health</h3></div><div class="alert-item"><div class="ai-icon green"><i class="fa-solid fa-circle-check"></i></div><div><h4>All systems operational</h4><p class="mini">API latency 42ms · 99.9% uptime</p></div></div></div>
      </div>
    }
  `,
})
export class OverviewPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  loading = signal(true);
  error = signal(false);
  active = 0; pending = 0; blocked = 0; revenue = '—';
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set(false);
    this.api.getSubscriptions().subscribe({
      next: (res) => {
        this.active = res.content.filter((s: Subscription) => s.status === 'ACTIVE').length;
        this.blocked = res.content.filter((s: Subscription) => s.status === 'BLOCKED').length;
        const sum = res.content.reduce((a: number, s: Subscription) => a + s.amount, 0);
        this.revenue = new Intl.NumberFormat('pt-PT').format(sum) + ' Kz';
        this.api.getPayments().subscribe({
          next: (pr) => {
            this.pending = pr.content.filter((pay: Payment) => pay.status === 'PENDING' || pay.status === 'UNDER_REVIEW').length;
            this.loading.set(false);
          },
          error: () => { this.error.set(true); this.loading.set(false); }
        });
      },
      error: () => { this.error.set(true); this.loading.set(false); }
    });
  }
}
