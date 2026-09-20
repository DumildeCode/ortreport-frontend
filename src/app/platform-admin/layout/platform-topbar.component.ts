import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-platform-topbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/platform-admin">
        <img src="logo-ligth.png" alt="ORTReport" class="brand-logo logo-light" width="170" height="46" />
        <img src="logo-dark.png" alt="ORTReport" class="brand-logo logo-dark" width="170" height="46" />
        <span style="font-weight:800; color:var(--ink); font-size:13px; margin-left:8px; letter-spacing:-0.2px">Platform</span>
      </a>

      <div class="global-search" (click)="search.emit()" role="button" tabindex="0">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="text" placeholder="Pesquisar plan, subscription, payment..." readonly style="cursor:pointer" />
        <div class="kbd"><span>Ctrl</span><span>K</span></div>
      </div>

      <div class="top-right">
        <span class="badge violet" style="font-size:11px">Platform Admin</span>

        <button class="theme-btn" (click)="theme.toggle()" title="Alternar tema" type="button">
          <i [class]="theme.isDark() ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
        </button>

        <button class="icon-btn" type="button" (click)="notifications.show('info', 'Notificações', '3 pagamentos under review')" title="Notificações">
          <i class="fa-regular fa-bell"></i><span class="dot"></span>
        </button>

        <button class="avatar" type="button" (click)="profile.emit()" title="Platform Admin">PA</button>
      </div>
    </header>
  `,
})
export class PlatformTopbarComponent {
  readonly theme = inject(ThemeService);
  readonly notifications = inject(NotificationService);
  @Output() search = new EventEmitter<void>();
  @Output() profile = new EventEmitter<void>();
}
