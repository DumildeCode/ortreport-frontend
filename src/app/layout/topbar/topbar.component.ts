import { Component, ElementRef, EventEmitter, HostListener, OnInit, Output, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { SessionService } from '../../core/services/session.service';
import { CompanyContextService } from '../../core/services/company-context.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ExercisesApiService } from '../../features/accounting/services/exercises-api.service';
import type { Exercise } from '../../features/accounting/models/exercise.model';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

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
        @if (activeExercise(); as ex) {
          <span class="company-pill" style="cursor:default; background:var(--blue-soft); border-color:var(--blue); color:var(--blue-2)">
            <i class="fa-solid fa-calendar" style="font-size:11px"></i>
            <span>Ex. {{ ex.fiscalYear }} — {{ ex.status === 'OPEN' || ex.status === 'ABERTO' ? 'ABERTO' : 'FECHADO' }}</span>
          </span>
        } @else {
          <span class="company-pill" style="cursor:default; opacity:.7">
            <i class="fa-solid fa-calendar"></i>
            <span>Sem exercício</span>
          </span>
        }

        <button class="theme-btn" (click)="theme.toggle()" title="Alternar tema" type="button">
          <i [class]="theme.isDark() ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
        </button>

        <button class="icon-btn" (click)="notifications.show('info', 'Notificações', 'Consulte os alertas do sistema.')" title="Notificações" type="button">
          <i class="fa-regular fa-bell"></i><span class="dot"></span>
        </button>

        <a class="icon-btn" routerLink="/ai/workspace" title="Copilot IA">
          <i class="fa-regular fa-comment-dots"></i>
        </a>

        <div class="avatar-wrap" style="position:relative">
          <button
            class="avatar"
            (click)="toggleMenu($event)"
            (keydown.enter)="toggleMenu($event)"
            (keydown.space)="toggleMenu($event)"
            [attr.aria-expanded]="showMenu()"
            aria-haspopup="menu"
            [attr.aria-controls]="showMenu() ? 'user-menu' : null"
            [title]="session.user()?.name ?? 'Utilizador'"
            type="button"
            id="avatar-button"
          >
            @if (hasPhoto()) {
              <img [src]="photoUrl()" [alt]="session.user()?.name ?? 'Utilizador'" style="width:100%; height:100%; object-fit:cover; border-radius:50%" />
            } @else {
              {{ initials() }}
            }
          </button>

          @if (showMenu()) {
            <div
              id="user-menu"
              role="menu"
              aria-labelledby="avatar-button"
              (click)="$event.stopPropagation()"
              style="position:absolute; top:calc(100% + 8px); right:0; width:300px; background:var(--surface); border:1px solid var(--border); border-radius:12px; box-shadow:0 8px 24px rgba(0,0,0,0.12); overflow:hidden; z-index:100; animation: fadeIn 0.15s var(--ease)"
            >
              <div style="display:flex; gap:12px; padding:16px; align-items:center; border-bottom:1px solid var(--border)">
                <div style="width:48px; height:48px; border-radius:12px; background:var(--blue); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:16px; flex-shrink:0; overflow:hidden">
                  @if (hasPhoto()) {
                    <img [src]="photoUrl()" [alt]="session.user()?.name ?? ''" style="width:100%; height:100%; object-fit:cover" />
                  } @else {
                    {{ initials() }}
                  }
                </div>
                <div style="flex:1; min-width:0">
                  <div style="font-weight:700; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">{{ session.user()?.name ?? 'Utilizador' }}</div>
                  <div class="mini" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px">{{ session.user()?.email ?? '—' }}</div>
                  <div style="margin-top:6px; display:flex; gap:6px; flex-wrap:wrap">
                    <span class="badge green" style="font-size:10px">ACTIVO</span>
                    <span class="badge gray" style="font-size:10px">{{ session.user()?.role ?? '—' }}</span>
                  </div>
                </div>
              </div>

              @if (companyCtx.activeCompany(); as co) {
                <div style="padding:10px 16px; border-bottom:1px solid var(--border); background:var(--blue-soft)">
                  <div class="mini" style="font-weight:700; color:var(--muted); text-transform:uppercase; font-size:10px; letter-spacing:0.04em">Empresa actual</div>
                  <div style="font-weight:700; font-size:13px; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">{{ co.name }}</div>
                  <div class="mini" style="margin-top:2px">NIF {{ co.nif }} · {{ co.regime }}</div>
                </div>
              }

              <div style="padding:8px">
                <a role="menuitem" routerLink="/configuracoes/perfil" (click)="closeMenu()" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; text-decoration:none; color:var(--text); font-size:13px; font-weight:500">
                  <i class="fa-solid fa-user" style="width:16px; text-align:center; color:var(--muted)"></i> Meu Perfil
                </a>
                <a role="menuitem" routerLink="/configuracoes" (click)="closeMenu()" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; text-decoration:none; color:var(--text); font-size:13px; font-weight:500">
                  <i class="fa-solid fa-gear" style="width:16px; text-align:center; color:var(--muted)"></i> Configurações
                </a>
                <a role="menuitem" routerLink="/configuracoes/seguranca" (click)="closeMenu()" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; text-decoration:none; color:var(--text); font-size:13px; font-weight:500">
                  <i class="fa-solid fa-shield-halved" style="width:16px; text-align:center; color:var(--muted)"></i> Segurança
                </a>
                <a role="menuitem" routerLink="/settings/two-factor" (click)="closeMenu()" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; text-decoration:none; color:var(--text); font-size:13px; font-weight:500">
                  <i class="fa-solid fa-qrcode" style="width:16px; text-align:center; color:var(--muted)"></i> 2FA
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
    .avatar-wrap { display:flex; align-items:center }
    @media (max-width: 600px) {
      #user-menu { width: 280px; right: -8px; }
    }
  `],
})
export class TopbarComponent implements OnInit {
  readonly theme = inject(ThemeService);
  readonly session = inject(SessionService);
  readonly companyCtx = inject(CompanyContextService);
  private readonly auth = inject(AuthService);
  readonly notifications = inject(NotificationService);
  private readonly exercisesApi = inject(ExercisesApiService);
  private readonly elementRef = inject(ElementRef);

  readonly activeExercise = signal<Exercise | null>(null);
  readonly showMenu = signal<boolean>(false);

  readonly hasPhoto = computed<boolean>(() => {
    const user: unknown = this.session.user();
    if (!isRecord(user)) return false;
    const photo = user['photo'];
    return typeof photo === 'string' && photo.trim().length > 0;
  });

  readonly photoUrl = computed<string | null>(() => {
    const user: unknown = this.session.user();
    if (!isRecord(user)) return null;
    const photoRaw = user['photo'] ?? user['path'] ?? null;
    if (typeof photoRaw === 'string' && photoRaw.trim().length > 0) {
      if (photoRaw.startsWith('http') || photoRaw.startsWith('/')) return photoRaw;
      return `/uploads/${photoRaw}`;
    }
    return null;
  });

  readonly initials = computed<string>(() => {
    const user = this.session.user();
    if (!user) return 'U';
    return user.avatar ?? user.name.split(' ').map((p) => p.charAt(0).toUpperCase()).slice(0,2).join('') ?? 'U';
  });

  ngOnInit(): void {
    this.exercisesApi.list().subscribe({
      next: (list) => {
        const sel = list.find((e) => e.selected === 1) ?? list.find((e) => e.status === 'OPEN' || e.status === 'ABERTO') ?? list[0] ?? null;
        this.activeExercise.set(sel);
      },
      error: () => this.activeExercise.set(null),
    });
  }

  toggleMenu(event: Event): void {
    event.stopPropagation();
    this.showMenu.update((v) => !v);
  }

  closeMenu(): void {
    this.showMenu.set(false);
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.showMenu()) return;
    const target = event.target as Node;
    if (!this.elementRef.nativeElement.contains(target)) {
      this.closeMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showMenu()) this.closeMenu();
  }

  @Output() commandPalette = new EventEmitter<void>();
  @Output() companySwitcher = new EventEmitter<void>();
}
