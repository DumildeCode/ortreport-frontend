import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Plan } from '../models/plan.model';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Pricing" moduleLabel="Platform Admin" description="calculatedBasePrice (100.000 Kz/módulo/mês) vs commercialPrice — editável via API" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div></div>
    } @else {
      <div class="grid-2">
        @for (plan of plans(); track plan.id) {
          <div class="card">
            <div class="card-head"><h3><i class="fa-solid fa-coins"></i> {{ plan.id }}</h3><span class="badge blue">{{ plan.prices.length }} ciclos</span></div>
            <div class="table-wrap"><table><thead><tr><th>Cycle</th><th>Base (100k/mod)</th><th>Commercial</th></tr></thead><tbody>
              @for (pr of plan.prices; track pr.cycle) {
                <tr><td>{{ pr.cycle }}</td><td class="mini">{{ fmt(pr.calculatedBasePrice) }}</td><td><b style="color:var(--blue)">{{ fmt(pr.commercialPrice) }}</b></td></tr>
              }
            </tbody></table></div>
            <p class="mini" style="margin-top:8px">Base ref: 100.000 Kz × módulos/mês</p>
          </div>
        }
      </div>
    }
  `,
})
export class PricingPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  plans = signal<readonly Plan[]>([]);
  loading = signal(true);
  ngOnInit(): void {
    this.api.getPlans().subscribe({
      next: (v) => {
        this.plans.set(v.filter((pl) => pl.id !== 'FREE'));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
  fmt(v: number): string {
    return new Intl.NumberFormat('pt-PT').format(v) + ' Kz';
  }
}
