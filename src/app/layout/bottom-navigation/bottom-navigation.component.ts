import { Component, Input, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { isModuleVisible, MODULE_NAVIGATION, ModuleId } from '../../core/config/module-navigation.config';
import { PermissionService } from '../../core/services/permission.service';

@Component({
  selector: 'app-bottom-navigation',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="bottom-nav-wrap">
      <nav class="bottom-nav" aria-label="Navegação de módulos">
        @for (mod of visibleModules(); track mod.id) {
          <a class="nav-item" [routerLink]="mod.route" routerLinkActive="active" [attr.aria-label]="mod.label">
            <i [class]="'fa-solid ' + mod.icon"></i>
            <span class="label">{{ mod.label }}</span>
            <span class="nav-tooltip">{{ mod.label }}</span>
          </a>
        }
      </nav>
    </div>
  `,
})
export class BottomNavigationComponent {
  @Input() activeModuleId?: ModuleId;

  private readonly permissions = inject(PermissionService);

  readonly visibleModules = computed(() =>
    MODULE_NAVIGATION.filter((m) =>
      isModuleVisible(
        m,
        (p) => this.permissions.hasPermission(p),
        (ps) => this.permissions.hasAnyPermission(ps),
        (ps) => this.permissions.hasAllPermissions(ps),
      ),
    ),
  );
}
