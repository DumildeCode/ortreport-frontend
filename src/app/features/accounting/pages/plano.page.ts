import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AccountsApiService } from '../services/accounts-api.service';
import { ChartOfAccountsApiService } from '../services/chart-of-accounts-api.service';
import { AccountTreeComponent } from '../components/account-tree/account-tree.component';
import { PermissionService } from '../../../core/services/permission.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { NotificationService } from '../../../core/services/notification.service';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import type { BackendAccount, CreateAccountRequest } from '../models/account-backend.model';
import type { ChartOfAccounts, UpdateChartOfAccountsRequest } from '../models/chart-of-accounts.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-plano-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule, AccountTreeComponent],
  template: `
    <app-page-header title="Plano de Contas" moduleLabel="Contabilidade" description="Plano Geral de Contabilidade (PGC Angola)" />

    <div class="kpis">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-sitemap"></i></div><div class="label">Total de Contas</div><div class="value">{{ totalContasLabel() }}</div></div>
      <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Contas Activas</div><div class="value">{{ activasLabel() }}</div></div>
      <div class="kpi a"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Planos</div><div class="value">{{ chartsCountLabel() }}</div></div>
      <div class="kpi v"><div class="icon"><i class="fa-solid fa-layer-group"></i></div><div class="label">Classes</div><div class="value">{{ classesLabel() }}</div></div>
    </div>

    <!-- Plano selector -->
    <div class="card" style="padding:12px; display:flex; gap:10px; align-items:center; flex-wrap:wrap">
      <span class="mini" style="font-weight:700">Plano activo:</span>
      @if (chartState().kind === 'loading') { <span class="skeleton" style="width:120px; height:16px"></span> }
      @if (chartState().kind === 'success') {
        @if (chartState().data!.length === 0) {
          <span class="badge amber">Nenhum plano criado</span>
        } @else {
          <select [value]="selectedChartId() ?? ''" (change)="onSelectChart($event)" style="padding:6px 10px; border:1px solid var(--border); border-radius:8px; max-width:100%">
            @for (c of chartState().data; track c.id) {
              <option [value]="c.id" [selected]="c.id === selectedChartId()">{{ c.name }}{{ c.selected === 1 ? ' · seleccionado' : '' }}</option>
            }
          </select>
          @if (selectedChart()) {
            <span class="badge blue">ID {{ selectedChartId() }}</span>
          }
        }
      }
      @if (chartState().kind === 'error') {
        <span class="badge red">{{ chartState().message! }}</span>
        <button class="btn sm" type="button" (click)="loadCharts()">Tentar novamente</button>
      }
      <div style="margin-left:auto; display:flex; gap:8px; flex-wrap:wrap">
        @if (selectedChart() && canUpdate()) {
          <button class="btn sm" type="button" (click)="openEditChart(selectedChart()!)"><i class="fa-solid fa-pen"></i> Editar Plano</button>
        }
        @if (selectedChart() && canDelete()) {
          <button class="btn sm danger" type="button" (click)="deleteChartTarget.set(selectedChart()!)"><i class="fa-solid fa-trash"></i></button>
        }
        @if (canWrite()) {
          <button class="btn sm" type="button" (click)="openCreateChart()"><i class="fa-solid fa-plus"></i> Novo Plano</button>
          <button class="btn sm primary" type="button" (click)="openCreateAccount()"><i class="fa-solid fa-plus"></i> Nova Conta</button>
        }
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-sitemap"></i> Plano de Contas</h3>
        <div style="display:flex; gap:8px; align-items:center">
          <button class="btn sm" type="button" (click)="viewMode.set(viewMode() === 'tree' ? 'table' : 'tree')"><i class="fa-solid" [class.fa-list]="viewMode() === 'tree'" [class.fa-sitemap]="viewMode() === 'table'"></i> {{ viewMode() === 'tree' ? 'Tabela' : 'Árvore' }}</button>
        </div>
      </div>
      <div class="filter-bar">
        <div class="search-input">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Pesquisar por código ou designação..." [value]="query()" (input)="onQuery($event)" />
        </div>
        <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
      </div>

      @if (accountsState().kind === 'loading') {
        <div class="skeleton sk-line" style="height:16px"></div><div class="skeleton sk-line" style="height:16px"></div><div class="skeleton sk-line" style="height:16px"></div>
      }
      @if (accountsState().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar as contas</h4><p>{{ accountsState().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (accountsState().kind === 'success') {
        @if (filtered().length === 0) {
          @if (query().trim()) {
            <div style="text-align:center; padding:18px"><p class="mini">Nenhuma conta corresponde aos filtros.</p><button class="btn sm" type="button" (click)="query.set('')">Limpar filtros</button></div>
          } @else {
            <div style="text-align:center; padding:18px"><p class="mini">Nenhuma conta encontrada.</p></div>
          }
        } @else {
          @if (viewMode() === 'tree') {
            <app-account-tree [accounts]="filtered()" [selectedId]="selectedAccount()?.id ?? null" (select)="selectedAccount.set($event)" />
          } @else {
            <div class="table-wrap">
              <table>
                <thead><tr><th>Código</th><th>Designação</th><th>Classe</th><th>Tipo</th><th>Saldo Normal</th><th>Estado</th></tr></thead>
                <tbody>
                  @for (c of filtered(); track c.id) {
                    <tr (click)="selectedAccount.set(c)" [class.clickable]="true" [style.background]="selectedAccount()?.id === c.id ? 'var(--blue-soft)' : ''">
                      <td><b>{{ c.code }}</b></td>
                      <td>{{ c.name }}</td>
                      <td>{{ c.classNumber ?? '-' }}</td>
                      <td><span class="badge blue">{{ c.type ?? '-' }}</span></td>
                      <td>{{ c.normalBalance ?? '-' }}</td>
                      <td><span class="badge" [class]="c.status === 1 ? 'green' : 'gray'">{{ c.status === 1 ? 'Activa' : 'Inactiva' }}</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      }
    </div>

    @if (selectedAccount(); as acc) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head">
          <h3><i class="fa-solid fa-circle-info"></i> Detalhe - {{ acc.code }} · {{ acc.name }}</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap">
            <a class="btn sm" href="/accounting/contas">Gerir em Contas</a>
            <button class="btn sm" type="button" (click)="selectedAccount.set(null)">Fechar</button>
          </div>
        </div>
        <div class="detail-grid">
          <div class="detail-item"><div class="mini">Código</div><b>{{ acc.code }}</b></div>
          <div class="detail-item"><div class="mini">Classe</div><b>{{ acc.classNumber ?? '-' }}</b></div>
          <div class="detail-item"><div class="mini">Tipo</div><b>{{ acc.type ?? '-' }}</b></div>
          <div class="detail-item"><div class="mini">Saldo Normal</div><b>{{ acc.normalBalance ?? '-' }}</b></div>
          <div class="detail-item"><div class="mini">Plano de Contas</div><b>{{ acc.idChartOfAccount ?? '-' }}</b></div>
          <div class="detail-item"><div class="mini">Estado</div><span class="badge" [class]="acc.status === 1 ? 'green' : 'gray'">{{ acc.status === 1 ? 'Activa' : 'Inactiva' }}</span></div>
        </div>
        @if (acc.debitRule || acc.creditRule) {
          <div class="grid-2">
            <div><div class="mini" style="font-weight:700">Regra de Débito</div><p class="mini">{{ acc.debitRule ?? '-' }}</p></div>
            <div><div class="mini" style="font-weight:700">Regra de Crédito</div><p class="mini">{{ acc.creditRule ?? '-' }}</p></div>
          </div>
        }
        @if (acc.whenToDebit || acc.whenToCredit) {
          <div class="grid-2" style="margin-top:12px">
            <div><div class="mini" style="font-weight:700">Quando Debitar</div><p class="mini">{{ acc.whenToDebit ?? '-' }}</p></div>
            <div><div class="mini" style="font-weight:700">Quando Creditar</div><p class="mini">{{ acc.whenToCredit ?? '-' }}</p></div>
          </div>
        }
        @if (acc.mainExamples) {
          <div style="margin-top:12px"><div class="mini" style="font-weight:700">Exemplos</div><p class="mini">{{ acc.mainExamples }}</p></div>
        }
      </div>
    }

    @if (showChartModal) {
      <div class="modal-backdrop" (click)="showChartModal = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-sitemap"></i> {{ chartEditing() ? 'Editar Plano de Contas' : 'Novo Plano de Contas' }}</h3><button class="modal-close" type="button" (click)="showChartModal = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            @if (chartFormError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ chartFormError()! }}</p></div>
              </div>
            }
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="chartName()" (input)="chartName.set(inputValue($event))" placeholder="PGC 2026" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="chartDesc()" (input)="chartDesc.set(inputValue($event))" placeholder="Plano Geral" /></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showChartModal = false">Cancelar</button><button class="btn primary" type="button" (click)="saveChart()" [disabled]="!chartName().trim() || chartSaving()">{{ chartSaving() ? 'A guardar...' : (chartEditing() ? 'Guardar' : 'Criar') }}</button></div>
        </div>
      </div>
    }

    @if (showAccountModal) {
      <div class="modal-backdrop" (click)="showAccountModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-plus"></i> Nova Conta</h3><button class="modal-close" type="button" (click)="showAccountModal = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            @if (accountFormError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ accountFormError()! }}</p></div>
              </div>
            }
            <div class="form-row">
              <div class="form-group"><label>Código <span class="req">*</span></label><input type="text" [value]="newAccCode()" (input)="newAccCode.set(inputValue($event))" placeholder="11.5" /></div>
              <div class="form-group"><label>Classe</label><input type="text" [value]="newAccClass()" (input)="newAccClass.set(inputValue($event))" placeholder="1" /></div>
            </div>
            <div class="form-group"><label>Designação <span class="req">*</span></label><input type="text" [value]="newAccName()" (input)="newAccName.set(inputValue($event))" placeholder="Equipamento administrativo" /></div>
            <div class="form-row">
              <div class="form-group"><label>Tipo</label><select [value]="newAccType()" (change)="newAccType.set(selectValue($event))"><option value="">-</option><option>ACTIVO</option><option>PASSIVO</option><option>CAPITAL</option><option>RECEITA</option><option>DESPESA</option></select></div>
              <div class="form-group"><label>Saldo Normal</label><select [value]="newAccNormal()" (change)="newAccNormal.set(selectValue($event))"><option value="">-</option><option>DEBIT</option><option>CREDIT</option></select></div>
            </div>
            <p class="mini">A conta será associada ao plano activo {{ selectedChart()?.name ?? '-' }}.</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showAccountModal = false">Cancelar</button><button class="btn primary" type="button" (click)="createAccount()" [disabled]="!newAccCode().trim() || !newAccName().trim() || creatingAccount()">{{ creatingAccount() ? 'A guardar...' : 'Criar' }}</button></div>
        </div>
      </div>
    }

    @if (deleteChartTarget(); as target) {
      <div class="modal-backdrop" (click)="deleteChartTarget.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Eliminar plano de contas</h3><button class="modal-close" type="button" (click)="deleteChartTarget.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-trash"></i></div>
            <p>Eliminar o plano <b>{{ target.name }}</b>?</p>
            <p class="mini" style="margin-top:6px">Planos com contas associadas podem não ser eliminados.</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="deleteChartTarget.set(null)">Cancelar</button><button class="btn danger" type="button" (click)="doDeleteChart()" [disabled]="deletingChart()">{{ deletingChart() ? 'A eliminar...' : 'Eliminar' }}</button></div>
        </div>
      </div>
    }
  `,
})
export class PlanoPage implements OnInit {
  private readonly accountsApi = inject(AccountsApiService);
  private readonly chartsApi = inject(ChartOfAccountsApiService);
  private readonly perms = inject(PermissionService);
  private readonly companyCtx = inject(CompanyContextService);
  private readonly notify = inject(NotificationService);

  query = signal<string>('');
  private queryDebounce: ReturnType<typeof setTimeout> | null = null;
  viewMode = signal<'tree' | 'table'>('table');
  selectedAccount = signal<BackendAccount | null>(null);

  accountsState = signal<LoadState<readonly BackendAccount[]>>({ kind: 'loading' });
  chartState = signal<LoadState<readonly ChartOfAccounts[]>>({ kind: 'loading' });
  selectedChartId = signal<number | null>(null);

  showChartModal = false;
  chartEditing = signal<ChartOfAccounts | null>(null);
  chartName = signal<string>('');
  chartDesc = signal<string>('');
  chartSaving = signal<boolean>(false);
  chartFormError = signal<string | null>(null);
  deleteChartTarget = signal<ChartOfAccounts | null>(null);
  deletingChart = signal<boolean>(false);

  showAccountModal = false;
  newAccCode = signal<string>('');
  newAccName = signal<string>('');
  newAccClass = signal<string>('');
  newAccType = signal<string>('');
  newAccNormal = signal<string>('');
  creatingAccount = signal<boolean>(false);
  accountFormError = signal<string | null>(null);

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canDelete = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_DELETE'));

  selectedChart = computed<ChartOfAccounts | null>(() => {
    const s = this.chartState();
    if (s.kind !== 'success') return null;
    const id = this.selectedChartId();
    if (id === null) return null;
    return s.data.find((c) => c.id === id) ?? null;
  });

  filtered = computed<readonly BackendAccount[]>(() => {
    const s = this.accountsState();
    if (s.kind !== 'success') return [];
    const q = this.query().toLowerCase().trim();
    if (!q) return s.data;
    return s.data.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
  });

  totalContasLabel = computed<string>(() => {
    const s = this.accountsState();
    return s.kind === 'success' ? String(s.data.length) : '-';
  });

  activasLabel = computed<string>(() => {
    const s = this.accountsState();
    if (s.kind !== 'success') return '-';
    return String(s.data.filter((c) => c.status === 1).length);
  });

  chartsCountLabel = computed<string>(() => {
    const s = this.chartState();
    return s.kind === 'success' ? String(s.data.length) : '-';
  });

  classesLabel = computed<string>(() => {
    const s = this.accountsState();
    if (s.kind !== 'success') return '-';
    const set = new Set(s.data.map((c) => c.classNumber ?? c.code.charAt(0) ?? '?'));
    return String(set.size || 8);
  });

  ngOnInit(): void {
    this.reload();
    this.loadCharts();
  }

  reload(): void {
    this.accountsState.set({ kind: 'loading' });
    this.accountsApi.list().subscribe({
      next: (data) => this.accountsState.set({ kind: 'success', data }),
      error: (err: unknown) => this.accountsState.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  loadCharts(): void {
    this.chartState.set({ kind: 'loading' });
    this.chartsApi.list().subscribe({
      next: (data) => {
        this.chartState.set({ kind: 'success', data });
        const current = this.selectedChartId();
        const keep = current !== null ? data.find((c) => c.id === current) ?? null : null;
        const sel = keep ?? data.find((c) => c.selected === 1) ?? data[0] ?? null;
        this.selectedChartId.set(sel ? sel.id : null);
      },
      error: (err: unknown) => this.chartState.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    const v = target.value;
    if (this.queryDebounce) clearTimeout(this.queryDebounce);
    this.queryDebounce = setTimeout(() => this.query.set(v), 320);
    if (!v) this.query.set('');
  }

  onSelectChart(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const id = Number(target.value);
    if (!Number.isFinite(id)) return;
    this.selectedChartId.set(id);
    this.chartsApi.select(id).subscribe({
      next: () => {
        this.notify.show('success', 'Plano seleccionado', 'O plano de contas activo foi actualizado.');
        this.loadCharts();
      },
      error: (err: unknown) => {
        this.notify.show('error', 'Erro ao seleccionar plano', this.messageOf(err));
      },
    });
  }

  openCreateChart(): void {
    this.chartEditing.set(null);
    this.chartName.set('');
    this.chartDesc.set('');
    this.chartFormError.set(null);
    this.showChartModal = true;
  }

  openEditChart(chart: ChartOfAccounts): void {
    this.chartEditing.set(chart);
    this.chartName.set(chart.name);
    this.chartDesc.set(chart.description ?? '');
    this.chartFormError.set(null);
    this.showChartModal = true;
  }

  saveChart(): void {
    const name = this.chartName().trim();
    if (!name) return;
    const description = this.chartDesc().trim() || undefined;
    this.chartSaving.set(true);
    this.chartFormError.set(null);
    const editing = this.chartEditing();
    if (editing) {
      const payload: UpdateChartOfAccountsRequest = { name, description };
      this.chartsApi.update(editing.id, payload).subscribe({
        next: (updated) => this.onChartSaved(updated, false),
        error: (err: unknown) => this.onChartError(err),
      });
      return;
    }
    const rawCompanyId = this.companyCtx.activeCompany()?.id;
    const companyId = rawCompanyId !== undefined ? Number(rawCompanyId) : Number.NaN;
    this.chartsApi.create({ name, description, idCompany: Number.isFinite(companyId) ? companyId : undefined }).subscribe({
      next: (created) => this.onChartSaved(created, true),
      error: (err: unknown) => this.onChartError(err),
    });
  }

  private onChartSaved(saved: ChartOfAccounts, isNew: boolean): void {
    this.chartSaving.set(false);
    this.showChartModal = false;
    this.notify.show('success', isNew ? 'Plano criado' : 'Plano actualizado', saved.name);
    this.loadCharts();
  }

  private onChartError(err: unknown): void {
    this.chartSaving.set(false);
    this.chartFormError.set(this.messageOf(err));
  }

  doDeleteChart(): void {
    const target = this.deleteChartTarget();
    if (!target) return;
    this.deletingChart.set(true);
    this.chartsApi.delete(target.id).subscribe({
      next: () => {
        this.deletingChart.set(false);
        this.deleteChartTarget.set(null);
        this.selectedChartId.set(null);
        this.notify.show('success', 'Plano eliminado', target.name);
        this.loadCharts();
      },
      error: (err: unknown) => {
        this.deletingChart.set(false);
        this.deleteChartTarget.set(null);
        this.notify.show('error', 'Erro ao eliminar plano', this.messageOf(err));
      },
    });
  }

  openCreateAccount(): void {
    this.newAccCode.set('');
    this.newAccName.set('');
    this.newAccClass.set('');
    this.newAccType.set('');
    this.newAccNormal.set('');
    this.accountFormError.set(null);
    this.showAccountModal = true;
  }

  createAccount(): void {
    const code = this.newAccCode().trim();
    const name = this.newAccName().trim();
    if (!code || !name) return;
    this.creatingAccount.set(true);
    this.accountFormError.set(null);
    const payload: CreateAccountRequest = {
      code,
      name,
      classNumber: this.newAccClass().trim() || undefined,
      type: this.newAccType().trim() || undefined,
      normalBalance: this.newAccNormal().trim() || undefined,
      idChartOfAccount: this.selectedChartId() ?? undefined,
    };
    this.accountsApi.create(payload).subscribe({
      next: (created) => {
        this.creatingAccount.set(false);
        this.showAccountModal = false;
        this.selectedAccount.set(created);
        this.notify.show('success', 'Conta criada', `${created.code} · ${created.name}`);
        this.reload();
      },
      error: (err: unknown) => {
        this.creatingAccount.set(false);
        this.accountFormError.set(this.messageOf(err));
      },
    });
  }

  inputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  selectValue(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    return 'Erro ao processar dados.';
  }
}
