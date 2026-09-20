import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Subscription } from '../models/subscription.model';
import { NotificationService } from '../../core/services/notification.service';
import { BlockDialogComponent } from '../components/block-dialog.component';

@Component({
  selector: 'app-blocking',
  standalone: true,
  imports: [PageHeaderComponent, BlockDialogComponent],
  template: `
    <app-page-header title="Blocking" moduleLabel="Platform Admin" description="FULL SUBSCRIPTION BLOCK · MODULE BLOCK · FEATURE BLOCK — confirmação forte" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div></div>
    } @else {
      @for (s of subs(); track s.subscriptionRef) {
        <div class="card" style="animation:fadeUp .3s var(--ease)">
          <div class="card-head"><h3><i class="fa-solid fa-file-contract"></i> {{ s.subscriptionRef }} <span class="hash">{{ s.tenantRef }}</span></h3><span [class]="s.blocked ? 'badge red' : 'badge green'">{{ s.blocked ? 'BLOCKED' : 'ACTIVE' }}</span></div>
          <div class="pill-row" style="margin-bottom:12px">
            @for (m of s.moduleIds; track m) {
              <span class="badge blue">{{ m }}</span>
            }
          </div>
          @if (!s.blocked) {
            <div style="display:flex; gap:8px; flex-wrap:wrap">
              <button class="btn danger sm" (click)="pendingBlock.set(s.subscriptionRef)" [disabled]="action() === s.subscriptionRef"><i class="fa-solid fa-ban"></i> Block Subscription</button>
              <button class="btn sm" (click)="blockModule(s.subscriptionRef, 'CRM')" [disabled]="action() === s.subscriptionRef">Block CRM</button>
              <button class="btn sm" (click)="blockFeature(s.subscriptionRef, 'SAF-T')" [disabled]="action() === s.subscriptionRef">Block SAF-T</button>
            </div>
          } @else {
            <button class="btn primary sm" (click)="unblock(s.subscriptionRef)" [disabled]="action() === s.subscriptionRef"><i class="fa-solid fa-unlock"></i> Unblock</button>
          }
          @if (action() === s.subscriptionRef) {
            <div class="skeleton sk-line" style="margin-top:12px"></div>
          }
        </div>
      }
      <app-block-dialog [open]="pendingBlock() !== null" title="Block Subscription" [message]="'Confirmação forte: bloquear ' + (pendingBlock() ?? '') + '?'" [loading]="action() !== null" (confirm)="block(pendingBlock()!)" (cancel)="pendingBlock.set(null)" />
    }
  `,
})
export class BlockingPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  private readonly notify = inject(NotificationService);
  subs = signal<readonly Subscription[]>([]);
  loading = signal(true);
  action = signal<string | null>(null);
  pendingBlock = signal<string | null>(null);
  ngOnInit(): void {
    this.api.getSubscriptions().subscribe({
      next: (r) => {
        this.subs.set(r.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
  block(ref: string): void {
    this.pendingBlock.set(null);
    this.action.set(ref);
    this.api.blockSubscription(ref).subscribe({
      next: () => {
        this.subs.set(this.subs().map((s) => (s.subscriptionRef === ref ? { ...s, blocked: true, status: 'BLOCKED' } : s)));
        this.action.set(null);
        this.notify.show('success', 'Blocked', 'Subscription blocked.');
      },
      error: () => {
        this.action.set(null);
        this.notify.show('error', 'Error', 'Unexpected error.');
      },
    });
  }
  blockModule(ref: string, mod: string): void {
    this.action.set(ref);
    setTimeout(() => {
      this.action.set(null);
      this.notify.show('warning', 'Module Blocked', mod + ' blocked for ' + ref);
    }, 600);
  }
  blockFeature(ref: string, feat: string): void {
    this.action.set(ref);
    setTimeout(() => {
      this.action.set(null);
      this.notify.show('warning', 'Feature Blocked', feat + ' blocked.');
    }, 600);
  }
  unblock(ref: string): void {
    this.action.set(ref);
    this.api.unblockSubscription(ref).subscribe({
      next: () => {
        this.subs.set(this.subs().map((s) => (s.subscriptionRef === ref ? { ...s, blocked: false, status: 'ACTIVE' } : s)));
        this.action.set(null);
        this.notify.show('success', 'Unblocked', 'Subscription active again.');
      },
      error: () => {
        this.action.set(null);
      },
    });
  }
}
