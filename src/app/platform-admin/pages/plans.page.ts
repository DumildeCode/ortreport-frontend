import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Plan } from '../models/plan.model';
import { PlanTableComponent } from '../components/plan-table.component';

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [PageHeaderComponent, PlanTableComponent],
  template: `
    <app-page-header title="Plans" moduleLabel="Platform Admin" description="FREE · BASE (2 modules) · PRO (4 modules) · MAX (ALL) · ENTERPRISE · Reporting always included" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div><div class="skeleton sk-line" style="width:80%"></div></div>
    } @else if (error()) {
      <div class="card" style="text-align:center; padding:40px"><p class="mini">Unexpected error.</p><button class="btn primary" (click)="load()">Retry</button></div>
    } @else if (plans().length === 0) {
      <div class="card" style="text-align:center; padding:40px"><i class="fa-regular fa-folder-open" style="font-size:28px; opacity:.4"></i><p class="mini" style="margin-top:8px">Nenhum plano configurado.</p></div>
    } @else {
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-table"></i> PlanTable (reutilizável)</h3><span class="hint">Componente pequeno, responsabilidade única</span></div>
        <app-plan-table [plans]="plans()" />
      </div>
      <div class="grid-2">
        @for (plan of plans(); track plan.id) {
          <div class="card" style="animation:fadeUp .3s var(--ease)">
            <div class="card-head"><h3><i class="fa-solid fa-layer-group"></i> {{ plan.id }} <span class="badge gray">v{{ plan.version }}</span></h3><span [class]="plan.status === 'ACTIVE' ? 'badge green' : 'badge amber'">{{ plan.status }}</span></div>
            <div class="pill-row" style="margin-bottom:12px">
              @for (mid of plan.moduleIds; track mid) {
                <span class="badge blue">{{ mid }}</span>
              }
              @if (plan.moduleIds.length === 0 && plan.id === 'ENTERPRISE') {
                <span class="badge violet">Custom modules</span>
              }
              @if (plan.id === 'FREE') {
                <span class="badge gray">1 module</span>
              }
              @if (plan.id === 'BASE') {
                <span class="badge blue">2 / 2 modules</span>
              }
              @if (plan.id === 'PRO') {
                <span class="badge violet">4 / 4 modules</span>
              }
              @if (plan.id === 'MAX') {
                <span class="badge green">ALL MODULES</span>
              }
            </div>
            <div style="font-size:12px; color:var(--muted); margin-bottom:10px">
              <div><b>Reporting:</b> <span class="badge green">CORE ALWAYS INCLUDED</span></div>
              <div style="margin-top:6px"><b>Features:</b> {{ plan.featureIds.join(', ') || '—' }}</div>
            </div>
            <div class="table-wrap"><table><thead><tr><th>Cycle</th><th>Base</th><th>Commercial</th></tr></thead><tbody>
              @for (pr of plan.prices; track pr.cycle) {
                <tr><td><span class="badge gray">{{ pr.cycle }}</span></td><td>{{ fmt(pr.calculatedBasePrice) }}</td><td><b style="color:var(--blue)">{{ fmt(pr.commercialPrice) }}</b></td></tr>
              }
            </tbody></table></div>
          </div>
        }
      </div>
    }
  `,
})
export class PlansPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  loading = signal(true);
  error = signal(false);
  plans = signal<readonly Plan[]>([]);
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.api.getPlans().subscribe({
      next: (v) => {
        this.plans.set(v);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
  fmt(v: number): string {
    return new Intl.NumberFormat('pt-PT').format(v) + ' Kz';
  }
}
