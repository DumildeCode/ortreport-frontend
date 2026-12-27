import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AccountsApiService } from '../services/accounts-api.service';
import { ChartOfAccountsApiService } from '../services/chart-of-accounts-api.service';
import { AccountTreeComponent } from '../components/account-tree/account-tree.component';
import { PermissionService } from '../../../core/services/permission.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import type { BackendAccount } from '../models/account-backend.model';
import type { ChartOfAccounts } from '../models/chart-of-accounts.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-plano-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule, AccountTreeComponent],
  template: `
    <app-page-header title="Plano de Contas" moduleLabel="Contabilidade" description="Plano Geral de Contabilidade (PGC Angola)" />

    <div class="kpis">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-sitemap"></i></div><div class="label">Total de Contas</div><div class="value">{{ totalContasLabel() }}</div></div>
      <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Contas Activas</div><div class="value">{{ activasLabel() }}</div></div>
      <div class="kpi a"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Sem Movimento</div><div class="value">—</div></div>
      <div class="kpi v"><div class="icon"><i class="fa-solid fa-layer-group"></i></div><div class="label">Classes</div><div class="value">{{ classesLabel() }}</div></div>
    </div>

    <!-- Plano selector -->
    <div class="card" style="padding:12px; display:flex; gap:10px; align-items:center; flex-wrap:wrap">
      <span class="mini" style="font-weight:700">Plano activo:</span>
      @if (chartState().kind === 'loading') { <span class="skeleton" style="width:120px; height:16px"></span> }
      @if (chartState().kind === 'success') {
        <select [value]="selectedChartId()" (change)="onSelectChart($event)" style="padding:6px 10px; border:1px solid var(--border); border-radius:8px">
          @for (c of chartState().data; track c.id) {
            <option [value]="c.id" [selected]="c.id === selectedChartId()">{{ c.name }} {{ c.selected===1 ? '• seleccionado' : '' }}</option>
          }
        </select>
        @if (selectedChartId()) {
          <span class="badge blue">ID {{ selectedChartId() }}</span>
        }
      }
      @if (chartState().kind === 'error') {
        <span class="badge red">{{ chartState().message! }}</span>
        <button class="btn sm" type="button" (click)="loadCharts()">Tentar novamente</button>
      }
      <div style="margin-left:auto; display:flex; gap:8px">
        @if (canWrite()) {
          <button class="btn sm" type="button" (click)="showCreateChart = true">Novo Plano</button>
          <button class="btn sm primary" type="button" (click)="showCreateAccount = true"><i class="fa-solid fa-plus"></i> Nova Conta</button>
        }
      </div>
    </div>

    @if (showCreateChart) {
      <div class="modal-backdrop" (click)="showCreateChart=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-sitemap"></i> Novo Plano de Contas</h3><button class="modal-close" type="button" (click)="showCreateChart=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="newChartName()" (input)="newChartName.set(inputValue($event))" placeholder="PGC 2026" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="newChartDesc()" (input)="newChartDesc.set(inputValue($event))" placeholder="Plano Geral" /></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreateChart=false">Cancelar</button><button class="btn primary" type="button" (click)="createChart()" [disabled]="!newChartName().trim() || creatingChart()">Criar</button></div>
        </div>
      </div>
    }

    @if (showCreateAccount) {
      <div class="modal-backdrop" (click)="showCreateAccount=false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-plus"></i> Nova Conta</h3><button class="modal-close" type="button" (click)="showCreateAccount=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group"><label>Código <span class="req">*</span></label><input type="text" [value]="newAccCode()" (input)="newAccCode.set(inputValue($event))" placeholder="11.5" /></div>
              <div class="form-group"><label>Classe</label><input type="text" [value]="newAccClass()" (input)="newAccClass.set(inputValue($event))" placeholder="1" /></div>
            </div>
            <div class="form-group"><label>Designação <span class="req">*</span></label><input type="text" [value]="newAccName()" (input)="newAccName.set(inputValue($event))" placeholder="Equipamento administrativo" /></div>
            <div class="form-row">
              <div class="form-group"><label>Tipo</label><select [value]="newAccType()" (change)="newAccType.set(selectValue($event))"><option value="">—</option><option>ACTIVO</option><option>PASSIVO</option><option>CAPITAL</option><option>RECEITA</option><option>DESPESA</option></select></div>
              <div class="form-group"><label>Saldo Normal</label><select [value]="newAccNormal()" (change)="newAccNormal.set(selectValue($event))"><option value="">—</option><option>DEBIT</option><option>CREDIT</option></select></div>
            </div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreateAccount=false">Cancelar</button><button class="btn primary" type="button" (click)="createAccount()" [disabled]="!newAccCode().trim() || !newAccName().trim() || creatingAccount()">Criar</button></div>
        </div>
      </div>
    }

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-sitemap"></i> Plano de Contas</h3>
        <div style="display:flex; gap:8px; align-items:center">
          <button class="btn sm" type="button" (click)="viewMode.set(viewMode()==='tree' ? 'table' : 'tree')"><i class="fa-solid" [class.fa-list]="viewMode()==='tree'" [class.fa-sitemap]="viewMode()==='table'"></i> {{ viewMode()==='tree' ? 'Tabela' : 'Árvore' }}</button>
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
                    <tr (click)="selectedAccount.set(c)" [class.clickable]="true" [style.background]="selectedAccount()?.id===c.id ? 'var(--blue-soft)' : ''">
                      <td><b>{{ c.code }}</b></td>
                      <td>{{ c.name }}</td>
                      <td>{{ c.classNumber ?? '—' }}</td>
                      <td><span class="badge blue">{{ c.type ?? '—' }}</span></td>
                      <td>{{ c.normalBalance ?? '—' }}</td>
                      <td><span class="badge" [class]="c.status===1 ? 'green' : 'gray'">{{ c.status===1 ? 'Activa' : 'Inactiva' }}</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      }
    </div>

    @if (selectedAccount()) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head">
          <h3><i class="fa-solid fa-circle-info"></i> Detalhe — {{ selectedAccount()!.code }} · {{ selectedAccount()!.name }}</h3>
          <button class="btn sm" type="button" (click)="selectedAccount.set(null)">Fechar</button>
        </div>
        <div class="detail-grid">
          <div class="detail-item"><div class="mini">Código</div><b>{{ selectedAccount()!.code }}</b></div>
          <div class="detail-item"><div class="mini">Classe</div><b>{{ selectedAccount()!.classNumber ?? '—' }}</b></div>
          <div class="detail-item"><div class="mini">Tipo</div><b>{{ selectedAccount()!.type ?? '—' }}</b></div>
          <div class="detail-item"><div class="mini">Saldo Normal</div><b>{{ selectedAccount()!.normalBalance ?? '—' }}</b></div>
          <div class="detail-item"><div class="mini">Plano de Contas</div><b>{{ selectedAccount()!.idChartOfAccount ?? '—' }}</b></div>
          <div class="detail-item"><div class="mini">Estado</div><span class="badge" [class]="selectedAccount()!.status===1 ? 'green' : 'gray'">{{ selectedAccount()!.status===1 ? 'Activa' : 'Inactiva' }}</span></div>
        </div>
        @if (selectedAccount()!.debitRule || selectedAccount()!.creditRule) {
          <div class="grid-2">
            <div><div class="mini" style="font-weight:700">Regra de Débito</div><p class="mini">{{ selectedAccount()!.debitRule ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Regra de Crédito</div><p class="mini">{{ selectedAccount()!.creditRule ?? '—' }}</p></div>
          </div>
        }
        @if (selectedAccount()!.whenToDebit || selectedAccount()!.whenToCredit) {
          <div class="grid-2" style="margin-top:12px">
            <div><div class="mini" style="font-weight:700">Quando Debitar</div><p class="mini">{{ selectedAccount()!.whenToDebit ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Quando Creditar</div><p class="mini">{{ selectedAccount()!.whenToCredit ?? '—' }}</p></div>
          </div>
        }
        @if (selectedAccount()!.typicalCounterpartsDebit || selectedAccount()!.typicalCounterpartsCredit) {
          <div class="grid-2" style="margin-top:12px">
            <div><div class="mini" style="font-weight:700">Contrapartidas débito</div><p class="mini">{{ selectedAccount()!.typicalCounterpartsDebit ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Contrapartidas crédito</div><p class="mini">{{ selectedAccount()!.typicalCounterpartsCredit ?? '—' }}</p></div>
          </div>
        }
        @if (selectedAccount()!.mainExamples) {
          <div style="margin-top:12px"><div class="mini" style="font-weight:700">Exemplos</div><p class="mini">{{ selectedAccount()!.mainExamples }}</p></div>
        }
      </div>
    }
  `,
})
export class PlanoPage implements OnInit {
  private readonly accountsApi = inject(AccountsApiService);
  private readonly chartsApi = inject(ChartOfAccountsApiService);
  private readonly perms = inject(PermissionService);
  private readonly companyCtx = inject(CompanyContextService);

  query = signal<string>('');
  private queryDebounce: ReturnType<typeof setTimeout> | null = null;
  viewMode = signal<'tree' | 'table'>('table');
  selectedAccount = signal<BackendAccount | null>(null);

  accountsState = signal<LoadState<readonly BackendAccount[]>>({ kind: 'loading' });
  chartState = signal<LoadState<readonly ChartOfAccounts[]>>({ kind: 'loading' });
  selectedChartId = signal<number | null>(null);

  showCreateChart = false;
  showCreateAccount = false;
  newChartName = signal<string>('');
  newChartDesc = signal<string>('');
  newAccCode = signal<string>('');
  newAccName = signal<string>('');
  newAccClass = signal<string>('');
  newAccType = signal<string>('');
  newAccNormal = signal<string>('');
  creatingChart = signal<boolean>(false);
  creatingAccount = signal<boolean>(false);

  filtered = computed<readonly BackendAccount[]>(() => {
    const s = this.accountsState();
    if (s.kind !== 'success') return [];
    const q = this.query().toLowerCase().trim();
    if (!q) return s.data;
    return s.data.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
  });

  totalContasLabel = computed<string>(() => {
    const s = this.accountsState();
    if (s.kind !== 'success') return '—';
    return String(s.data!.length);
  });

  activasLabel = computed<string>(() => {
    const s = this.accountsState();
    if (s.kind !== 'success') return '—';
    return String(s.data.filter((c) => c.status === 1).length);
  });

  classesLabel = computed<string>(() => {
    const s = this.accountsState();
    if (s.kind !== 'success') return '—';
    const set = new Set(s.data.map((c) => c.classNumber ?? c.code.charAt(0) ?? '?'));
    return String(set.size || 8);
  });

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));

  ngOnInit(): void {
    this.reload();
    this.loadCharts();
  }

  reload(): void {
    this.accountsState.set({ kind: 'loading' });
    this.accountsApi.list().subscribe({
      next: (data) => this.accountsState.set({ kind: 'success', data }),
      error: (err: unknown) => this.accountsState.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  loadCharts(): void {
    this.chartState.set({ kind: 'loading' });
    this.chartsApi.list().subscribe({
      next: (data) => {
        this.chartState.set({ kind: 'success', data });
        const sel = data.find((c) => c.selected === 1) ?? data[0] ?? null;
        this.selectedChartId.set(sel ? sel.id : null);
      },
      error: (err: unknown) => this.chartState.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    const v = target.value;
    if (this.queryDebounce) clearTimeout(this.queryDebounce);
    this.queryDebounce = setTimeout(() => this.query.set(v), 320);
    // immediate for empty to clear quickly
    if (!v) this.query.set('');
  }

  onSelectChart(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const id = Number(target.value);
    if (!Number.isFinite(id)) return;
    this.selectedChartId.set(id);
    // seleccionar exige backend; se falhar, mantém selecção local e mostra erro via reload
    this.chartsApi.select(id).subscribe({
      next: () => this.loadCharts(),
      error: (err: unknown) => {
        // mantém feedback visual mesmo sem reload
        this.chartState.set({ kind: 'error', message: this.toMessage(err) });
        setTimeout(() => this.loadCharts(), 1500);
      },
    });
  }

  createChart(): void {
    const name = this.newChartName().trim();
    if (!name) return;
    this.creatingChart.set(true);
    this.chartsApi.create({ name, description: this.newChartDesc().trim() || undefined }).subscribe({
      next: () => {
        this.creatingChart.set(false);
        this.showCreateChart = false;
        this.newChartName.set('');
        this.newChartDesc.set('');
        this.loadCharts();
      },
      error: (err: unknown) => {
        this.creatingChart.set(false);
        this.chartState.set({ kind: 'error', message: this.toMessage(err) });
      },
    });
  }

  createAccount(): void {
    const code = this.newAccCode().trim();
    const name = this.newAccName().trim();
    if (!code || !name) return;
    this.creatingAccount.set(true);
    this.accountsApi.create({
      code,
      name,
      classNumber: this.newAccClass().trim() || undefined,
      type: this.newAccType().trim() || undefined,
      normalBalance: this.newAccNormal().trim() || undefined,
      idChartOfAccount: this.selectedChartId() ?? undefined,
    }).subscribe({
      next: () => {
        this.creatingAccount.set(false);
        this.showCreateAccount = false;
        this.newAccCode.set('');
        this.newAccName.set('');
        this.newAccClass.set('');
        this.reload();
      },
      error: (err: unknown) => {
        this.creatingAccount.set(false);
        this.accountsState.set({ kind: 'error', message: this.toMessage(err) });
      },
    });
  }

  inputValue(event: Event): string {
    const target = event.target as HTMLInputElement;
    return target.value;
  }

  selectValue(event: Event): string {
    const target = event.target as HTMLSelectElement;
    return target.value;
  }

  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    if (typeof err === 'object' && err !== null && 'error' in err) {
      const e = (err as { error: { message?: string } }).error;
      if (e?.message) return e.message;
    }
    return 'Erro ao carregar dados.';
  }
}
