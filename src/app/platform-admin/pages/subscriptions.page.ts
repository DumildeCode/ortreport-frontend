import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Subscription } from '../models/subscription.model';
import { SubscriptionTableComponent } from '../components/subscription-table.component';

@Component({
  selector: 'app-subs',
  standalone: true,
  imports: [PageHeaderComponent, SubscriptionTableComponent],
  template: `
    <app-page-header title="Subscriptions" moduleLabel="Platform Admin" description="Sem dados de empresa — apenas tenantRef, plan, cycle, amount, status" />
    <div class="filter-bar">
      <div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Pesquisar subscriptionRef / tenantRef..." [value]="q()" (input)="onQ($event)" /></div>
      <button class="btn" type="button" (click)="filter = 'ALL'; apply()">Todos</button>
      <button class="btn" type="button" (click)="filter = 'ACTIVE'; apply()">ACTIVE</button>
      <button class="btn" type="button" (click)="filter = 'BLOCKED'; apply()">BLOCKED</button>
    </div>
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div></div>
    } @else if (filtered().length === 0) {
      <div class="card" style="text-align:center; padding:40px"><p class="mini">Nenhuma subscrição.</p><button class="btn primary" (click)="load()">Recarregar</button></div>
    } @else {
      <div class="card" style="padding:16px">
        <div class="card-head"><h3><i class="fa-solid fa-table"></i> SubscriptionTable (reutilizável)</h3><span class="hint">Sem N+1 — API agregada</span></div>
        <app-subscription-table [subscriptions]="filtered()" />
      </div>
    }
  `,
})
export class SubscriptionsPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  all = signal<readonly Subscription[]>([]);
  filtered = signal<readonly Subscription[]>([]);
  q = signal('');
  filter = 'ALL';
  loading = signal(true);
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.loading.set(true);
    this.api.getSubscriptions().subscribe({
      next: (res) => {
        this.all.set(res.content);
        this.apply();
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
  onQ(e: Event): void {
    this.q.set((e.target as HTMLInputElement).value);
    this.apply();
  }
  apply(): void {
    let list = this.all();
    const qq = this.q().toLowerCase();
    if (qq) list = list.filter((s) => s.subscriptionRef.toLowerCase().includes(qq) || s.tenantRef.toLowerCase().includes(qq));
    if (this.filter !== 'ALL') list = list.filter((s) => s.status === this.filter);
    this.filtered.set(list);
  }
}
