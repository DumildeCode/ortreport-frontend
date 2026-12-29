import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { CurrenciesApiService } from '../../services/currencies-api.service';
import { PermissionService } from '../../../../core/services/permission.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { Currency } from '../../models/currency.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-moedas-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Moedas" moduleLabel="Contabilidade" description="Gestão de moedas - AOA base + taxas de câmbio (AOA = 1)" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-coins"></i> Moedas</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          @if (canWrite()) {
            <button class="btn primary sm" type="button" (click)="openCreate()"><i class="fa-solid fa-plus"></i> Nova Moeda</button>
          }
        </div>
      </div>
      @if (state().kind === 'loading') { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Código</th><th>Nome</th><th>Símbolo</th><th style="text-align:right">Taxa (AOA)</th><th>Base</th><th>Actualizada</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              @for (c of state().data!; track c.code) {
                <tr>
                  <td><b>{{ c.code }}</b></td>
                  <td>{{ c.name }}</td>
                  <td>{{ c.symbol }}</td>
                  <td style="text-align:right">{{ c.isBase ? '1.00' : fmt(c.exchangeRate) }}</td>
                  <td>@if (c.isBase) { <span class="badge blue">BASE</span> } @else { <span class="mini">-</span> }</td>
                  <td>{{ c.updatedAt ? c.updatedAt.slice(0, 10) : '-' }}</td>
                  <td><span class="badge" [class]="c.isActive ? 'green' : 'gray'">{{ c.isActive ? 'Activa' : 'Inactiva' }}</span></td>
                  <td>
                    <div style="display:flex; gap:6px; justify-content:flex-end">
                      @if (!c.isBase && canUpdate()) {
                        <button class="btn sm" type="button" (click)="edit(c)"><i class="fa-solid fa-pen"></i> Editar taxa</button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p class="mini" style="margin-top:8px">Taxa = quantos Kz por 1 unidade. A moeda base (AOA) vale sempre 1. Ao registar uma nova taxa para uma moeda existente, a taxa mais recente passa a ser apresentada.</p>
      }
    </div>

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-coins"></i> Nova Moeda</h3><button class="modal-close" type="button" (click)="showCreate = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ formError()! }}</p></div>
              </div>
            }
            <div class="form-row">
              <div class="form-group"><label>Código <span class="req">*</span></label><input type="text" [value]="code()" (input)="code.set(val($event).toUpperCase())" placeholder="USD" maxlength="3" /></div>
              <div class="form-group"><label>Símbolo <span class="req">*</span></label><input type="text" [value]="symbol()" (input)="symbol.set(val($event))" placeholder="$" /></div>
            </div>
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="name()" (input)="name.set(val($event))" placeholder="Dólar Americano" /></div>
            <div class="form-group"><label>Taxa (AOA por 1) <span class="req">*</span></label><input type="number" [value]="rate() ?? ''" (input)="rate.set(numVal($event))" placeholder="832.5" /></div>
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="showCreate = false">Cancelar</button>
            <button class="btn primary" type="button" (click)="create()" [disabled]="!canCreate() || saving()">{{ saving() ? 'A guardar...' : 'Criar' }}</button>
          </div>
        </div>
      </div>
    }

    @if (editing(); as cur) {
      <div class="modal-backdrop" (click)="editing.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-pen"></i> Editar {{ cur.code }}</h3><button class="modal-close" type="button" (click)="editing.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ formError()! }}</p></div>
              </div>
            }
            <p class="mini">{{ cur.name }} ({{ cur.code }}) · taxa actual {{ fmt(cur.exchangeRate) }} Kz</p>
            <div class="form-group"><label>Nova taxa (AOA por 1) <span class="req">*</span></label><input type="number" [value]="editRate() ?? ''" (input)="editRate.set(numVal($event))" /></div>
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="editing.set(null)">Cancelar</button>
            <button class="btn primary" type="button" (click)="saveEdit()" [disabled]="!editRate() || saving()">{{ saving() ? 'A guardar...' : 'Guardar' }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class MoedasPage implements OnInit {
  private readonly api = inject(CurrenciesApiService);
  private readonly perms = inject(PermissionService);
  private readonly notify = inject(NotificationService);

  state = signal<LoadState<readonly Currency[]>>({ kind: 'loading' });
  showCreate = false;
  editing = signal<Currency | null>(null);
  code = signal<string>('');
  name = signal<string>('');
  symbol = signal<string>('');
  rate = signal<number | null>(null);
  editRate = signal<number | null>(null);
  saving = signal<boolean>(false);
  formError = signal<string | null>(null);

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canCreate = computed<boolean>(() => !!this.code().trim() && !!this.name().trim() && !!this.symbol().trim() && (this.rate() ?? 0) > 0);

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  openCreate(): void {
    this.code.set('');
    this.name.set('');
    this.symbol.set('');
    this.rate.set(null);
    this.formError.set(null);
    this.showCreate = true;
  }

  edit(c: Currency): void {
    this.editing.set(c);
    this.editRate.set(c.exchangeRate);
    this.formError.set(null);
  }

  saveEdit(): void {
    const cur = this.editing();
    const newRate = this.editRate();
    if (!cur || !newRate || newRate <= 0) return;
    this.saving.set(true);
    this.formError.set(null);
    this.api.update(cur.id, { exchangeRate: newRate }).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.editing.set(null);
        this.notify.show('success', 'Taxa actualizada', `${updated.code} · ${this.fmt(updated.exchangeRate)} Kz`);
        this.reload();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(this.messageOf(err));
      },
    });
  }

  create(): void {
    if (!this.canCreate()) return;
    const payload = { code: this.code().trim(), name: this.name().trim(), symbol: this.symbol().trim(), exchangeRate: this.rate() as number };
    this.saving.set(true);
    this.formError.set(null);
    this.api.create(payload).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.showCreate = false;
        this.notify.show('success', 'Moeda criada', `${created.code} · ${created.name}`);
        this.reload();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(this.messageOf(err));
      },
    });
  }

  fmt(v: number): string { return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v ?? 0)); }
  val(event: Event): string { return (event.target as HTMLInputElement).value; }

  numVal(event: Event): number | null {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    return Number.isFinite(v) ? v : null;
  }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    return 'Erro ao processar moeda.';
  }
}
