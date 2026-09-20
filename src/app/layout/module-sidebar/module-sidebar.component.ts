import { Component, EventEmitter, Output, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ModuleNavigation } from '../../core/config/module-navigation.config';
import { PermissionService } from '../../core/services/permission.service';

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

  readonly visibleSidebar = computed(() =>
    this.module().sidebar.filter((item) => !item.requiredPermission || this.permissions.hasPermission(item.requiredPermission)),
  );
}
