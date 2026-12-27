import { Component, EventEmitter, Output, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { isSidebarItemVisible, ModuleNavigation, SidebarItem } from '../../core/config/module-navigation.config';
import { PermissionService } from '../../core/services/permission.service';
import { DashboardFacade } from '../../features/dashboard/providers/dashboard-facade.service';

@Component({
  selector: 'app-module-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed()">
      <button class="side-toggle" (click)="toggle.emit()" [title]="collapsed() ? 'Expandir' : 'Colapsar'" type="button">
        <i [class]="collapsed() ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left'"></i>
      </button>

      <div class="side-head">
        <div class="sh-icon"><i [class]="'fa-solid ' + module().icon"></i></div>
        <div class="side-head-text">
          <div class="sh-title">{{ module().label }}</div>
          <div class="sh-sub">{{ visibleSidebar().length }} submódulos</div>
        </div>
      </div>

      <div class="side-label">Navegação</div>

      @for (item of visibleSidebar(); track item.id) {
        <a class="sub-btn" [routerLink]="item.route" routerLinkActive="active" [title]="item.label">
          <i [class]="'fa-solid ' + item.icon"></i>
          <span>{{ item.label }}</span>
          @if (item.badge) {
            <span class="badge">{{ item.badge }}</span>
          }
        </a>
      }

      <div class="side-foot">
        <div class="side-card">
          <i class="fa-solid fa-gem"></i>
          <h4>Versão Pro</h4>
          <p>Desbloqueia funcionalidades avançadas.</p>
          <button type="button">Upgrade</button>
        </div>
      </div>
    </aside>
  `,
})
export class ModuleSidebarComponent {
  module = input.required<ModuleNavigation>();
  collapsed = input<boolean>(false);
  @Output() toggle = new EventEmitter<void>();

  private readonly permissions = inject(PermissionService);
  private readonly dashboardFacade = inject(DashboardFacade, { optional: true });

  private readonly baseVisible = computed(() =>
    this.module().sidebar.filter((item) =>
      isSidebarItemVisible(
        item,
        (p) => this.permissions.hasPermission(p),
        (ps) => this.permissions.hasAnyPermission(ps),
        (ps) => this.permissions.hasAllPermissions(ps),
      ),
    ),
  );

  readonly visibleSidebar = computed<readonly (SidebarItem & { readonly badge?: number })[]>(() => {
    const base = this.baseVisible();
    const mod = this.module();
    // Dashboard alertas badge dinâmico derivado de GET /api/reports/dashboard
    if (mod.id === 'dashboard') {
      const facade = this.dashboardFacade;
      const d = facade?.dashboard();
      let alertCount = 0;
      if (d) {
        if (d.sales.pendingInvoices > 0) alertCount++;
        if (d.financial.accountsPayable > 0) alertCount++;
        if (d.crm.openOpportunities > 0) alertCount++;
        if (d.assets.inMaintenance > 0) alertCount++;
        if (d.sales.cancelledInvoices > 0) alertCount++;
      }
      return base.map((item) => {
        if (item.id === 'alertas') {
          return alertCount > 0 ? { ...item, badge: alertCount } : { ...item, badge: undefined };
        }
        return item;
      });
    }
    return base;
  });
}
