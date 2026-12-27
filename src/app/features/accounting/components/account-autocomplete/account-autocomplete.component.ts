import { Component, EventEmitter, Input, Output, OnInit, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountsApiService } from '../../services/accounts-api.service';
import type { BackendAccount } from '../../models/account-backend.model';

@Component({
  selector: 'app-account-autocomplete',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div style="position:relative">
      <div class="search-input" style="max-width:none">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input
          type="text"
          [value]="query()"
          (input)="onInput($event)"
          (focus)="open.set(true)"
          (blur)="onBlur()"
          [placeholder]="placeholder"
          style="padding-right:12px"
        />
        @if (query()) {
          <button type="button" (click)="clear()" style="position:absolute; right:8px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:var(--muted)"><i class="fa-solid fa-xmark"></i></button>
        }
      </div>
      @if (selectedAccount) {
        <div class="mini" style="margin-top:4px; display:flex; gap:6px; align-items:center">
          <span class="code">{{ selectedAccount.code }}</span> {{ selectedAccount.name }}
          <span class="badge" [class]="selectedAccount.status===1 ? 'green' : 'gray'">{{ selectedAccount.status===1 ? 'Activa' : 'Inactiva' }}</span>
        </div>
      }
      @if (open() && filtered().length) {
        <div style="position:absolute; top:100%; left:0; right:0; background:var(--surface); border:1px solid var(--border); border-radius:8px; box-shadow:var(--shadow-lg); max-height:220px; overflow-y:auto; z-index:20; margin-top:4px">
          @for (a of filtered(); track a.id) {
            <div (mousedown)="select(a)" style="padding:8px 10px; cursor:pointer; display:flex; gap:8px; align-items:center; border-bottom:1px solid var(--border)" [style.background]="a.id===selectedAccount?.id ? 'var(--blue-soft)' : ''">
              <span class="code" style="min-width:70px">{{ a.code }}</span>
              <span style="flex:1; font-size:12px">{{ a.name }}</span>
              <span class="badge blue" style="font-size:10px">{{ a.type ?? '—' }}</span>
            </div>
          }
        </div>
      }
      @if (open() && !filtered().length && query().trim().length >= 2) {
        <div style="position:absolute; top:100%; left:0; right:0; background:var(--surface); border:1px solid var(--border); border-radius:8px; padding:10px; z-index:20; margin-top:4px">
          <p class="mini" style="text-align:center">Nenhuma conta encontrada para "{{ query() }}"</p>
        </div>
      }
    </div>
  `,
})
export class AccountAutocompleteComponent implements OnInit {
  private readonly accountsApi = inject(AccountsApiService);

  @Input() placeholder = 'Pesquisar por código ou descrição…';
  @Input()
  get selectedAccount(): BackendAccount | null { return this._selectedAccount; }
  set selectedAccount(value: BackendAccount | null) {
    this._selectedAccount = value;
    if (value) {
      this.query.set(`${value.code} — ${value.name}`);
    } else if (!this.query().includes('—')) {
      // keep query as is if user is typing, otherwise clear handled elsewhere
    }
  }
  private _selectedAccount: BackendAccount | null = null;
  @Output() selectedAccountChange = new EventEmitter<BackendAccount | null>();

  query = signal<string>('');
  open = signal<boolean>(false);
  allAccounts = signal<readonly BackendAccount[]>([]);
  filtered = signal<readonly BackendAccount[]>([]);
  private debounce: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.accountsApi.list().subscribe({
      next: (list) => {
        this.allAccounts.set(list);
        this.filtered.set(list.slice(0, 20));
      },
    });
    if (this.selectedAccount) {
      this.query.set(`${this.selectedAccount.code} — ${this.selectedAccount.name}`);
    }
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const v = target.value;
    this.query.set(v);
    this.open.set(true);
    if (this.debounce) clearTimeout(this.debounce);
    this.debounce = setTimeout(() => this.filter(v), 220);
    if (!v.trim()) {
      this.selectedAccount = null;
      this.selectedAccountChange.emit(null);
    }
  }

  onBlur(): void {
    setTimeout(() => this.open.set(false), 150);
  }

  clear(): void {
    this.query.set('');
    this.filtered.set(this.allAccounts().slice(0, 20));
    this.selectedAccount = null;
    this.selectedAccountChange.emit(null);
  }

  select(account: BackendAccount): void {
    this.selectedAccount = account;
    this.query.set(`${account.code} — ${account.name}`);
    this.open.set(false);
    this.selectedAccountChange.emit(account);
  }

  private filter(query: string): void {
    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      this.filtered.set(this.allAccounts().slice(0, 20));
      return;
    }
    const results = this.allAccounts().filter(
      (a) => a.code.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)
    );
    this.filtered.set(results.slice(0, 20));
  }
}
