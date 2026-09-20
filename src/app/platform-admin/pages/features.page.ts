import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Feature } from '../models/feature.model';
import { Plan } from '../models/plan.model';
import { FeatureMatrixComponent } from '../components/feature-matrix.component';

@Component({
  selector: 'app-features',
  standalone: true,
  imports: [PageHeaderComponent, FeatureMatrixComponent],
  template: `
    <app-page-header title="Features" moduleLabel="Platform Admin" description="Matriz por módulo — renderizada a partir da API" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div></div>
    } @else {
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-puzzle-piece"></i> FeatureMatrix (reutilizável)</h3><span class="hint">Renderiza o que a API devolver</span></div>
        <app-feature-matrix [features]="features()" [plans]="plans()" />
        <p class="mini" style="margin-top:10px">Matriz baseada na configuração real da API — não inventa capacidades.</p>
      </div>
    }
  `,
})
export class FeaturesPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  features = signal<readonly Feature[]>([]);
  plans = signal<readonly Plan[]>([]);
  loading = signal(true);
  ngOnInit(): void {
    this.api.getFeatures().subscribe({ next: (v) => this.features.set(v) });
    this.api.getPlans().subscribe({
      next: (p) => {
        this.plans.set(p);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
