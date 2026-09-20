import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { SessionService } from '../../core/services/session.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/dashboard">
        <img src="logo-ligth.png" alt="ORTReport" class="brand-logo logo-light" width="170" height="46" />
        <img src="logo-dark.png" alt="ORTReport" class="brand-logo logo-dark" width="170" height="46" />
      </a>

      <div class="global-search" (click)="commandPalette.emit()" role="button" tabindex="0" (keydown.enter)="commandPalette.emit()">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="text" placeholder="Pesquisar cliente, factura, conta, lançamento..." readonly style="cursor:pointer" />
        <div class="kbd"><span>Ctrl</span><span>K</span></div>
      </div>

      <div class="top-right">
        <button class="company-pill" (click)="companySwitcher.emit()" type="button">
          <i class="fa-solid fa-circle dot"></i>
          <span>{{ session.company()?.name ?? 'Selecionar empresa' }}</span>
          <i class="fa-solid fa-chevron-down" style="font-size:9px; opacity:.6"></i>
        </button>

        <button class="theme-btn" (click)="theme.toggle()" title="Alternar tema" type="button">
          <i [class]="theme.isDark() ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
        </button>

        <button class="icon-btn" (click)="notifications.show('info', 'Notificações', '5 alertas activos')" title="Notificações" type="button">
          <i class="fa-regular fa-bell"></i><span class="dot"></span>
        </button>

        <a class="icon-btn" routerLink="/ai/workspace" title="Copilot IA">
          <i class="fa-regular fa-comment-dots"></i>
        </a>

        <button class="avatar" (click)="profile.emit()" [title]="session.user()?.name ?? 'Utilizador'" type="button">
          {{ session.user()?.avatar ?? 'EV' }}
        </button>
      </div>
    </header>
  `,
})
export class TopbarComponent {
  readonly theme = inject(ThemeService);
  readonly session = inject(SessionService);
  readonly notifications = inject(NotificationService);

  @Output() commandPalette = new EventEmitter<void>();
  @Output() companySwitcher = new EventEmitter<void>();
  @Output() profile = new EventEmitter<void>();
}
