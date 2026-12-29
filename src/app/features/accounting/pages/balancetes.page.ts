import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { BlancetesApiService } from '../services/blancetes-api.service';
import { JobsApiService, AccountingJob } from '../services/jobs-api.service';
import { ExercisesApiService } from '../services/exercises-api.service';
import { JobStatusComponent } from '../components/job-status/job-status.component';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { PermissionService } from '../../../core/services/permission.service';
import { NotificationService } from '../../../core/services/notification.service';
import { SessionService } from '../../../core/services/session.service';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import type { Blancete, BlanceteEquilibrium, BlancetesType } from '../models/blancete.model';
import { isBlanceteDefinitive } from '../models/blancete.model';
import type { Exercise } from '../models/exercise.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

interface BlanceteSummary {
  readonly debit: number;
  readonly credit: number;
  readonly difference: number;
  readonly balanced: boolean;
  readonly lineCount: number;
}

interface JobUiState {
  readonly state: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  readonly title: string;
  readonly message: string;
  readonly jobId: string | null;
}

@Component({
  selector: 'app-balancetes-page',
  standalone: true,
  imports: [PageHeaderComponent, JobStatusComponent],
  template: `
    <app-page-header title="Balancetes" moduleLabel="Contabilidade" description="Balancetes provisórios e definitivos - tipos, geração assíncrona, equilíbrio e drill-down" />

    @if (job()) {
      <app-job-status
        [state]="job()!.state"
        [title]="job()!.title"
        [message]="job()!.message"
        [jobId]="job()!.jobId"
        [retryLabel]="job()!.state === 'FAILED' && lastGenerateTypeId() ? 'Tentar novamente' : null"
        (retry)="retryGenerate()" />
    }

    <div class="grid-3">
      <div class="card" style="text-align:center"><div class="mini">Total Débito</div><div style="font-size:22px; font-weight:800; color:var(--blue); margin-top:6px">{{ equilibriumPreview() ? fmt(equilibriumPreview()!.totalAccumulatedDebit) : '-' }}</div></div>
      <div class="card" style="text-align:center"><div class="mini">Total Crédito</div><div style="font-size:22px; font-weight:800; color:var(--blue); margin-top:6px">{{ equilibriumPreview() ? fmt(equilibriumPreview()!.totalAccumulatedCredit) : '-' }}</div></div>
      <div class="card" style="text-align:center">
        <div class="mini">Equilíbrio</div>
        @if (!equilibriumPreview()) { <div style="font-size:22px; font-weight:800; color:var(--muted); margin-top:6px">-</div> }
        @if (equilibriumPreview() && equilibriumPreview()!.balanced) { <div style="font-size:22px; font-weight:800; color:var(--green); margin-top:6px"><i class="fa-solid fa-circle-check"></i> OK</div> }
        @if (equilibriumPreview() && !equilibriumPreview()!.balanced) { <div style="font-size:22px; font-weight:800; color:var(--red); margin-top:6px"><i class="fa-solid fa-triangle-exclamation"></i> Dif. {{ fmt(equilibriumPreview()!.difference) }}</div> }
      </div>
    </div>

    <!-- Tipos de Balancete -->
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-layer-group"></i> Tipos de Balancete</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="btn sm" type="button" (click)="loadTypes()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          @if (canWrite()) {
            <button class="btn sm primary" type="button" (click)="openNewType()"><i class="fa-solid fa-plus"></i> Novo Tipo de Balancete</button>
          }
        </div>
      </div>

      @if (typesError()) {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar tipos de balancete</h4><p>{{ typesError()! }}</p></div>
          <button class="btn sm" type="button" (click)="loadTypes()">Tentar novamente</button>
        </div>
      }

      @if (types().length === 0 && !typesError()) {
        <div class="alert-item" style="background:var(--blue-soft); border-color:var(--blue)">
          <div class="ai-icon blue"><i class="fa-solid fa-circle-info"></i></div>
          <div>
            <h4>Ainda não existem tipos de balancete</h4>
            <p>Crie primeiro um tipo (ex.: Balancete Mensal ou Anual) com o exercício e o período. Depois poderá gerar o balancete.</p>
          </div>
          @if (canWrite()) {
            <button class="btn sm primary" type="button" (click)="openNewType()"><i class="fa-solid fa-plus"></i> Criar Tipo</button>
          }
        </div>
      } @else if (types().length > 0) {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nome</th><th>Período</th><th>Exercício</th><th>Dias</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              @for (t of types(); track t.id) {
                <tr>
                  <td>
                    <b>{{ t.name }}</b>
                    @if (t.description) { <div class="mini">{{ t.description }}</div> }
                  </td>
                  <td>{{ periodLabel(t) }}</td>
                  <td>{{ exerciseLabel(t.idExercicie) }}</td>
                  <td>{{ t.days ?? '-' }}</td>
                  <td><span class="badge" [class]="t.status === 1 ? 'green' : 'gray'">{{ t.status === 1 ? 'Activo' : 'Inactivo' }}</span></td>
                  <td>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end">
                      @if (canWrite()) {
                        <button class="btn sm primary" type="button" (click)="openGenerate(t)"><i class="fa-solid fa-play"></i> Gerar</button>
                      }
                      @if (canUpdate()) {
                        <button class="btn sm" type="button" (click)="openEditType(t)"><i class="fa-solid fa-pen"></i></button>
                      }
                      @if (canDelete()) {
                        <button class="btn sm danger" type="button" (click)="deleteTarget.set(t)"><i class="fa-solid fa-trash"></i></button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Balancetes gerados -->
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-scale-balanced"></i> Balancetes</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          @if (canWrite()) {
            <button class="btn sm primary" type="button" (click)="openGenerateModalOrType()"><i class="fa-solid fa-play"></i> Gerar Balancete</button>
          }
        </div>
      </div>

      @if (state().kind === 'loading') {
        <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
      }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar balancetes</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (state().data!.length === 0) {
          <p class="mini" style="text-align:center; padding:18px">Nenhum balancete gerado. Seleccione um tipo acima e clique em <b>Gerar</b>.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Tipo</th><th>Estado</th><th>Equilíbrio</th><th>Gerado Por</th><th>Linhas</th><th>Criado em</th></tr></thead>
              <tbody>
                @for (b of state().data!; track b.id) {
                  <tr class="clickable" (click)="openDetail(b)" [style.background]="detail()?.id === b.id ? 'var(--blue-soft)' : ''">
                    <td><b>BL-{{ b.id }}</b></td>
                    <td>{{ typeLabel(b.idBlancetesType) }}</td>
                    <td><span class="badge" [class]="isDefinitive(b) ? 'green' : 'amber'">{{ isDefinitive(b) ? 'DEFINITIVO' : 'PROVISÓRIO' }}</span></td>
                    <td>
                      @if (summaryFor(b.id); as s) {
                        @if (s.balanced) { <span class="badge green">OK</span> } @else { <span class="badge red">Dif. {{ fmt(s.difference) }}</span> }
                      }
                    </td>
                    <td>{{ b.generatedBy ?? '-' }}</td>
                    <td>{{ b.lines.length }}</td>
                    <td>{{ b.createdAt }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    @if (detail()) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head">
          <h3><i class="fa-solid fa-scale-balanced"></i> Detalhe - BL-{{ detail()!.id }} · {{ typeLabel(detail()!.idBlancetesType) }} · <span class="badge" [class]="isDefinitive(detail()!) ? 'green' : 'amber'">{{ isDefinitive(detail()!) ? 'DEFINITIVO' : 'PROVISÓRIO' }}</span></h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap">
            <button class="btn sm" type="button" (click)="checkEquilibrium(detail()!.id)">Verificar equilíbrio</button>
            @if (!isDefinitive(detail()!) && canApprove()) {
              <button class="btn sm danger" type="button" (click)="confirmDefinitive()">Tornar Definitivo</button>
            }
            <button class="btn sm" type="button" (click)="detail.set(null); equilibrium.set(null)">Fechar</button>
          </div>
        </div>

        <div class="detail-grid">
          <div class="detail-item"><div class="mini">Código</div><b>BL-{{ detail()!.id }}</b></div>
          <div class="detail-item"><div class="mini">Tipo</div><b>{{ typeLabel(detail()!.idBlancetesType) }}</b></div>
          <div class="detail-item"><div class="mini">Empresa</div><b>{{ detail()!.idCompany }}</b></div>
          <div class="detail-item"><div class="mini">Gerado por</div><b>{{ detail()!.generatedBy ?? '-' }}</b></div>
          <div class="detail-item"><div class="mini">Criado em</div><b>{{ detail()!.createdAt }}</b></div>
          <div class="detail-item"><div class="mini">Linhas</div><b>{{ detail()!.lines.length }}</b></div>
        </div>

        @if (detail()!.lines.length === 0) {
          <div class="alert-item" style="border-color:var(--amber); background:var(--amber-soft)">
            <div class="ai-icon amber"><i class="fa-solid fa-triangle-exclamation"></i></div>
            <div>
              <h4>Balancete sem linhas</h4>
              <p>Este balancete foi gerado mas ainda não existem movimentos confirmados no período. Confirme movimentos em <b>Movimentos</b> e gere novamente o balancete.</p>
            </div>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Conta</th><th>Abertura Déb.</th><th>Abertura Créd.</th><th>Período Déb.</th><th>Período Créd.</th><th>Acumulado Déb.</th><th>Acumulado Créd.</th><th>Saldo Devedor</th><th>Saldo Credor</th></tr></thead>
              <tbody>
                @for (l of detail()!.lines; track l.id) {
                  <tr>
                    <td><b>{{ l.accountCode }}</b> {{ l.accountDescription }}</td>
                    <td style="text-align:right">{{ fmt(l.openingDebitBalance) }}</td>
                    <td style="text-align:right">{{ fmt(l.openingCreditBalance) }}</td>
                    <td style="text-align:right">{{ fmt(l.periodDebit) }}</td>
                    <td style="text-align:right">{{ fmt(l.periodCredit) }}</td>
                    <td style="text-align:right">{{ fmt(l.accumulatedDebitBalance) }}</td>
                    <td style="text-align:right">{{ fmt(l.accumulatedCreditBalance) }}</td>
                    <td style="text-align:right">{{ fmt(l.finalBalanceDue) }}</td>
                    <td style="text-align:right">{{ fmt(l.finalCreditBalance) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        <p class="mini" style="margin-top:10px">Clique numa linha da lista para abrir outro balancete. O equilíbrio compara os acumulados de débito e crédito.</p>
      </div>
    }

    @if (showGenerate) {
      <div class="modal-backdrop" (click)="showGenerate = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-play"></i> Gerar Balancete</h3><button class="modal-close" type="button" (click)="showGenerate = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            @if (types().length === 0) {
              <p class="mini">Ainda não existem tipos de balancete. Crie primeiro um tipo.</p>
            } @else {
              <div class="form-group">
                <label>Tipo de Balancete <span class="req">*</span></label>
                <select [value]="selectedTypeId() ?? ''" (change)="selectedTypeId.set(numValSelect($event))">
                  <option value="">- seleccionar -</option>
                  @for (t of types(); track t.id) {
                    <option [value]="t.id" [disabled]="t.status !== 1" [selected]="t.id === selectedTypeId()">{{ t.name }} · {{ periodLabel(t) }}</option>
                  }
                </select>
              </div>
              @if (selectedType(); as st) {
                <p class="mini">Período: {{ periodLabel(st) }} · Exercício: {{ exerciseLabel(st.idExercicie) }}</p>
              }
              <p class="mini" style="margin-top:8px">A geração processa em segundo plano. Ao concluir, o balancete aparece automaticamente na lista.</p>
            }
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="showGenerate = false">Cancelar</button>
            @if (types().length === 0) {
              @if (canWrite()) { <button class="btn primary" type="button" (click)="showGenerate = false; openNewType()">Criar Tipo</button> }
            } @else {
              <button class="btn primary" type="button" (click)="generate()" [disabled]="!selectedTypeId() || generating()">{{ generating() ? 'A gerar...' : 'Gerar' }}</button>
            }
          </div>
        </div>
      </div>
    }

    @if (showTypeModal) {
      <div class="modal-backdrop" (click)="showTypeModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3><i class="fa-solid fa-layer-group"></i> {{ editingType() ? 'Editar Tipo de Balancete' : 'Novo Tipo de Balancete' }}</h3>
            <button class="modal-close" type="button" (click)="showTypeModal = false"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            @if (typeError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
                <div><h4>Erro</h4><p>{{ typeError()! }}</p></div>
              </div>
            }
            <div class="form-row">
              <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="typeName()" (input)="typeName.set(inputValue($event))" placeholder="Balancete Mensal" /></div>
              <div class="form-group"><label>Exercício <span class="req">*</span></label>
                <select [value]="typeExerciseId() ?? ''" (change)="typeExerciseId.set(numValSelect($event))">
                  <option value="">- seleccionar -</option>
                  @for (e of exercises(); track e.id) { <option [value]="e.id" [selected]="e.id === typeExerciseId()">{{ e.name }} ({{ e.fiscalYear }})</option> }
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Data Inicial <span class="req">*</span></label><input type="date" [value]="typeStart()" (input)="typeStart.set(inputValue($event))" /></div>
              <div class="form-group"><label>Data Final <span class="req">*</span></label><input type="date" [value]="typeEnd()" (input)="typeEnd.set(inputValue($event))" /></div>
            </div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="typeDesc()" (input)="typeDesc.set(inputValue($event))" placeholder="Balancete mensal por período" /></div>
            @if (typeStart() && typeEnd() && typeStart() > typeEnd()) {
              <p class="mini" style="color:var(--red)">A data inicial deve ser anterior ou igual à data final.</p>
            }
            <p class="mini">O período define os movimentos do período e os saldos de abertura do balancete.</p>
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="showTypeModal = false">Cancelar</button>
            <button class="btn primary" type="button" (click)="saveType()" [disabled]="!canSaveType() || typeSaving()">{{ typeSaving() ? 'A guardar...' : (editingType() ? 'Guardar' : 'Criar Tipo') }}</button>
          </div>
        </div>
      </div>
    }

    @if (deleteTarget()) {
      <div class="modal-backdrop" (click)="deleteTarget.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Eliminar tipo de balancete</h3><button class="modal-close" type="button" (click)="deleteTarget.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-trash"></i></div>
            <p>Eliminar o tipo <b>{{ deleteTarget()!.name }}</b>?</p>
            <p class="mini" style="margin-top:6px">Balancetes já gerados com este tipo não são apagados.</p>
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="deleteTarget.set(null)">Cancelar</button>
            <button class="btn danger" type="button" (click)="doDeleteType()" [disabled]="deletingType()">{{ deletingType() ? 'A eliminar...' : 'Eliminar' }}</button>
          </div>
        </div>
      </div>
    }

    @if (showDefConfirm) {
      <div class="modal-backdrop" (click)="showDefConfirm = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Tornar definitivo - irreversível</h3><button class="modal-close" type="button" (click)="showDefConfirm = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-lock"></i></div>
            <p>Esta operação é <b>irreversível</b>. Balancete <b>BL-{{ detail()?.id }}</b> não poderá ser regenerado.</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showDefConfirm = false">Cancelar</button><button class="btn danger" type="button" (click)="doDefinitive()">Confirmar</button></div>
        </div>
      </div>
    }
  `,
})
export class BalancetesPage implements OnInit, OnDestroy {
  private readonly api = inject(BlancetesApiService);
  private readonly jobsApi = inject(JobsApiService);
  private readonly exercisesApi = inject(ExercisesApiService);
  private readonly companyCtx = inject(CompanyContextService);
  private readonly perms = inject(PermissionService);
  private readonly notify = inject(NotificationService);
  private readonly session = inject(SessionService);

  state = signal<LoadState<readonly Blancete[]>>({ kind: 'loading' });
  detail = signal<Blancete | null>(null);
  equilibrium = signal<BlanceteEquilibrium | null>(null);
  job = signal<JobUiState | null>(null);
  showGenerate = false;
  showDefConfirm = false;
  generating = signal<boolean>(false);
  lastGenerateTypeId = signal<number | null>(null);

  types = signal<readonly BlancetesType[]>([]);
  typesError = signal<string | null>(null);
  exercises = signal<readonly Exercise[]>([]);
  selectedTypeId = signal<number | null>(null);

  summaries = signal<ReadonlyMap<number, BlanceteSummary>>(new Map());

  showTypeModal = false;
  editingType = signal<BlancetesType | null>(null);
  typeName = signal<string>('');
  typeDesc = signal<string>('');
  typeExerciseId = signal<number | null>(null);
  typeStart = signal<string>('');
  typeEnd = signal<string>('');
  typeSaving = signal<boolean>(false);
  typeError = signal<string | null>(null);
  deleteTarget = signal<BlancetesType | null>(null);
  deletingType = signal<boolean>(false);

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canDelete = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_DELETE'));
  canApprove = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_APPROVE'));
  selectedType = computed<BlancetesType | null>(() => {
    const id = this.selectedTypeId();
    if (id === null) return null;
    return this.types().find((t) => t.id === id) ?? null;
  });
  equilibriumPreview = computed<BlanceteEquilibrium | null>(() => {
    const d = this.detail();
    if (d) return this.equilibrium() ?? this.computeEquilibrium(d);
    const list = this.state();
    if (list.kind !== 'success' || list.data.length === 0) return null;
    const first = list.data[0];
    return this.computeEquilibrium(first);
  });

  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private dismissTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.exercisesApi.list().subscribe({
      next: (data) => this.exercises.set(data),
      error: () => this.exercises.set([]),
    });
    this.loadTypes();
    this.reload();
  }

  ngOnDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.dismissTimer) clearTimeout(this.dismissTimer);
  }

  loadTypes(): void {
    this.typesError.set(null);
    this.api.listTypes().subscribe({
      next: (types) => {
        this.types.set(types);
        if (this.selectedTypeId() === null && types.length > 0) {
          const active = types.find((t) => t.status === 1) ?? types[0];
          this.selectedTypeId.set(active.id);
        }
      },
      error: (err: unknown) => {
        this.types.set([]);
        this.typesError.set(this.messageOf(err));
      },
    });
  }

  reload(onLoaded?: (data: readonly Blancete[]) => void): void {
    this.state.set({ kind: 'loading' });
    const rawCompanyId = this.companyCtx.activeCompany()?.id;
    const companyId = rawCompanyId !== undefined ? Number(rawCompanyId) : Number.NaN;
    this.api.list(Number.isFinite(companyId) ? { idCompany: companyId } : {}).subscribe({
      next: (data) => {
        const map = new Map<number, BlanceteSummary>();
        for (const b of data) {
          const eq = this.computeEquilibrium(b);
          map.set(b.id, {
            debit: eq.totalAccumulatedDebit,
            credit: eq.totalAccumulatedCredit,
            difference: eq.difference,
            balanced: eq.balanced,
            lineCount: eq.lineCount,
          });
        }
        this.summaries.set(map);
        this.state.set({ kind: 'success', data });
        if (onLoaded) onLoaded(data);
      },
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  openDetail(b: Blancete): void {
    this.detail.set(b);
    this.equilibrium.set(this.computeEquilibrium(b));
  }

  checkEquilibrium(id: number): void {
    this.api.checkEquilibrium(id).subscribe({
      next: (eq) => {
        this.equilibrium.set(eq);
        this.notify.show(eq.balanced ? 'success' : 'warning', 'Equilíbrio verificado', eq.balanced ? 'Débitos e créditos estão equilibrados.' : `Diferença de ${this.fmt(eq.difference)}.`);
      },
      error: (err: unknown) => this.notify.show('error', 'Erro ao verificar equilíbrio', this.messageOf(err)),
    });
  }

  openGenerateModalOrType(): void {
    if (this.types().length === 0) {
      this.notify.show('info', 'Criar tipo de balancete', 'Crie primeiro um tipo de balancete para poder gerar.');
      this.openNewType();
      return;
    }
    if (this.selectedTypeId() === null) {
      const active = this.types().find((t) => t.status === 1) ?? this.types()[0];
      this.selectedTypeId.set(active.id);
    }
    this.showGenerate = true;
  }

  openGenerate(t: BlancetesType): void {
    this.selectedTypeId.set(t.id);
    this.showGenerate = true;
  }

  generate(): void {
    const id = this.selectedTypeId();
    if (!id) return;
    this.generateFor(id);
  }

  retryGenerate(): void {
    const id = this.lastGenerateTypeId();
    if (id) this.generateFor(id);
  }

  private generateFor(typeId: number): void {
    this.showGenerate = false;
    this.lastGenerateTypeId.set(typeId);
    this.generating.set(true);
    this.job.set({ state: 'QUEUED', title: 'Balancete em fila', message: 'Geração enfileirada. A aguardar processamento...', jobId: null });
    this.api.generate({ idBlancetesType: typeId }).subscribe({
      next: (accepted) => {
        this.generating.set(false);
        this.job.set({ state: 'QUEUED', title: 'Balancete em processamento', message: 'A gerar balancete em segundo plano...', jobId: accepted.jobId });
        this.pollJob(accepted.jobId);
      },
      error: (err: unknown) => {
        this.generating.set(false);
        this.job.set({ state: 'FAILED', title: 'Falha ao enfileirar', message: this.messageOf(err), jobId: null });
      },
    });
  }

  private pollJob(jobId: string): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    let attempts = 0;
    let consecutiveErrors = 0;
    const max = 40;
    const tick = (): void => {
      attempts++;
      this.jobsApi.getJob(jobId).subscribe({
        next: (job: AccountingJob) => {
          consecutiveErrors = 0;
          const status = (job.status ?? '').toUpperCase();
          if (status === 'COMPLETED') {
            this.stopPolling();
            this.onGenerationCompleted(job);
          } else if (status === 'FAILED') {
            this.stopPolling();
            this.job.set({ state: 'FAILED', title: 'Falha ao gerar balancete', message: job.error ?? 'O processamento do balancete falhou.', jobId });
          } else {
            this.job.set({ state: status === 'PROCESSING' ? 'PROCESSING' : 'QUEUED', title: 'Balancete em processamento', message: status === 'PROCESSING' ? 'A calcular saldos e linhas do balancete...' : 'Balancete em fila para processamento...', jobId });
          }
          if (attempts >= max) {
            this.stopPolling();
            this.job.set({ state: 'FAILED', title: 'Tempo limite excedido', message: 'O balancete continua a processar em segundo plano. Actualize a lista dentro de instantes.', jobId });
          }
        },
        error: (err: unknown) => {
          consecutiveErrors++;
          if (consecutiveErrors >= 3 || attempts >= max) {
            this.stopPolling();
            this.job.set({ state: 'FAILED', title: 'Erro ao consultar estado', message: this.messageOf(err), jobId });
          }
        },
      });
    };
    this.pollTimer = setInterval(tick, 1200);
    tick();
  }

  private stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private onGenerationCompleted(job: AccountingJob): void {
    const blanceteId = job.result?.blanceteId ?? null;
    const lineCount = job.result?.lineCount ?? 0;
    this.job.set({ state: 'COMPLETED', title: 'Balancete gerado', message: `Balancete ${job.result?.state ?? 'PROVISÓRIO'} com ${lineCount} linhas${blanceteId ? ` (BL-${blanceteId})` : ''}.`, jobId: job.jobId });
    this.notify.show('success', 'Balancete gerado', 'O novo balancete já está visível na lista.');
    this.reload((data) => {
      const created = blanceteId !== null ? data.find((b) => b.id === blanceteId) ?? null : data[0] ?? null;
      if (created) this.openDetail(created);
    });
    if (this.dismissTimer) clearTimeout(this.dismissTimer);
    this.dismissTimer = setTimeout(() => {
      if (this.job()?.state === 'COMPLETED') this.job.set(null);
    }, 6000);
  }

  // ── Tipos de Balancete ──────────────────────────────────────────────────
  openNewType(): void {
    const exercise = this.exercises().find((e) => e.selected === 1) ?? this.exercises()[0] ?? null;
    this.editingType.set(null);
    this.typeName.set('');
    this.typeDesc.set('');
    this.typeExerciseId.set(exercise ? exercise.id : null);
    this.typeStart.set(exercise ? exercise.startDate.slice(0, 10) : '');
    this.typeEnd.set(exercise ? exercise.endDate.slice(0, 10) : '');
    this.typeError.set(null);
    this.showTypeModal = true;
  }

  openEditType(t: BlancetesType): void {
    this.editingType.set(t);
    this.typeName.set(t.name);
    this.typeDesc.set(t.description ?? '');
    this.typeExerciseId.set(t.idExercicie ?? null);
    this.typeStart.set((t.startDate ?? '').slice(0, 10));
    this.typeEnd.set((t.endDate ?? '').slice(0, 10));
    this.typeError.set(null);
    this.showTypeModal = true;
  }

  canSaveType = computed<boolean>(() => {
    return !!this.typeName().trim() && !!this.typeExerciseId() && !!this.typeStart() && !!this.typeEnd() && this.typeStart() <= this.typeEnd();
  });

  saveType(): void {
    if (!this.canSaveType()) return;
    const name = this.typeName().trim();
    const start = this.typeStart();
    const end = this.typeEnd();
    const startDate = `${start}T00:00:00`;
    const endDate = `${end}T23:59:59`;
    const msPerDay = 86_400_000;
    const days = Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / msPerDay) + 1);
    const description = this.typeDesc().trim() || undefined;
    const editing = this.editingType();
    const userName = this.session.user()?.name ?? undefined;
    this.typeSaving.set(true);
    this.typeError.set(null);

    if (editing) {
      this.api.updateType(editing.id, { name, description, days, startDate, endDate, updatedBy: userName }).subscribe({
        next: (updated) => this.onTypeSaved(updated, false),
        error: (err: unknown) => this.onTypeError(err),
      });
      return;
    }
    const exerciseId = this.typeExerciseId() as number;
    const rawUserId = String(this.session.user()?.id ?? '');
    const userId = /^\d+$/.test(rawUserId) ? Number(rawUserId) : undefined;
    this.api.createType({ name, description, days, startDate, endDate, idExercicie: exerciseId, idUser: userId }).subscribe({
      next: (created) => this.onTypeSaved(created, true),
      error: (err: unknown) => this.onTypeError(err),
    });
  }

  private onTypeSaved(saved: BlancetesType, isNew: boolean): void {
    this.typeSaving.set(false);
    this.showTypeModal = false;
    this.notify.show('success', isNew ? 'Tipo de balancete criado' : 'Tipo de balancete actualizado', saved.name);
    this.loadTypes();
    this.selectedTypeId.set(saved.id);
  }

  private onTypeError(err: unknown): void {
    this.typeSaving.set(false);
    this.typeError.set(this.messageOf(err));
  }

  doDeleteType(): void {
    const target = this.deleteTarget();
    if (!target) return;
    this.deletingType.set(true);
    this.api.deleteType(target.id).subscribe({
      next: () => {
        this.deletingType.set(false);
        this.deleteTarget.set(null);
        this.notify.show('success', 'Tipo eliminado', `O tipo "${target.name}" foi eliminado.`);
        if (this.selectedTypeId() === target.id) this.selectedTypeId.set(null);
        this.loadTypes();
      },
      error: (err: unknown) => {
        this.deletingType.set(false);
        this.deleteTarget.set(null);
        this.notify.show('error', 'Erro ao eliminar tipo', this.messageOf(err));
      },
    });
  }

  // ── Definitivo ──────────────────────────────────────────────────────────
  confirmDefinitive(): void { this.showDefConfirm = true; }

  doDefinitive(): void {
    const id = this.detail()?.id;
    if (!id) return;
    this.api.makeDefinitive(id).subscribe({
      next: (updated) => {
        this.showDefConfirm = false;
        this.detail.set(updated);
        this.equilibrium.set(this.computeEquilibrium(updated));
        this.notify.show('success', 'Balancete definitivo', `BL-${updated.id} marcado como DEFINITIVO.`);
        this.reload();
      },
      error: (err: unknown) => {
        this.showDefConfirm = false;
        this.notify.show('error', 'Erro ao tornar definitivo', this.messageOf(err));
      },
    });
  }

  isDefinitive(b: Blancete): boolean { return isBlanceteDefinitive(b.stateLabel, b.idState); }

  typeLabel(id: number | null | undefined): string {
    if (id === null || id === undefined) return '-';
    const found = this.types().find((t) => t.id === id);
    return found ? found.name : `Tipo #${id}`;
  }

  exerciseLabel(id: number | null | undefined): string {
    if (id === null || id === undefined) return '-';
    const found = this.exercises().find((e) => e.id === id);
    return found ? `${found.name} (${found.fiscalYear})` : `Exercício #${id}`;
  }

  periodLabel(t: BlancetesType): string {
    const start = (t.startDate ?? '').slice(0, 10);
    const end = (t.endDate ?? '').slice(0, 10);
    if (!start && !end) return '-';
    return `${start || '?'} a ${end || '?'}`;
  }

  summaryFor(id: number): BlanceteSummary | null {
    return this.summaries().get(id) ?? null;
  }

  private computeEquilibrium(b: Blancete): BlanceteEquilibrium {
    let debit = 0;
    let credit = 0;
    for (const l of b.lines) {
      debit += Number(l.accumulatedDebitBalance ?? 0);
      credit += Number(l.accumulatedCreditBalance ?? 0);
    }
    const diff = Math.round((debit - credit) * 100) / 100;
    return {
      balanced: Math.abs(diff) < 0.005,
      totalAccumulatedDebit: debit,
      totalAccumulatedCredit: credit,
      difference: diff,
      lineCount: b.lines.length,
    };
  }

  fmt(v: number | null | undefined): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v ?? 0)) + ' Kz';
  }

  inputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  numValSelect(event: Event): number | null {
    const raw = (event.target as HTMLSelectElement).value;
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: unknown }).message;
      if (typeof m === 'string' && m) return m;
    }
    return 'Erro ao processar balancete.';
  }
}
