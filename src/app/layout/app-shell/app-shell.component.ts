import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { TopbarComponent } from '../topbar/topbar.component';
import { ModuleSidebarComponent } from '../module-sidebar/module-sidebar.component';
import { BottomNavigationComponent } from '../bottom-navigation/bottom-navigation.component';
import { ToastContainerComponent } from '../../shared/components/toast/toast.component';
import { findModuleByRoute, isModuleVisible, isSidebarItemVisible, MODULE_NAVIGATION } from '../../core/config/module-navigation.config';
import { CompanyContextService } from '../../core/services/company-context.service';
import { PermissionService } from '../../core/services/permission.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, TopbarComponent, ModuleSidebarComponent, BottomNavigationComponent, ToastContainerComponent],
  template: `
    <app-topbar (commandPalette)="openPalette = true" (companySwitcher)="showCompany = true" />
    <div class="layout" [class.collapsed]="sidebarCollapsed()">
      <app-module-sidebar [module]="activeModule()" [collapsed]="sidebarCollapsed()" (toggle)="toggleSidebar()" />
      <main class="content">
        <router-outlet />
      </main>
    </div>
    <app-bottom-navigation />

    @if (companyContext.isSwitching()) {
      <div class="modal-backdrop">
        <div class="modal small">
          <div class="modal-body" style="text-align:center; padding:30px;">
            <div class="skeleton" style="width:60px;height:60px;border-radius:16px;margin:0 auto 16px"></div>
            <h3>A trocar empresa...</h3>
            <p class="mini" style="margin-top:8px;">A carregar dados de {{ companyContext.activeCompany()?.name }}</p>
          </div>
        </div>
      </div>
    }

    @if (openPalette) {
      <div class="cmd-backdrop" (click)="openPalette = false">
        <div class="cmd" (click)="$event.stopPropagation()">
          <div class="cmd-input-wrap">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input class="cmd-input" placeholder="Pesquisar módulos, submódulos..." (input)="onPaletteSearch($event)" #paletteInput />
            <span class="badge gray" style="font-size:10px">ESC</span>
          </div>
          <div class="cmd-list">
            @for (item of filteredPalette(); track item.route) {
              <div class="cmd-item" (click)="navigatePalette(item.route)">
                <i [class]="'fa-solid ' + item.icon"></i>
                <span>{{ item.label }}</span>
                <span class="cmd-cat">{{ item.cat }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    }

    @if (showCompany) {
      <div class="modal-backdrop" (click)="showCompany = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3><i class="fa-solid fa-building"></i> Seleccionar Empresa</h3>
            <button class="modal-close" (click)="showCompany = false"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            @for (c of companyContext.availableCompanies(); track c.id) {
              <div
                class="alert-item"
                style="margin-bottom:8px;"
                [style.border-color]="c.id === companyContext.activeCompany()?.id ? 'var(--blue)' : ''"
                [style.background]="c.id === companyContext.activeCompany()?.id ? 'var(--blue-soft)' : ''"
                (click)="switchCompany(c.id)"
              >
                <div class="ai-icon" [class]="c.id === companyContext.activeCompany()?.id ? 'blue' : 'gray'">
                  <i class="fa-solid fa-building"></i>
                </div>
                <div style="flex:1">
                  <h4>{{ c.name }}</h4>
                  <p class="mini">NIF {{ c.nif }} · {{ c.regime }}</p>
                </div>
                @if (c.id === companyContext.activeCompany()?.id) {
                  <i class="fa-solid fa-circle-check" style="color:var(--blue)"></i>
                }
              </div>
            }
          </div>
          <div class="modal-foot">
            <button class="btn" (click)="showCompany = false">Fechar</button>
          </div>
        </div>
      </div>
    }

    <app-toast-container />
  `,
})
export class AppShellComponent {
  readonly companyContext = inject(CompanyContextService);
  private readonly permissions = inject(PermissionService);
  private readonly router = inject(Router);

  sidebarCollapsed = signal<boolean>(this.loadCollapsed());
  openPalette = false;
  showCompany = false;

  private readonly currentUrl = signal<string>(this.router.url);

  constructor() {
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((e) => {
      this.currentUrl.set(e.urlAfterRedirects);
    });
  }

  readonly activeModule = computed(() => {
    const url = this.currentUrl();
    return findModuleByRoute(url) ?? MODULE_NAVIGATION[0];
  });

  private readonly paletteQuery = signal<string>('');

  private readonly visiblePaletteBase = computed(() =>
    MODULE_NAVIGATION.filter((m) =>
      isModuleVisible(
        m,
        (p) => this.permissions.hasPermission(p),
        (ps) => this.permissions.hasAnyPermission(ps),
        (ps) => this.permissions.hasAllPermissions(ps),
      ),
    ).flatMap((m) =>
      m.sidebar
        .filter((s) =>
          isSidebarItemVisible(
            s,
            (p) => this.permissions.hasPermission(p),
            (ps) => this.permissions.hasAnyPermission(ps),
            (ps) => this.permissions.hasAllPermissions(ps),
          ),
        )
        .map((s) => ({ label: s.label, cat: m.label, route: s.route, icon: s.icon })),
    ),
  );

  readonly filteredPalette = computed(() => {
    const q = this.paletteQuery().toLowerCase().trim();
    const base = this.visiblePaletteBase();
    if (!q) return base;
    return base.filter((i) => `${i.label} ${i.cat}`.toLowerCase().includes(q));
  });

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.openPalette = !this.openPalette;
    }
    if (event.key === 'Escape') {
      this.openPalette = false;
      this.showCompany = false;
    }
  }

  toggleSidebar(): void {
    const next = !this.sidebarCollapsed();
    this.sidebarCollapsed.set(next);
    try {
      localStorage.setItem('ortreport.sidebar', next ? 'collapsed' : 'expanded');
    } catch {
      // ignore
    }
  }

  onPaletteSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.paletteQuery.set(input.value);
  }

  navigatePalette(route: string): void {
    this.openPalette = false;
    this.paletteQuery.set('');
    void this.router.navigateByUrl(route);
  }

  switchCompany(id: string): void {
    this.showCompany = false;
    void this.companyContext.switchCompany(id);
  }

  private loadCollapsed(): boolean {
    try {
      return localStorage.getItem('ortreport.sidebar') === 'collapsed';
    } catch {
      return false;
    }
  }
}
