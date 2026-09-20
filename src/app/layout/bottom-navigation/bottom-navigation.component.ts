import { Component, Input, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MODULE_NAVIGATION, ModuleId } from '../../core/config/module-navigation.config';
import { PermissionService } from '../../core/services/permission.service';

@Component({
  selector: 'app-bottom-navigation',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="bottom-nav-wrap">
      <nav class="bottom-nav" aria-label="Navegação de módulos">
        @for (mod of visibleModules(); track mod.id; let idx = $index) {
          <a class="nav-item" [routerLink]="mod.route" routerLinkActive="active" [attr.aria-label]="mod.label">
            <i [class]="'fa-solid ' + mod.icon"></i>
            <span class="label">{{ mod.label }}</span>
            <span class="nav-tooltip">{{ mod.label }}</span>
          </a>
          @if (idx === 0 || idx === 1) {
            <div class="nav-sep" aria-hidden="true"></div>
          }
        }
      </nav>
    </div>
  `,
})
export class BottomNavigationComponent {
  @Input() activeModuleId?: ModuleId;

  private readonly permissions = inject(PermissionService);

  readonly visibleModules = computed(() =>
    MODULE_NAVIGATION.filter((m) => !m.requiredPermission || this.permissions.hasPermission(m.requiredPermission)),
  );
}
