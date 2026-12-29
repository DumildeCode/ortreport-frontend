import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { DiariesApiService } from '../../services/diaries-api.service';
import { AccountsApiService } from '../../services/accounts-api.service';
import { PermissionService } from '../../../../core/services/permission.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { Diary, DiaryAccount } from '../../models/diary.model';
import type { BackendAccount } from '../../models/account-backend.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

interface DiaryAccountRow {
  readonly link: DiaryAccount;
  readonly account: BackendAccount | null;
}

@Component({
  selector: 'app-diarios-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Diários" moduleLabel="Contabilidade" description="Diários contabilísticos - Compras, Vendas, Caixa, Banco, etc." />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-book-open"></i> Diários</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          @if (canWrite()) {
            <button class="btn primary sm" type="button" (click)="openCreate()"><i class="fa-solid fa-plus"></i> Novo Diário</button>
          }
        </div>
      </div>

      @if (state().kind === 'loading') { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar diários</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (state().data!.length === 0) {
          <p class="mini" style="text-align:center; padding:18px">Nenhum diário encontrado. Crie o primeiro diário (ex.: Compras, Vendas, Caixa, Banco, Salários, Operações Diversas, Imobilizado, IVA, Abertura, Fecho).</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Nome</th><th>Descrição</th><th>Estado</th><th>Criado em</th><th></th></tr></thead>
              <tbody>
                @for (d of state().data; track d.id) {
                  <tr [style.background]="selected()?.id === d.id ? 'var(--blue-soft)' : ''">
                    <td><b>{{ d.name }}</b></td>
                    <td>{{ d.description ?? '-' }}</td>
                    <td><span class="badge" [class]="d.status === 1 ? 'green' : 'gray'">{{ d.status === 1 ? 'Activo' : 'Inactivo' }}</span></td>
                    <td>{{ d.createdAt }}</td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end">
                        <button class="btn sm" type="button" (click)="selectDiary(d)"><i class="fa-solid fa-link"></i> Contas</button>
                        @if (canUpdate()) {
                          <button class="btn sm" type="button" (click)="openEdit(d)"><i class="fa-solid fa-pen"></i></button>
                        }
                        @if (canDelete()) {
                          <button class="btn sm danger" type="button" (click)="deleteTarget.set(d)"><i class="fa-solid fa-trash"></i></button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    @if (selected(); as diary) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head">
          <h3><i class="fa-solid fa-link"></i> Diário - {{ diary.name }} · Contas associadas</h3>
          <button class="btn sm" type="button" (click)="closeSelected()">Fechar</button>
        </div>

        <div class="filter-bar">
          @if (canWrite()) {
            <select [value]="accountToAdd() ?? ''" (change)="accountToAdd.set(numValSelect($event))" style="min-width:min(260px, 100%)">
              <option value="">- seleccionar conta -</option>
              @for (a of availableAccounts(); track a.id) {
                <option [value]="a.id">{{ a.code }} · {{ a.name }}</option>
              }
            </select>
            <button class="btn sm primary" type="button" (click)="addAccount()" [disabled]="!accountToAdd() || savingAccount()">
              <i class="fa-solid fa-plus"></i> {{ savingAccount() ? 'A adicionar...' : 'Adicionar conta' }}
            </button>
          }
          <button class="btn sm" type="button" (click)="loadSelectedAccounts()"><i class="fa-solid fa-rotate"></i> Actualizar contas</button>
        </div>

        @if (accountsError()) {
          <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
            <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
            <div><h4>Erro</h4><p>{{ accountsError()! }}</p></div>
          </div>
        }

        @if (accountsLoading()) {
          <div class="skeleton sk-line"></div>
        } @else if (accountRows().length === 0) {
          <p class="mini" style="text-align:center; padding:14px">Nenhuma conta associada a este diário. Seleccione uma conta acima e clique em <b>Adicionar conta</b>.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Conta</th><th>Tipo</th><th>Estado</th><th></th></tr></thead>
              <tbody>
                @for (row of accountRows(); track row.link.id) {
                  <tr>
                    <td><b>{{ row.account?.code ?? row.link.idAccount }}</b></td>
                    <td>{{ row.account?.name ?? 'Conta #' + row.link.idAccount }}</td>
                    <td>{{ row.account?.type ?? '-' }}</td>
                    <td><span class="badge" [class]="row.account?.status === 1 ? 'green' : 'gray'">{{ row.account?.status === 1 ? 'Activa' : 'Inactiva' }}</span></td>
                    <td style="text-align:right">
                      @if (canDelete()) {
                        <button class="btn sm danger" type="button" (click)="removeAccount(row)" [disabled]="removingAccountId() === row.link.id"><i class="fa-solid fa-trash"></i></button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }

    @if (showForm) {
      <div class="modal-backdrop" (click)="showForm = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3><i class="fa-solid fa-book-open"></i> {{ editing() ? 'Editar Diário' : 'Novo Diário' }}</h3>
            <button class="modal-close" type="button" (click)="showForm = false"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
                <div><h4>Erro</h4><p>{{ formError()! }}</p></div>
              </div>
            }
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="name()" (input)="name.set(val($event))" placeholder="Caixa" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="desc()" (input)="desc.set(val($event))" placeholder="Movimentos de caixa" /></div>
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="showForm = false">Cancelar</button>
            <button class="btn primary" type="button" (click)="save()" [disabled]="!name().trim() || creating()">{{ creating() ? 'A guardar...' : (editing() ? 'Guardar' : 'Criar') }}</button>
          </div>
        </div>
      </div>
    }

    @if (deleteTarget()) {
      <div class="modal-backdrop" (click)="deleteTarget.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Eliminar diário</h3><button class="modal-close" type="button" (click)="deleteTarget.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-trash"></i></div>
            <p>Eliminar o diário <b>{{ deleteTarget()!.name }}</b>?</p>
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="deleteTarget.set(null)">Cancelar</button>
            <button class="btn danger" type="button" (click)="doDelete()" [disabled]="deleting()">{{ deleting() ? 'A eliminar...' : 'Eliminar' }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class DiariosPage implements OnInit {
  private readonly api = inject(DiariesApiService);
  private readonly accountsApi = inject(AccountsApiService);
  private readonly perms = inject(PermissionService);
  private readonly notify = inject(NotificationService);

  state = signal<LoadState<readonly Diary[]>>({ kind: 'loading' });
  accounts = signal<readonly BackendAccount[]>([]);

  selected = signal<Diary | null>(null);
  accountLinks = signal<readonly DiaryAccount[]>([]);
  accountsLoading = signal<boolean>(false);
  accountsError = signal<string | null>(null);
  accountToAdd = signal<number | null>(null);
  savingAccount = signal<boolean>(false);
  removingAccountId = signal<number | null>(null);

  showForm = false;
  editing = signal<Diary | null>(null);
  name = signal<string>('');
  desc = signal<string>('');
  creating = signal<boolean>(false);
  formError = signal<string | null>(null);

  deleteTarget = signal<Diary | null>(null);
  deleting = signal<boolean>(false);

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canDelete = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_DELETE'));

  accountRows = computed<readonly DiaryAccountRow[]>(() => {
    const all = this.accounts();
    return this.accountLinks().map((link) => ({
      link,
      account: all.find((a) => a.id === link.idAccount) ?? null,
    }));
  });

  availableAccounts = computed<readonly BackendAccount[]>(() => {
    const linked = new Set(this.accountLinks().map((l) => l.idAccount));
    return this.accounts().filter((a) => a.status === 1 && !linked.has(a.id));
  });

  ngOnInit(): void {
    this.reload();
    this.accountsApi.list().subscribe({
      next: (data) => this.accounts.set(data),
      error: () => this.accounts.set([]),
    });
  }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  openCreate(): void {
    this.editing.set(null);
    this.name.set('');
    this.desc.set('');
    this.formError.set(null);
    this.showForm = true;
  }

  openEdit(d: Diary): void {
    this.editing.set(d);
    this.name.set(d.name);
    this.desc.set(d.description ?? '');
    this.formError.set(null);
    this.showForm = true;
  }

  save(): void {
    const n = this.name().trim();
    if (!n) return;
    const description = this.desc().trim() || undefined;
    this.creating.set(true);
    this.formError.set(null);
    const editing = this.editing();
    if (editing) {
      this.api.update(editing.id, { name: n, description }).subscribe({
        next: (updated) => this.onSaved(updated, false),
        error: (err: unknown) => this.onSaveError(err),
      });
      return;
    }
    this.api.create({ name: n, description }).subscribe({
      next: (created) => this.onSaved(created, true),
      error: (err: unknown) => this.onSaveError(err),
    });
  }

  private onSaved(saved: Diary, isNew: boolean): void {
    this.creating.set(false);
    this.showForm = false;
    this.notify.show('success', isNew ? 'Diário criado' : 'Diário actualizado', saved.name);
    this.reload();
    if (this.selected()?.id === saved.id) this.selected.set(saved);
  }

  private onSaveError(err: unknown): void {
    this.creating.set(false);
    this.formError.set(this.messageOf(err));
  }

  doDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;
    this.deleting.set(true);
    this.api.delete(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        if (this.selected()?.id === target.id) this.closeSelected();
        this.notify.show('success', 'Diário eliminado', `O diário "${target.name}" foi eliminado.`);
        this.reload();
      },
      error: (err: unknown) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notify.show('error', 'Erro ao eliminar diário', this.messageOf(err));
      },
    });
  }

  selectDiary(d: Diary): void {
    this.selected.set(d);
    this.accountToAdd.set(null);
    this.loadSelectedAccounts();
  }

  closeSelected(): void {
    this.selected.set(null);
    this.accountLinks.set([]);
    this.accountsError.set(null);
  }

  loadSelectedAccounts(): void {
    const diary = this.selected();
    if (!diary) return;
    this.accountsLoading.set(true);
    this.accountsError.set(null);
    this.api.listAccounts(diary.id).subscribe({
      next: (links) => {
        this.accountsLoading.set(false);
        this.accountLinks.set(links);
      },
      error: (err: unknown) => {
        this.accountsLoading.set(false);
        this.accountLinks.set([]);
        this.accountsError.set(this.messageOf(err));
      },
    });
  }

  addAccount(): void {
    const diary = this.selected();
    const idAccount = this.accountToAdd();
    if (!diary || !idAccount) return;
    this.savingAccount.set(true);
    this.accountsError.set(null);
    this.api.addAccount({ idDiary: diary.id, idAccount }).subscribe({
      next: () => {
        this.savingAccount.set(false);
        this.accountToAdd.set(null);
        const acc = this.accounts().find((a) => a.id === idAccount);
        this.notify.show('success', 'Conta associada', `${acc?.code ?? idAccount} · ${acc?.name ?? 'Conta'} adicionada ao diário ${diary.name}.`);
        this.loadSelectedAccounts();
      },
      error: (err: unknown) => {
        this.savingAccount.set(false);
        this.accountsError.set(this.messageOf(err));
      },
    });
  }

  removeAccount(row: DiaryAccountRow): void {
    this.removingAccountId.set(row.link.id);
    this.accountsError.set(null);
    this.api.removeAccount(row.link.id).subscribe({
      next: () => {
        this.removingAccountId.set(null);
        this.notify.show('success', 'Conta removida', `${row.account?.code ?? row.link.idAccount} removida do diário.`);
        this.loadSelectedAccounts();
      },
      error: (err: unknown) => {
        this.removingAccountId.set(null);
        this.accountsError.set(this.messageOf(err));
      },
    });
  }

  val(event: Event): string { return (event.target as HTMLInputElement).value; }

  numValSelect(event: Event): number | null {
    const raw = (event.target as HTMLSelectElement).value;
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    return 'Erro ao processar diário.';
  }
}
