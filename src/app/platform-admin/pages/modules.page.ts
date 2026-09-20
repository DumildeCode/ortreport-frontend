import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { PlatformModule } from '../models/module.model';
import { ModuleSelectorComponent } from '../components/module-selector.component';

@Component({
  selector: 'app-modules',
  standalone: true,
  imports: [PageHeaderComponent, ModuleSelectorComponent],
  template: `
    <app-page-header title="Modules" moduleLabel="Platform Admin" description="Módulos comerciais — Reporting CORE always included, não removível" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div></div>
    } @else {
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-cubes"></i> ModuleSelector (reutilizável)</h3><span class="badge violet">REPORTING CORE</span></div>
        <app-module-selector [modules]="modules()" [selected]="['REPORTING', 'INVOICING']" />
        <p class="mini" style="margin-top:10px">Reporting não removível — validação no componente.</p>
      </div>
    }
  `,
})
export class ModulesPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  modules = signal<readonly PlatformModule[]>([]);
  loading = signal(true);
  ngOnInit(): void {
    this.api.getModules().subscribe({
      next: (v) => {
        this.modules.set(v);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
