import { Component, Input, Output, EventEmitter } from '@angular/core';
import type { BackendAccount } from '../../models/account-backend.model';
import { deriveAccountLevel } from '../../models/account-backend.model';
import type { AccountLevel } from '../../models/accounting.types';

@Component({
  selector: 'app-account-tree',
  standalone: true,
  template: `
    <div style="display:flex; flex-direction:column; gap:6px">
      @for (node of nodes; track node.account.id) {
        <div class="alert-item" style="padding:10px 12px; cursor:pointer"
             [style.marginLeft.px]="indent(node.level)"
             [style.border-color]="selectedId === node.account.id ? 'var(--blue)' : ''"
             [style.background]="selectedId === node.account.id ? 'var(--blue-soft)' : ''"
             (click)="select.emit(node.account)">
          <div class="ai-icon" [class]="badgeClass(node.level)">
            <i class="fa-solid" [class.fa-layer-group]="node.level==='CLASS'" [class.fa-sitemap]="node.level==='GROUP'" [class.fa-file-lines]="node.level==='ACCOUNT'" [class.fa-file]="node.level==='SUBACCOUNT'"></i>
          </div>
          <div style="flex:1; min-width:0">
            <h4 style="display:flex; gap:8px; align-items:center">
              <span class="code">{{ node.account.code }}</span> {{ node.account.name }}
            </h4>
            <p class="mini">{{ node.account.classNumber ?? node.level }} · {{ node.account.type ?? '—' }} · Saldo {{ node.account.normalBalance ?? '—' }}</p>
          </div>
          <span class="badge" [class]="badgeClass(node.level)">{{ node.level }}</span>
        </div>
      }
      @if (nodes.length === 0) {
        <div class="card" style="text-align:center; padding:18px">
          <p class="mini">Nenhuma conta encontrada.</p>
        </div>
      }
    </div>
  `,
})
export class AccountTreeComponent {
  @Input({ required: true }) accounts: readonly BackendAccount[] = [];
  @Input() selectedId: number | null = null;
  @Output() select = new EventEmitter<BackendAccount>();

  get nodes(): readonly { readonly account: BackendAccount; readonly level: AccountLevel }[] {
    return this.accounts.map((a) => ({
      account: a,
      level: deriveAccountLevel(a.code, null),
    }));
  }

  indent(level: AccountLevel): number {
    switch (level) {
      case 'CLASS': return 0;
      case 'GROUP': return 12;
      case 'ACCOUNT': return 24;
      case 'SUBACCOUNT': return 36;
      default: return 0;
    }
  }

  badgeClass(level: AccountLevel): string {
    switch (level) {
      case 'CLASS': return 'violet';
      case 'GROUP': return 'blue';
      case 'ACCOUNT': return 'green';
      case 'SUBACCOUNT': return 'gray';
      default: return 'gray';
    }
  }
}
