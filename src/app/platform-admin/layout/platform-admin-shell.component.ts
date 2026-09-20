import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { PlatformTopbarComponent } from './platform-topbar.component';
import { PlatformSidebarComponent } from './platform-sidebar.component';
import { ToastContainerComponent } from '../../shared/components/toast/toast.component';

@Component({
  selector: 'app-platform-admin-shell',
  standalone: true,
  imports: [RouterOutlet, PlatformTopbarComponent, PlatformSidebarComponent, ToastContainerComponent],
  template: `
    <app-platform-topbar (search)="openPalette = true" />
    <div class="layout" [class.collapsed]="collapsed()">
      <app-platform-sidebar [collapsed]="collapsed()" (toggle)="toggle()" />
      <main class="content">
        <router-outlet />
      </main>
    </div>

    <app-toast-container />

    @if (openPalette) {
      <div class="cmd-backdrop" (click)="openPalette = false">
        <div class="cmd" (click)="$event.stopPropagation()">
          <div class="cmd-input-wrap">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input class="cmd-input" placeholder="Pesquisar plan, subscription..." (input)="onSearch($event)" />
            <span class="badge gray" style="font-size:10px">ESC</span>
          </div>
          <div class="cmd-list">
            @for (item of filtered; track item.route) {
              <div class="cmd-item" (click)="go(item.route)">
                <i [class]="'fa-solid ' + item.icon"></i>
                <span>{{ item.label }}</span>
                <span class="cmd-cat">{{ item.cat }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class PlatformAdminShellComponent {
  private readonly router = inject(Router);
  collapsed = signal<boolean>(this.load());
  openPalette = false;

  private readonly items = [
    { label: 'Overview', route: '/platform-admin', icon: 'fa-gauge-high', cat: 'Platform' },
    { label: 'Plans', route: '/platform-admin/plans', icon: 'fa-layer-group', cat: 'Platform' },
    { label: 'Modules', route: '/platform-admin/modules', icon: 'fa-cubes', cat: 'Platform' },
    { label: 'Features', route: '/platform-admin/features', icon: 'fa-puzzle-piece', cat: 'Platform' },
    { label: 'Pricing', route: '/platform-admin/pricing', icon: 'fa-coins', cat: 'Platform' },
    { label: 'Payment Methods', route: '/platform-admin/payment-methods', icon: 'fa-credit-card', cat: 'Platform' },
    { label: 'Subscriptions', route: '/platform-admin/subscriptions', icon: 'fa-file-contract', cat: 'Platform' },
    { label: 'Payments', route: '/platform-admin/payments', icon: 'fa-money-bill-transfer', cat: 'Platform' },
    { label: 'Blocking', route: '/platform-admin/blocking', icon: 'fa-ban', cat: 'Platform' },
    { label: 'Audit', route: '/platform-admin/audit', icon: 'fa-clipboard-list', cat: 'Platform' },
  ];

  filtered = [...this.items];

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.openPalette = !this.openPalette;
    }
    if (event.key === 'Escape') this.openPalette = false;
  }

  toggle(): void {
    const next = !this.collapsed();
    this.collapsed.set(next);
    try {
      localStorage.setItem('platform.sidebar', next ? 'collapsed' : 'expanded');
    } catch {
      // ignore
    }
  }

  onSearch(event: Event): void {
    const v = (event.target as HTMLInputElement).value.toLowerCase();
    this.filtered = this.items.filter((i) => `${i.label} ${i.cat}`.toLowerCase().includes(v));
  }

  go(route: string): void {
    this.openPalette = false;
    void this.router.navigateByUrl(route);
  }

  private load(): boolean {
    try {
      return localStorage.getItem('platform.sidebar') === 'collapsed';
    } catch {
      return false;
    }
  }
}
