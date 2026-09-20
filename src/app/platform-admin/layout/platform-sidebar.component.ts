import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PLATFORM_ADMIN_MENU } from '../models/navigation.model';

@Component({
  selector: 'app-platform-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">
      <button class="side-toggle" (click)="toggle.emit()" type="button" [title]="collapsed ? 'Expandir' : 'Colapsar'">
        <i [class]="collapsed ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left'"></i>
      </button>

      <div class="side-head">
        <div class="sh-icon"><i class="fa-solid fa-shield-halved"></i></div>
        <div class="side-head-text">
          <div class="sh-title">Platform Admin</div>
          <div class="sh-sub">{{ menu.length }} secções</div>
        </div>
      </div>

      <div class="side-label">SaaS Control Plane</div>

      @for (item of menu; track item.id) {
        <a class="sub-btn" [routerLink]="item.route" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: item.route === '/platform-admin' }" [title]="item.label">
          <i [class]="'fa-solid ' + item.icon"></i>
          <span>{{ item.label }}</span>
        </a>
      }

      <div class="side-foot">
        <div class="side-card">
          <i class="fa-solid fa-lock"></i>
          <h4>Isolamento SaaS</h4>
          <p>Sem acesso a dados de clientes. Apenas planos & subscrições.</p>
        </div>
      </div>
    </aside>
  `,
})
export class PlatformSidebarComponent {
  @Input() collapsed = false;
  @Output() toggle = new EventEmitter<void>();
  readonly menu = PLATFORM_ADMIN_MENU;
}
