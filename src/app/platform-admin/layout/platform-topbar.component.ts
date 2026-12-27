import { Component, ElementRef, EventEmitter, HostListener, Output, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationService } from '../../core/services/notification.service';
import { PlatformAuthService } from '../services/platform-auth.service';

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

        <button class="icon-btn" type="button" (click)="notifications.show('info', 'Notificações', 'Consulte os pagamentos em revisão.')" title="Notificações">
          <i class="fa-regular fa-bell"></i><span class="dot"></span>
        </button>

        <div style="position:relative">
          <button
            class="avatar"
            type="button"
            (click)="toggleMenu($event)"
            [attr.aria-expanded]="showMenu()"
            aria-haspopup="menu"
            [attr.aria-controls]="showMenu() ? 'platform-user-menu' : null"
            [title]="platformAuth.email() ?? 'Platform Admin'"
            id="platform-avatar-button"
          >
            {{ initials() }}
          </button>
          @if (showMenu()) {
            <div
              id="platform-user-menu"
              role="menu"
              aria-labelledby="platform-avatar-button"
              (click)="$event.stopPropagation()"
              style="position:absolute; top:calc(100% + 8px); right:0; width:280px; background:var(--surface); border:1px solid var(--border); border-radius:12px; box-shadow:0 8px 24px rgba(0,0,0,0.12); overflow:hidden; z-index:100"
            >
              <div style="display:flex; gap:12px; padding:16px; align-items:center; border-bottom:1px solid var(--border)">
                <div style="width:44px; height:44px; border-radius:12px; background:var(--violet); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; flex-shrink:0">{{ initials() }}</div>
                <div style="flex:1; min-width:0">
                  <div style="font-weight:700; font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">{{ platformAuth.email() ?? 'Platform Admin' }}</div>
                  <div style="margin-top:6px"><span class="badge violet" style="font-size:10px">PLATFORM_ADMIN</span></div>
                </div>
              </div>
              <div style="padding:8px">
                <a role="menuitem" routerLink="/platform-admin/settings" (click)="closeMenu()" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; text-decoration:none; color:var(--text); font-size:13px">
                  <i class="fa-solid fa-gear" style="width:16px; text-align:center; color:var(--muted)"></i> Configurações
                </a>
              </div>
              <div style="border-top:1px solid var(--border); padding:8px">
                <button role="menuitem" type="button" (click)="logout()" style="width:100%; display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; border:none; background:transparent; color:var(--red); font-size:13px; font-weight:600; cursor:pointer; text-align:left">
                  <i class="fa-solid fa-right-from-bracket" style="width:16px; text-align:center"></i> Terminar sessão
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    @media (max-width: 600px) {
      #platform-user-menu { width: 260px; right: -8px; }
    }
  `],
})
export class PlatformTopbarComponent {
  readonly theme = inject(ThemeService);
  readonly notifications = inject(NotificationService);
  readonly platformAuth = inject(PlatformAuthService);
  private readonly elementRef = inject(ElementRef);
  readonly showMenu = signal<boolean>(false);
  readonly initials = computed<string>(() => {
    const email = this.platformAuth.email();
    if (!email) return 'PA';
    const local = email.split('@')[0] ?? '';
    const parts = local.split(/[._-]+/).filter((p) => p.length > 0);
    if (parts.length >= 2) return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    return local.slice(0, 2).toUpperCase() || 'PA';
  });
  @Output() search = new EventEmitter<void>();
  @Output() profile = new EventEmitter<void>();

  toggleMenu(event: Event): void {
    event.stopPropagation();
    this.showMenu.update((v) => !v);
  }

  closeMenu(): void {
    this.showMenu.set(false);
  }

  logout(): void {
    this.closeMenu();
    this.platformAuth.logout();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.showMenu()) return;
    const target = event.target as Node;
    if (!this.elementRef.nativeElement.contains(target)) this.closeMenu();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showMenu()) this.closeMenu();
  }
}
