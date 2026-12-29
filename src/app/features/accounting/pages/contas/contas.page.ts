import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { AccountsApiService } from '../../services/accounts-api.service';
import { ChartOfAccountsApiService } from '../../services/chart-of-accounts-api.service';
import { PermissionService } from '../../../../core/services/permission.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { BackendAccount, CreateAccountRequest, UpdateAccountRequest } from '../../models/account-backend.model';
import type { ChartOfAccounts } from '../../models/chart-of-accounts.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

interface AccountFormState {
  readonly code: string;
  readonly name: string;
  readonly classNumber: string;
  readonly type: string;
  readonly normalBalance: string;
  readonly debitRule: string;
  readonly creditRule: string;
  readonly whenToDebit: string;
  readonly whenToCredit: string;
  readonly typicalCounterpartsDebit: string;
  readonly typicalCounterpartsCredit: string;
  readonly mainExamples: string;
  readonly idChartOfAccount: number | null;
}

const EMPTY_FORM: AccountFormState = {
  code: '',
  name: '',
  classNumber: '',
  type: '',
  normalBalance: '',
  debitRule: '',
  creditRule: '',
  whenToDebit: '',
  whenToCredit: '',
  typicalCounterpartsDebit: '',
  typicalCounterpartsCredit: '',
  mainExamples: '',
  idChartOfAccount: null,
};

@Component({
  selector: 'app-contas-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Contas" moduleLabel="Contabilidade" description="Gestão de contas do PGC - criar, editar, detalhe, saldo e regras" />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-list"></i> Contas</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          @if (canWrite()) {
            <button class="btn primary sm" type="button" (click)="openCreate()"><i class="fa-solid fa-plus"></i> Nova Conta</button>
          }
        </div>
      </div>
      <div class="filter-bar">
        <div class="search-input">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Pesquisar por código ou nome..." [value]="query()" (input)="onQuery($event)" />
        </div>
        <span class="mini">{{ filtered().length }} contas</span>
      </div>

      @if (state().kind === 'loading') {
        <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
      }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar contas</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (filtered().length === 0) {
          @if (query().trim()) {
            <div style="text-align:center; padding:18px"><p class="mini">Nenhuma conta corresponde aos filtros.</p><button class="btn sm" type="button" (click)="query.set('')">Limpar filtros</button></div>
          } @else {
            <p class="mini" style="text-align:center; padding:18px">Nenhuma conta encontrada. Clique em <b>Nova Conta</b> para criar a primeira.</p>
          }
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Designação</th><th>Classe</th><th>Tipo</th><th>Saldo Normal</th><th>Estado</th><th></th></tr></thead>
              <tbody>
                @for (c of filtered(); track c.id) {
                  <tr (click)="selected.set(c)" [style.background]="selected()?.id === c.id ? 'var(--blue-soft)' : ''" class="clickable">
                    <td><b>{{ c.code }}</b></td>
                    <td>{{ c.name }}</td>
                    <td>{{ c.classNumber ?? '-' }}</td>
                    <td><span class="badge blue">{{ c.type ?? '-' }}</span></td>
                    <td>{{ c.normalBalance ?? '-' }}</td>
                    <td><span class="badge" [class]="c.status === 1 ? 'green' : 'gray'">{{ c.status === 1 ? 'Activa' : 'Inactiva' }}</span></td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end">
                        @if (canUpdate()) {
                          <button class="btn sm" type="button" (click)="openEdit(c); $event.stopPropagation()"><i class="fa-solid fa-pen"></i></button>
                        }
                        @if (canDelete()) {
                          <button class="btn sm danger" type="button" (click)="deleteTarget.set(c); $event.stopPropagation()"><i class="fa-solid fa-trash"></i></button>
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

    @if (selected(); as acc) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head">
          <h3><i class="fa-solid fa-circle-info"></i> {{ acc.code }} - {{ acc.name }}</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap">
            @if (canUpdate()) { <button class="btn sm" type="button" (click)="openEdit(acc)"><i class="fa-solid fa-pen"></i> Editar</button> }
            <button class="btn sm" type="button" (click)="selected.set(null)">Fechar</button>
          </div>
        </div>
        <div class="tabs">
          <button class="tab" [class.active]="tab() === 'resumo'" type="button" (click)="tab.set('resumo')">Resumo</button>
          <button class="tab" [class.active]="tab() === 'movimentos'" type="button" (click)="tab.set('movimentos')">Movimentos</button>
          <button class="tab" [class.active]="tab() === 'regras'" type="button" (click)="tab.set('regras')">Regras</button>
        </div>

        @if (tab() === 'resumo') {
          <div class="detail-grid">
            <div class="detail-item"><div class="mini">Código</div><b>{{ acc.code }}</b></div>
            <div class="detail-item"><div class="mini">Classe</div><b>{{ acc.classNumber ?? '-' }}</b></div>
            <div class="detail-item"><div class="mini">Tipo</div><b>{{ acc.type ?? '-' }}</b></div>
            <div class="detail-item"><div class="mini">Saldo Normal</div><b>{{ acc.normalBalance ?? '-' }}</b></div>
            <div class="detail-item"><div class="mini">Plano de Contas</div><b>{{ acc.idChartOfAccount ?? '-' }}</b></div>
            <div class="detail-item"><div class="mini">Criada em</div><b>{{ acc.createdAt }}</b></div>
            <div class="detail-item"><div class="mini">Estado</div><span class="badge" [class]="acc.status === 1 ? 'green' : 'gray'">{{ acc.status === 1 ? 'Activa' : 'Inactiva' }}</span></div>
          </div>
          @if (acc.mainExamples) {
            <div style="margin-top:8px"><div class="mini" style="font-weight:700">Exemplos</div><p class="mini">{{ acc.mainExamples }}</p></div>
          }
        }

        @if (tab() === 'movimentos') {
          <div class="alert-item" style="border-color:var(--blue); background:var(--blue-soft)">
            <div class="ai-icon blue"><i class="fa-solid fa-chart-line"></i></div>
            <div>
              <h4>Movimentos por conta</h4>
              <p>Consulte os movimentos detalhados desta conta nos relatórios de contabilidade.</p>
            </div>
            <a class="btn sm" href="/reporting/accounting/account-movements">Ver movimentos</a>
          </div>
        }

        @if (tab() === 'regras') {
          <div class="grid-2">
            <div><div class="mini" style="font-weight:700">Quando Debitar</div><p class="mini">{{ acc.whenToDebit ?? '-' }}</p></div>
            <div><div class="mini" style="font-weight:700">Quando Creditar</div><p class="mini">{{ acc.whenToCredit ?? '-' }}</p></div>
            <div><div class="mini" style="font-weight:700">Regra Débito</div><p class="mini">{{ acc.debitRule ?? '-' }}</p></div>
            <div><div class="mini" style="font-weight:700">Regra Crédito</div><p class="mini">{{ acc.creditRule ?? '-' }}</p></div>
            <div><div class="mini" style="font-weight:700">Contrapartidas débito</div><p class="mini">{{ acc.typicalCounterpartsDebit ?? '-' }}</p></div>
            <div><div class="mini" style="font-weight:700">Contrapartidas crédito</div><p class="mini">{{ acc.typicalCounterpartsCredit ?? '-' }}</p></div>
          </div>
          @if (acc.mainExamples) { <div style="margin-top:12px"><div class="mini" style="font-weight:700">Exemplos</div><p class="mini">{{ acc.mainExamples }}</p></div> }
        }
      </div>
    }

    @if (showForm) {
      <div class="modal-backdrop" (click)="showForm = false">
        <div class="modal wide" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3><i class="fa-solid fa-{{ editing() ? 'pen' : 'plus' }}"></i> {{ editing() ? 'Editar Conta' : 'Nova Conta' }}</h3>
            <button class="modal-close" type="button" (click)="showForm = false"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
                <div><h4>Erro</h4><p>{{ formError()! }}</p></div>
              </div>
            }
            <div class="form-row three">
              <div class="form-group"><label>Código <span class="req">*</span></label><input type="text" [value]="form().code" (input)="patch({ code: val($event) })" placeholder="11.5" /></div>
              <div class="form-group"><label>Designação <span class="req">*</span></label><input type="text" [value]="form().name" (input)="patch({ name: val($event) })" placeholder="Equipamento administrativo" /></div>
              <div class="form-group"><label>Classe</label><input type="text" [value]="form().classNumber" (input)="patch({ classNumber: val($event) })" placeholder="1" /></div>
            </div>
            <div class="form-row three">
              <div class="form-group"><label>Tipo</label>
                <select [value]="form().type" (change)="patch({ type: selectVal($event) })">
                  <option value="" [selected]="form().type === ''">-</option>
                  @if (form().type && !standardTypes.includes(form().type)) { <option [value]="form().type" [selected]="true">{{ form().type }}</option> }
                  @for (t of standardTypes; track t) { <option [value]="t" [selected]="form().type === t">{{ t }}</option> }
                </select>
              </div>
              <div class="form-group"><label>Saldo Normal</label>
                <select [value]="form().normalBalance" (change)="patch({ normalBalance: selectVal($event) })">
                  <option value="" [selected]="form().normalBalance === ''">-</option>
                  @if (form().normalBalance && !standardBalances.includes(form().normalBalance)) { <option [value]="form().normalBalance" [selected]="true">{{ form().normalBalance }}</option> }
                  @for (b of standardBalances; track b) { <option [value]="b" [selected]="form().normalBalance === b">{{ b }}</option> }
                </select>
              </div>
              <div class="form-group"><label>Plano de Contas</label>
                <select [value]="form().idChartOfAccount ?? ''" (change)="patch({ idChartOfAccount: numValSelect($event) })" [disabled]="!!editing()">
                  <option value="" [selected]="form().idChartOfAccount === null">-</option>
                  @for (ch of charts(); track ch.id) { <option [value]="ch.id" [selected]="ch.id === form().idChartOfAccount">{{ ch.name }}</option> }
                </select>
                @if (editing()) { <span class="mini">O plano não pode ser alterado após criação.</span> }
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Quando Debitar</label><input type="text" [value]="form().whenToDebit" (input)="patch({ whenToDebit: val($event) })" /></div>
              <div class="form-group"><label>Quando Creditar</label><input type="text" [value]="form().whenToCredit" (input)="patch({ whenToCredit: val($event) })" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Regra Débito</label><input type="text" [value]="form().debitRule" (input)="patch({ debitRule: val($event) })" /></div>
              <div class="form-group"><label>Regra Crédito</label><input type="text" [value]="form().creditRule" (input)="patch({ creditRule: val($event) })" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Contrapartidas débito</label><input type="text" [value]="form().typicalCounterpartsDebit" (input)="patch({ typicalCounterpartsDebit: val($event) })" /></div>
              <div class="form-group"><label>Contrapartidas crédito</label><input type="text" [value]="form().typicalCounterpartsCredit" (input)="patch({ typicalCounterpartsCredit: val($event) })" /></div>
            </div>
            <div class="form-group"><label>Exemplos</label><input type="text" [value]="form().mainExamples" (input)="patch({ mainExamples: val($event) })" /></div>
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="showForm = false">Cancelar</button>
            <button class="btn primary" type="button" (click)="save()" [disabled]="!form().code.trim() || !form().name.trim() || saving()">{{ saving() ? 'A guardar...' : (editing() ? 'Guardar' : 'Criar') }}</button>
          </div>
        </div>
      </div>
    }

    @if (deleteTarget(); as target) {
      <div class="modal-backdrop" (click)="deleteTarget.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Eliminar conta</h3><button class="modal-close" type="button" (click)="deleteTarget.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-trash"></i></div>
            <p>Eliminar a conta <b>{{ target.code }} - {{ target.name }}</b>?</p>
            <p class="mini" style="margin-top:6px">Contas usadas em movimentos confirmados não podem ser eliminadas.</p>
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
export class ContasPage implements OnInit {
  private readonly api = inject(AccountsApiService);
  private readonly chartsApi = inject(ChartOfAccountsApiService);
  private readonly perms = inject(PermissionService);
  private readonly notify = inject(NotificationService);

  readonly standardTypes: readonly string[] = ['ACTIVO', 'PASSIVO', 'CAPITAL', 'RECEITA', 'DESPESA'];
  readonly standardBalances: readonly string[] = ['DEBIT', 'CREDIT'];

  query = signal<string>('');
  state = signal<LoadState<readonly BackendAccount[]>>({ kind: 'loading' });
  charts = signal<readonly ChartOfAccounts[]>([]);
  selected = signal<BackendAccount | null>(null);
  tab = signal<'resumo' | 'movimentos' | 'regras'>('resumo');

  showForm = false;
  editing = signal<BackendAccount | null>(null);
  form = signal<AccountFormState>({ ...EMPTY_FORM });
  saving = signal<boolean>(false);
  formError = signal<string | null>(null);
  deleteTarget = signal<BackendAccount | null>(null);
  deleting = signal<boolean>(false);

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canDelete = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_DELETE'));

  filtered = computed<readonly BackendAccount[]>(() => {
    const s = this.state();
    if (s.kind !== 'success') return [];
    const q = this.query().toLowerCase().trim();
    if (!q) return s.data;
    return s.data.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
  });

  ngOnInit(): void {
    this.reload();
    this.chartsApi.list().subscribe({
      next: (data) => this.charts.set(data),
      error: () => this.charts.set([]),
    });
  }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  openCreate(): void {
    const charts = this.charts();
    const preferred = charts.find((c) => c.selected === 1) ?? charts[0] ?? null;
    this.editing.set(null);
    this.form.set({ ...EMPTY_FORM, idChartOfAccount: preferred ? preferred.id : null });
    this.formError.set(null);
    this.showForm = true;
  }

  openEdit(account: BackendAccount): void {
    this.editing.set(account);
    this.form.set({
      code: account.code,
      name: account.name,
      classNumber: account.classNumber ?? '',
      type: account.type ?? '',
      normalBalance: account.normalBalance ?? '',
      debitRule: account.debitRule ?? '',
      creditRule: account.creditRule ?? '',
      whenToDebit: account.whenToDebit ?? '',
      whenToCredit: account.whenToCredit ?? '',
      typicalCounterpartsDebit: account.typicalCounterpartsDebit ?? '',
      typicalCounterpartsCredit: account.typicalCounterpartsCredit ?? '',
      mainExamples: account.mainExamples ?? '',
      idChartOfAccount: account.idChartOfAccount ?? null,
    });
    this.formError.set(null);
    this.showForm = true;
  }

  patch(partial: Partial<AccountFormState>): void {
    this.form.update((current) => ({ ...current, ...partial }));
  }

  save(): void {
    const f = this.form();
    if (!f.code.trim() || !f.name.trim()) return;
    this.saving.set(true);
    this.formError.set(null);
    const optional = (value: string): string | undefined => value.trim() || undefined;
    const editing = this.editing();

    if (editing) {
      const payload: UpdateAccountRequest = {
        code: f.code.trim(),
        name: f.name.trim(),
        classNumber: optional(f.classNumber),
        type: optional(f.type),
        normalBalance: optional(f.normalBalance),
        debitRule: optional(f.debitRule),
        creditRule: optional(f.creditRule),
        whenToDebit: optional(f.whenToDebit),
        whenToCredit: optional(f.whenToCredit),
        typicalCounterpartsDebit: optional(f.typicalCounterpartsDebit),
        typicalCounterpartsCredit: optional(f.typicalCounterpartsCredit),
        mainExamples: optional(f.mainExamples),
      };
      this.api.update(editing.id, payload).subscribe({
        next: (updated) => this.onSaved(updated, false),
        error: (err: unknown) => this.onSaveError(err),
      });
      return;
    }

    const payload: CreateAccountRequest = {
      code: f.code.trim(),
      name: f.name.trim(),
      classNumber: optional(f.classNumber),
      type: optional(f.type),
      normalBalance: optional(f.normalBalance),
      debitRule: optional(f.debitRule),
      creditRule: optional(f.creditRule),
      whenToDebit: optional(f.whenToDebit),
      whenToCredit: optional(f.whenToCredit),
      typicalCounterpartsDebit: optional(f.typicalCounterpartsDebit),
      typicalCounterpartsCredit: optional(f.typicalCounterpartsCredit),
      mainExamples: optional(f.mainExamples),
      idChartOfAccount: f.idChartOfAccount ?? undefined,
    };
    this.api.create(payload).subscribe({
      next: (created) => this.onSaved(created, true),
      error: (err: unknown) => this.onSaveError(err),
    });
  }

  private onSaved(saved: BackendAccount, isNew: boolean): void {
    this.saving.set(false);
    this.showForm = false;
    this.selected.set(saved);
    this.tab.set('resumo');
    this.notify.show('success', isNew ? 'Conta criada' : 'Conta actualizada', `${saved.code} · ${saved.name}`);
    this.reload();
  }

  private onSaveError(err: unknown): void {
    this.saving.set(false);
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
        if (this.selected()?.id === target.id) this.selected.set(null);
        this.notify.show('success', 'Conta eliminada', `${target.code} · ${target.name}`);
        this.reload();
      },
      error: (err: unknown) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notify.show('error', 'Erro ao eliminar conta', this.messageOf(err));
      },
    });
  }

  val(event: Event): string { return (event.target as HTMLInputElement).value; }
  selectVal(event: Event): string { return (event.target as HTMLSelectElement).value; }

  numValSelect(event: Event): number | null {
    const raw = (event.target as HTMLSelectElement).value;
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    return 'Erro ao processar conta.';
  }
}
