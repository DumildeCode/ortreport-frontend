import { Component, OnInit, computed, inject, signal, effect } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ReleasesApiService } from '../services/releases-api.service';
import { JobsApiService } from '../services/jobs-api.service';
import { ExercisesApiService } from '../services/exercises-api.service';
import { DiariesApiService } from '../services/diaries-api.service';
import { DocumentsTypeApiService } from '../services/documents-type-api.service';
import { LaunchTypesApiService } from '../services/launch-types-api.service';
import { AccountsApiService } from '../services/accounts-api.service';
import { BalanceCardComponent } from '../components/balance-card/balance-card.component';
import { JobStatusComponent } from '../components/job-status/job-status.component';
import { ReleaseAiAssistantComponent } from '../components/release-ai-assistant/release-ai-assistant.component';
import { AccountingContextBarComponent } from '../components/accounting-context-bar/accounting-context-bar.component';
import { ReleaseTableComponent } from '../components/release-table/release-table.component';
import { ReleaseLinesEditorComponent, NewLineRequest } from '../components/release-lines-editor/release-lines-editor.component';
import { AccountingFiltersComponent, AccountingFilters } from '../components/accounting-filters/accounting-filters.component';
import { ExerciseSelectorComponent } from '../components/exercise-selector/exercise-selector.component';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { PermissionService } from '../../../core/services/permission.service';
import type { Exercise } from '../models/exercise.model';
import type { Release, ReleaseBalanceCheck, ReleaseLine } from '../models/release.model';
import type { AiLancamento } from '../models/ia.model';
import type { Diary } from '../models/diary.model';
import type { DocumentType } from '../models/document-type.model';
import type { LaunchType } from '../models/launch-type.model';
import type { BackendAccount } from '../models/account-backend.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-lancamentos-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    BalanceCardComponent,
    JobStatusComponent,
    ReleaseAiAssistantComponent,
    AccountingContextBarComponent,
    ReleaseTableComponent,
    ReleaseLinesEditorComponent,
    AccountingFiltersComponent,
    ExerciseSelectorComponent,
  ],
  template: `
    <app-page-header title="Movimentos" moduleLabel="Contabilidade" description="Movimentos contabilísticos com partida dobrada — DRAFT → CONFIRMED via job assíncrono" />

    <app-accounting-context-bar [exercise]="activeExercise()" [companyName]="companyName()">
      <span class="mini">{{ filterStatusLabel() }}</span>
      <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
    </app-accounting-context-bar>

    <div class="kpis">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-pen-to-square"></i></div><div class="label">Movimentos</div><div class="value">{{ totalLabel() }}</div><div class="delta neutral">{{ activeExerciseLabel() }}</div></div>
      <div class="kpi g"><div class="icon"><i class="fa-solid fa-check-double"></i></div><div class="label">Confirmados</div><div class="value">{{ confirmedLabel() }}</div></div>
      <div class="kpi a"><div class="icon"><i class="fa-solid fa-pencil"></i></div><div class="label">Rascunhos</div><div class="value">{{ draftLabel() }}</div></div>
      <div class="kpi r"><div class="icon"><i class="fa-solid fa-rotate-left"></i></div><div class="label">Anulados</div><div class="value">{{ annulledLabel() }}</div></div>
    </div>

    <div class="card" style="padding:12px">
      <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-bottom:12px">
        <app-exercise-selector [exercises]="exercises()" [selectedId]="selectedExerciseId()" (selectedIdChange)="onExerciseChange($event)" />
        @if (canWrite()) {
          <button class="btn sm primary" type="button" (click)="openCreate()" style="margin-left:auto"><i class="fa-solid fa-plus"></i> Novo Movimento</button>
        }
      </div>
      <app-accounting-filters
        [filters]="filters()"
        [diaries]="diaries()"
        [documentTypes]="docTypes()"
        [launchTypes]="launchTypes()"
        (filtersChange)="onFiltersChange($event)"
        (clear)="clearFilters()" />
    </div>

    @if (jobState()) {
      <app-job-status [state]="jobState()!.state" [title]="jobState()!.title" [message]="jobState()!.message" [jobId]="jobState()!.jobId" (retry)="reload()" />
    }

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-list"></i> Movimentos</h3>
        <div style="display:flex; gap:8px">
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Refresh</button>
        </div>
      </div>

      @if (listState().kind === 'loading') {
        <div class="skeleton sk-line" style="height:16px"></div><div class="skeleton sk-line" style="height:16px"></div><div class="skeleton sk-line" style="height:16px"></div>
      }
      @if (listState().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar os movimentos</h4><p>{{ listState().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (listState().kind === 'success') {
        <app-release-table
          [releases]="filteredList()"
          [diaries]="diaries()"
          [hasFilters]="hasActiveFilters()"
          (selected)="openDetail($event)"
          (create)="openCreate()"
          (clearFilters)="clearFilters()" />
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px">
          <span class="mini">Página {{ page()+1 }} · {{ filteredList().length }} registos · server-side pageSize {{ pageSize }}</span>
          <div style="display:flex; gap:8px">
            <button class="btn sm" type="button" (click)="prevPage()" [disabled]="page()===0">Anterior</button>
            <button class="btn sm" type="button" (click)="nextPage()">Seguinte</button>
          </div>
        </div>
      }
    </div>

    @if (detail()) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head">
          <h3><i class="fa-solid fa-file-lines"></i> {{ detail()!.number }} · <span class="badge" [class]="badgeClass(detail()!.status)">{{ statusLabel(detail()!.status) }}</span></h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap">
            <button class="btn sm" type="button" (click)="closeDetail()">Fechar</button>
            @if (detail()!.status===0 && canUpdate()) {
              <button class="btn sm" type="button" (click)="openEdit(detail()!)">Editar</button>
            }
            @if (detail()!.status===0 && canDelete()) {
              <button class="btn sm" type="button" (click)="cancelDraft(detail()!)">Cancelar</button>
              <button class="btn sm danger" type="button" (click)="deleteDraft(detail()!)"><i class="fa-solid fa-trash"></i> Eliminar</button>
            }
            @if (detail()!.status===0 && canApprove()) {
              <button class="btn sm primary" type="button" (click)="confirmRelease(detail()!)" [disabled]="(detailLines().length < 2) || (balance() && !balance()!.balanced)">Confirmar</button>
            }
            @if (detail()!.status===1 && canApprove()) {
              <button class="btn sm danger" type="button" (click)="showAnnul=true">Anular</button>
            }
          </div>
        </div>

        <div class="detail-grid">
          <div class="detail-item"><div class="mini">Data</div><b>{{ detail()!.documentDate }}</b></div>
          <div class="detail-item"><div class="mini">Diário</div><b>{{ diaryName(detail()!.idDiary) }}</b></div>
          <div class="detail-item"><div class="mini">Documento</div><b>{{ detail()!.documentNumber ?? '—' }}</b></div>
          <div class="detail-item"><div class="mini">Exercício</div><b>{{ detail()!.idExercicie }}</b></div>
          <div class="detail-item"><div class="mini">Criado por</div><b>{{ detail()!.createdBy ?? '—' }}</b></div>
          <div class="detail-item"><div class="mini">Confirmado por</div><b>{{ detail()!.confirmedBy ?? '—' }} {{ detail()!.confirmedAt ?? '' }}</b></div>
        </div>

        <div style="margin:12px 0">
          <app-balance-card [data]="balance()" [lineCount]="detailLines().length" hint="Mínimo 2 linhas, total de débitos igual ao total de créditos, apenas contas activas." />
        </div>

        <app-release-lines-editor
          [lines]="detailLines()"
          [accounts]="accounts()"
          [editable]="detail()!.status===0 && canUpdate()"
          (addLine)="onAddLine($event)"
          (remove)="removeLine($event)" />

        <div style="margin-top:12px; border-top:1px solid var(--border); padding-top:12px">
          <h4 style="font-size:12px; font-weight:700; margin-bottom:8px">Auditoria</h4>
          <div class="detail-grid">
            <div class="detail-item"><div class="mini">Criado por</div><b>{{ detail()!.createdBy ?? '—' }}</b> <span class="mini">{{ detail()!.createdAt }}</span></div>
            <div class="detail-item"><div class="mini">Actualizado</div><b>{{ detail()!.updatedAt }}</b></div>
            <div class="detail-item"><div class="mini">Confirmado</div><b>{{ detail()!.confirmedBy ?? '—' }}</b> <span class="mini">{{ detail()!.confirmedAt ?? '' }}</span></div>
            <div class="detail-item"><div class="mini">Anulado</div><b>{{ detail()!.annulledBy ?? '—' }}</b> <span class="mini">{{ detail()!.annulledAt ?? '' }}</span></div>
          </div>
        </div>
      </div>
    }

    @if (showCreateModal) {
      <div class="modal-backdrop" (click)="showCreateModal=false">
        <div class="modal wide" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-plus"></i> {{ editingId() ? 'Editar Lançamento' : 'Novo Movimento' }}</h3><button class="modal-close" type="button" (click)="showCreateModal=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group"><label>Data <span class="req">*</span></label><input type="date" [value]="formDate()" (input)="formDate.set(val($event))" /></div>
              <div class="form-group"><label>Exercício <span class="req">*</span></label><select [value]="formExercicio()" (change)="formExercicio.set(numValSelect($event))"><option value="">—</option>@for (e of exercises(); track e.id){<option [value]="e.id">{{ e.name }} ({{ e.fiscalYear }})</option>}</select></div>
              <div class="form-group"><label>Diário <span class="req">*</span></label><select [value]="formDiary()" (change)="formDiary.set(numValSelect($event))"><option value="">—</option>@for (d of diaries(); track d.id){<option [value]="d.id">{{ d.name }}</option>}</select></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Tipo Lançamento <span class="req">*</span></label><select [value]="formLaunchType()" (change)="formLaunchType.set(numValSelect($event))"><option value="">—</option>@for (t of launchTypes(); track t.id){<option [value]="t.id" [disabled]="isSystemType(t.id)">{{ t.name }} @if (isSystemType(t.id)) { (SYSTEM) }</option>}</select></div>
              <div class="form-group"><label>Tipo Documento <span class="req">*</span></label><select [value]="formDocType()" (change)="formDocType.set(numValSelect($event))"><option value="">—</option>@for (d of docTypes(); track d.id){<option [value]="d.id">{{ d.name }}</option>}</select></div>
              <div class="form-group"><label>Nº Documento</label><input type="text" [value]="formDocNumber()" (input)="formDocNumber.set(val($event))" placeholder="FT2026-0001" /></div>
            </div>
            <div class="form-group"><label>Descrição</label><textarea rows="2" [value]="formDesc()" (input)="formDesc.set(val($event))" placeholder="Descrição do movimento"></textarea></div>
            @if (formDate() && activeExerciseForForm() && (formDate() < activeExerciseForForm()!.startDate.slice(0,10) || formDate() > activeExerciseForForm()!.endDate.slice(0,10))) {
              <p class="mini" style="color:var(--red)">Data deve estar dentro do exercício ({{ activeExerciseForForm()!.startDate.slice(0,10) }} → {{ activeExerciseForForm()!.endDate.slice(0,10) }}).</p>
            }
            @if (formDate() && formDate() > today()) {
              <p class="mini" style="color:var(--red)">Data não pode ser futura.</p>
            }
            <p class="mini">Os tipos de abertura e fecho são gerados automaticamente pelo sistema.</p>
            @if (canUseAi()) {
              <div style="margin-top:12px; display:flex; gap:8px">
                <button class="btn" type="button" (click)="openAi()"><i class="fa-solid fa-wand-magic-sparkles"></i> Assistente IA</button>
                <span class="mini">IA sugere débitos/créditos + IVA; aplicar ≠ confirmar. <span class="badge violet">SUGESTÃO IA</span> → Revisto após editar.</span>
              </div>
            }
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="showCreateModal=false">Cancelar</button>
            <button class="btn primary" type="button" (click)="save()" [disabled]="!canSave() || saving()" [style.minWidth.px]="120">{{ saving() ? 'A guardar…' : (editingId() ? 'Guardar' : 'Guardar rascunho') }}</button>
          </div>
        </div>
      </div>
    }

    @if (showAi) {
      <app-release-ai-assistant (closed)="showAi=false" (apply)="onApplyAi($event)" />
    }

    @if (showAnnul) {
      <div class="modal-backdrop" (click)="showAnnul=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Anular lançamento</h3><button class="modal-close" type="button" (click)="showAnnul=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <p class="mini">Movimento: <b>{{ detail()?.number }}</b></p>
            <p class="mini" style="margin-top:6px">Original → Rectificação (débito↔crédito invertido).</p>
            <div class="form-group" style="margin-top:10px"><label>Motivo da anulação <span class="req">*</span></label><textarea rows="3" [value]="annulReason()" (input)="annulReason.set(val($event))" placeholder="Descreva o motivo..."></textarea></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showAnnul=false">Cancelar</button><button class="btn danger" type="button" (click)="doAnnul()" [disabled]="!annulReason().trim()">Anular</button></div>
        </div>
      </div>
    }
  `,
})
export class LancamentosPage implements OnInit {
  private readonly releasesApi = inject(ReleasesApiService);
  private readonly jobsApi = inject(JobsApiService);
  private readonly exercisesApi = inject(ExercisesApiService);
  private readonly diariesApi = inject(DiariesApiService);
  private readonly docTypesApi = inject(DocumentsTypeApiService);
  private readonly launchTypesApi = inject(LaunchTypesApiService);
  private readonly accountsApi = inject(AccountsApiService);
  private readonly companyCtx = inject(CompanyContextService);
  private readonly perms = inject(PermissionService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  filters = signal<AccountingFilters>({ query: '', status: '', diaryId: null, documentTypeId: null, launchTypeId: null, dateFrom: '', dateTo: '' });
  page = signal<number>(0);
  pageSize = 20;

  listState = signal<LoadState<readonly Release[]>>({ kind: 'loading' });
  exercises = signal<readonly Exercise[]>([]);
  diaries = signal<readonly Diary[]>([]);
  docTypes = signal<readonly DocumentType[]>([]);
  launchTypes = signal<readonly LaunchType[]>([]);
  accounts = signal<readonly BackendAccount[]>([]);

  detail = signal<Release | null>(null);
  detailLines = signal<readonly ReleaseLine[]>([]);
  balance = signal<ReleaseBalanceCheck | null>(null);

  showCreateModal = false;
  showAi = false;
  showAnnul = false;
  editingId = signal<number | null>(null);
  formDate = signal<string>('');
  formExercicio = signal<number | null>(null);
  formDiary = signal<number | null>(null);
  formLaunchType = signal<number | null>(null);
  formDocType = signal<number | null>(null);
  formDocNumber = signal<string>('');
  formDesc = signal<string>('');
  saving = signal<boolean>(false);

  annulReason = signal<string>('');
  jobState = signal<{ readonly state: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'; readonly title: string; readonly message: string; readonly jobId: string | null } | null>(null);

  private queryDebounce: ReturnType<typeof setTimeout> | null = null;
  private activeRequest: { abort: () => void } | null = null;

  selectedExerciseId = signal<number | null>(null);

  activeExercise = computed<Exercise | null>(() => {
    const id = this.selectedExerciseId();
    if (id !== null) return this.exercises().find((e) => e.id === id) ?? null;
    return this.exercises().find((e) => e.selected === 1) ?? this.exercises()[0] ?? null;
  });

  activeExerciseForForm = computed<Exercise | null>(() => {
    const id = this.formExercicio();
    if (id !== null) return this.exercises().find((e) => e.id === id) ?? null;
    return this.activeExercise();
  });

  companyName = computed<string | null>(() => this.companyCtx.activeCompany()?.name ?? null);
  activeExerciseLabel = computed<string>(() => {
    const ex = this.activeExercise();
    return ex ? `exercício ${ex.fiscalYear}` : '';
  });
  filterStatusLabel = computed<string>(() => {
    switch (this.filters().status) {
      case '0': return 'RASCUNHO';
      case '1': return 'CONFIRMADO';
      case '2': return 'CANCELADO';
      case '3': return 'ANULADO';
      default: return 'Todos estados';
    }
  });

  filteredList = computed<readonly Release[]>(() => {
    const s = this.listState();
    if (s.kind !== 'success') return [];
    const q = this.filters().query.toLowerCase().trim();
    let data = s.data;
    if (q) data = data.filter((r) => r.number.toLowerCase().includes(q) || (r.description ?? '').toLowerCase().includes(q) || (r.documentNumber ?? '').toLowerCase().includes(q));
    if (this.filters().diaryId !== null) data = data.filter((r) => r.idDiary === this.filters().diaryId);
    if (this.filters().documentTypeId !== null) data = data.filter((r) => r.idDocumentsType === this.filters().documentTypeId);
    if (this.filters().launchTypeId !== null) data = data.filter((r) => r.idLaunchType === this.filters().launchTypeId);
    if (this.filters().dateFrom) data = data.filter((r) => r.documentDate >= this.filters().dateFrom);
    if (this.filters().dateTo) data = data.filter((r) => r.documentDate <= this.filters().dateTo);
    return data;
  });

  totalLabel = computed<string>(() => {
    const s = this.listState();
    return s.kind === 'success' ? String(s.data!.length) : '—';
  });
  confirmedLabel = computed<string>(() => {
    const s = this.listState();
    return s.kind === 'success' ? String(s.data.filter((r) => r.status === 1).length) : '—';
  });
  draftLabel = computed<string>(() => {
    const s = this.listState();
    return s.kind === 'success' ? String(s.data.filter((r) => r.status === 0).length) : '—';
  });
  annulledLabel = computed<string>(() => {
    const s = this.listState();
    return s.kind === 'success' ? String(s.data.filter((r) => r.status === 3).length) : '—';
  });

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canDelete = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_DELETE'));
  canApprove = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_APPROVE'));
  canUseAi = computed<boolean>(() => this.perms.hasPermission('AI_USE'));

  hasActiveFilters = computed<boolean>(() => {
    const f = this.filters();
    return !!f.query || !!f.status || f.diaryId !== null || f.documentTypeId !== null || f.launchTypeId !== null || !!f.dateFrom || !!f.dateTo;
  });

  constructor() {
    effect(() => {
      // sync filters+page to URL for browser back support
      const f = this.filters();
      const p = this.page();
      const sel = this.selectedExerciseId();
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {
          q: f.query || null,
          status: f.status || null,
          diary: f.diaryId,
          page: p || null,
          exercicie: sel,
        },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });
  }

  ngOnInit(): void {
    // restore from URL
    const qp = this.route.snapshot.queryParams as Record<string, string>;
    if (qp['q']) this.filters.update((f) => ({ ...f, query: qp['q'] }));
    if (qp['status']) this.filters.update((f) => ({ ...f, status: qp['status'] }));
    if (qp['diary']) this.filters.update((f) => ({ ...f, diaryId: Number(qp['diary']) }));
    if (qp['page']) this.page.set(Number(qp['page']) || 0);
    if (qp['exercicie']) this.selectedExerciseId.set(Number(qp['exercicie']));
    const detailId = qp['id'] ? Number(qp['id']) : null;
    this.loadAux(detailId);
    this.reload();
    // deep link via /accounting/lancamentos/:id not required — query param id suffices
  }

  loadAux(prefetchDetailId: number | null): void {
    this.exercisesApi.list().subscribe({
      next: (d) => {
        this.exercises.set(d);
        if (this.selectedExerciseId() === null) {
          const sel = d.find((e) => e.selected === 1) ?? d[0] ?? null;
          if (sel) this.selectedExerciseId.set(sel.id);
        }
        if (prefetchDetailId !== null) {
          this.releasesApi.getById(prefetchDetailId).subscribe({ next: (r) => this.openDetail(r) });
        }
        // Recarregar depois dos exercícios carregarem: o reload inicial em ngOnInit
        // corre antes de selectedExerciseId existir e devolvia lista vazia.
        this.reload();
      },
    });
    this.diariesApi.list().subscribe({ next: (d) => this.diaries.set(d) });
    this.docTypesApi.list().subscribe({ next: (d) => this.docTypes.set(d) });
    this.launchTypesApi.list().subscribe({ next: (d) => this.launchTypes.set(d) });
    this.accountsApi.list().subscribe({ next: (d) => this.accounts.set(d) });
  }

  reload(): void {
    const exId = this.activeExercise()?.id;
    if (!exId) {
      this.listState.set({ kind: 'success', data: [] });
      return;
    }
    // cancel previous if abortable
    if (this.activeRequest) {
      try { this.activeRequest.abort(); } catch { /* ignore */ }
      this.activeRequest = null;
    }
    this.listState.set({ kind: 'loading' });
    const status = this.filters().status !== '' ? Number(this.filters().status) : undefined;
    // simple abort via subscription teardown is handled by not overwriting with stale
    const reqId = Math.random();
    (this as unknown as { _reqId: number })._reqId = reqId;
    this.releasesApi.list({ idExercicie: exId, status, page: this.page(), pageSize: this.pageSize }).subscribe({
      next: (data) => {
        if ((this as unknown as { _reqId: number })._reqId !== reqId) return; // stale cancellation
        this.listState.set({ kind: 'success', data });
      },
      error: (err: unknown) => {
        if ((this as unknown as { _reqId: number })._reqId !== reqId) return;
        this.listState.set({ kind: 'error', message: this.toMessage(err) });
      },
    });
  }

  onFiltersChange(next: AccountingFilters): void {
    // debounce query 300ms
    if (next.query !== this.filters().query) {
      if (this.queryDebounce) clearTimeout(this.queryDebounce);
      this.queryDebounce = setTimeout(() => {
        this.filters.set(next);
        this.page.set(0);
        this.reload();
      }, 350);
      // optimistic immediate for non-query
      this.filters.set({ ...next });
      return;
    }
    this.filters.set(next);
    this.page.set(0);
    this.reload();
  }

  onExerciseChange(id: number | null): void {
    this.selectedExerciseId.set(id);
    this.page.set(0);
    this.detail.set(null);
    this.reload();
  }

  clearFilters(): void {
    this.filters.set({ query: '', status: '', diaryId: null, documentTypeId: null, launchTypeId: null, dateFrom: '', dateTo: '' });
    this.page.set(0);
    this.reload();
  }

  prevPage(): void {
    if (this.page() > 0) { this.page.set(this.page() - 1); this.reload(); }
  }
  nextPage(): void { this.page.set(this.page() + 1); this.reload(); }

  openDetail(r: Release): void {
    this.detail.set(r);
    this.detailLines.set(r.lines ?? []);
    void this.router.navigate([], { relativeTo: this.route, queryParams: { id: r.id }, queryParamsHandling: 'merge' });
    this.releasesApi.checkBalance(r.id).subscribe({
      next: (b) => this.balance.set({ balanced: b.balanced, totalDebit: Number(b.totalDebit), totalCredit: Number(b.totalCredit), difference: Number(b.difference), lineCount: b.lineCount }),
      error: () => this.balance.set(null),
    });
    this.releasesApi.listLines(r.id).subscribe({ next: (lines) => this.detailLines.set(lines) });
  }

  closeDetail(): void {
    this.detail.set(null);
    void this.router.navigate([], { relativeTo: this.route, queryParams: { id: null }, queryParamsHandling: 'merge' });
  }

  openCreate(): void {
    if (!this.canWrite()) {
      console.warn('[Lancamentos] openCreate bloqueado — sem ACCOUNTING_WRITE');
      return;
    }
    console.debug('[Lancamentos] navegar para /accounting/movimentos/new');
    void this.router.navigateByUrl('/accounting/movimentos/new').then((ok) => {
      if (!ok) {
        console.warn('[Lancamentos] navigateByUrl falhou, fallback para /accounting/lancamentos/new');
        void this.router.navigate(['/accounting', 'lancamentos', 'new']);
      }
    }).catch((e) => {
      console.error('[Lancamentos] erro navegação', e);
      window.location.href = '/accounting/movimentos/new';
    });
  }

  openEdit(r: Release): void {
    this.editingId.set(r.id);
    this.formDate.set(r.documentDate.slice(0, 10));
    this.formExercicio.set(r.idExercicie);
    this.formDiary.set(r.idDiary);
    this.formLaunchType.set(r.idLaunchType);
    this.formDocType.set(r.idDocumentsType);
    this.formDocNumber.set(r.documentNumber ?? '');
    this.formDesc.set(r.description ?? '');
    this.showCreateModal = true;
  }

  openAi(): void { this.showAi = true; }

  onApplyAi(l: AiLancamento): void {
    this.showAi = false;
    if (this.detail() && this.detail()!.status === 0) {
      const releaseId = this.detail()!.id;
      const all = [...l.debitos.map((d) => ({ code: d.conta, debit: d.valor_kz, credit: 0 })), ...l.creditos.map((c) => ({ code: c.conta, debit: 0, credit: c.valor_kz }))];
      const ops = all.map((item) => {
        const acc = this.accounts().find((a) => a.code === item.code);
        if (!acc) return null;
        return this.releasesApi.createLine(releaseId, {
          idRelease: releaseId,
          idAccount: acc.id,
          description: l.tipo,
          debit: item.debit || undefined,
          credit: item.credit || undefined,
          coin: 'AOA',
        });
      }).filter((o) => o !== null);
      const next = (idx: number): void => {
        if (idx >= ops.length) {
          this.releasesApi.getById(releaseId).subscribe({ next: (r) => { this.detail.set(r); this.detailLines.set(r.lines); this.reload(); } });
          return;
        }
        (ops[idx] as unknown as { subscribe: (o: { next: () => void; error: () => void }) => void }).subscribe({
          next: () => next(idx + 1),
          error: () => next(idx + 1),
        });
      };
      next(0);
    } else {
      this.formDesc.set(l.justificacao.slice(0, 240));
    }
  }

  canSave = computed<boolean>(() => {
    const d = this.formDate();
    return !!d && !!this.formExercicio() && !!this.formDiary() && !!this.formLaunchType() && !!this.formDocType() && d <= this.today() && !this.isSystemType(this.formLaunchType() ?? -1);
  });

  save(): void {
    if (!this.canSave()) return;
    this.saving.set(true);
    const payload = {
      documentDate: this.formDate(),
      idExercicie: this.formExercicio() as number,
      idDiary: this.formDiary() as number,
      idLaunchType: this.formLaunchType() as number,
      idDocumentsType: this.formDocType() as number,
      documentNumber: this.formDocNumber().trim() || undefined,
      description: this.formDesc().trim() || undefined,
    };
    const req = this.editingId()
      ? this.releasesApi.update(this.editingId() as number, payload)
      : this.releasesApi.create(payload);
    req.subscribe({
      next: (r) => {
        this.saving.set(false);
        this.showCreateModal = false;
        this.detail.set(r);
        this.detailLines.set(r.lines);
        this.reload();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.listState.set({ kind: 'error', message: this.toMessage(err) });
      },
    });
  }

  onAddLine(req: NewLineRequest): void {
    const releaseId = this.detail()?.id;
    if (!releaseId) return;
    this.releasesApi.createLine(releaseId, {
      idRelease: releaseId,
      idAccount: req.idAccount,
      description: req.description,
      debit: req.debit,
      credit: req.credit,
      coin: req.coin,
      exchangeRate: req.exchangeRate,
    }).subscribe({
      next: () => {
        this.releasesApi.getById(releaseId).subscribe({ next: (r) => { this.detail.set(r); this.detailLines.set(r.lines); } });
        this.releasesApi.checkBalance(releaseId).subscribe({ next: (b) => this.balance.set({ balanced: b.balanced, totalDebit: Number(b.totalDebit), totalCredit: Number(b.totalCredit), difference: Number(b.difference), lineCount: b.lineCount }) });
        this.reload();
      },
      error: (err: unknown) => this.listState.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  removeLine(line: ReleaseLine): void {
    const releaseId = this.detail()?.id;
    if (!releaseId) return;
    this.releasesApi.deleteLine(releaseId, line.id).subscribe({
      next: () => {
        this.releasesApi.getById(releaseId).subscribe({ next: (r) => { this.detail.set(r); this.detailLines.set(r.lines); } });
        this.reload();
      },
    });
  }

  confirmRelease(r: Release): void {
    if (!this.canApprove()) return;
    this.jobState.set({ state: 'QUEUED', title: 'Confirmação em processamento…', message: `Movimento ${r.number} enviado para fila.`, jobId: null });
    this.releasesApi.confirm(r.id).subscribe({
      next: (job) => {
        this.jobState.set({ state: 'QUEUED', title: 'Confirmação em fila', message: job.message ?? 'Aguardando processamento.', jobId: job.jobId });
        this.pollJob(job.jobId, r.id);
      },
      error: (err: unknown) => this.jobState.set({ state: 'FAILED', title: 'Falha ao confirmar', message: this.toMessage(err), jobId: null }),
    });
  }

  deleteDraft(r: Release): void {
    this.releasesApi.delete(r.id).subscribe({
      next: () => { this.closeDetail(); this.reload(); },
      error: (err: unknown) => this.listState.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  cancelDraft(r: Release): void {
    this.releasesApi.cancel(r.id).subscribe({
      next: () => { this.closeDetail(); this.reload(); },
      error: (err: unknown) => this.listState.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  doAnnul(): void {
    const r = this.detail();
    const reason = this.annulReason().trim();
    if (!r || !reason) return;
    this.releasesApi.annul(r.id, { reason }).subscribe({
      next: (updated) => { this.showAnnul=false; this.annulReason.set(''); this.detail.set(updated); this.reload(); },
      error: (err: unknown) => this.listState.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  private pollJob(jobId: string, releaseId: number): void {
    let attempts = 0;
    const max = 30;
    const interval = window.setInterval(() => {
      attempts++;
      this.jobsApi.getJob(jobId).subscribe({
        next: (job) => {
          const s = (job.status ?? '').toUpperCase();
          if (s === 'COMPLETED' || s === 'FAILED') {
            window.clearInterval(interval);
            if (s === 'COMPLETED') {
              this.jobState.set({ state: 'COMPLETED', title: 'Lançamento confirmado', message: `Movimento ${releaseId} confirmado com sucesso.`, jobId });
              this.releasesApi.getById(releaseId).subscribe({ next: (r) => this.detail.set(r) });
              this.reload();
              window.setTimeout(() => this.jobState.set(null), 4000);
            } else {
              this.jobState.set({ state: 'FAILED', title: 'Falha na confirmação', message: job.error ?? 'Erro no processamento.', jobId });
            }
          } else {
            this.jobState.set({ state: 'PROCESSING', title: 'Confirmação em processamento…', message: `Tentativa ${attempts}/${max}`, jobId });
          }
          if (attempts >= max) {
            window.clearInterval(interval);
            this.jobState.set({ state: 'FAILED', title: 'Timeout', message: 'Tempo limite excedido ao aguardar confirmação.', jobId });
          }
        },
        error: () => {
          if (attempts >= max) {
            window.clearInterval(interval);
            this.jobState.set({ state: 'FAILED', title: 'Erro ao consultar job', message: 'Não foi possível verificar o estado.', jobId });
          }
        },
      });
    }, 2000);
  }

  isSystemType(id: number): boolean { return id === 2 || id === 3; }
  diaryName(id: number): string { return this.diaries().find((d) => d.id === id)?.name ?? String(id); }
  statusLabel(code: number): string {
    if (code===1) return 'CONFIRMADO';
    if (code===2) return 'CANCELADO';
    if (code===3) return 'ANULADO';
    return 'RASCUNHO';
  }
  badgeClass(code: number): string {
    if (code===1) return 'green';
    if (code===0) return 'amber';
    if (code===3) return 'red';
    return 'gray';
  }
  fmt(v: number | string): string {
    const n = typeof v === 'string' ? Number(v) : v;
    if (!Number.isFinite(n)) return String(v);
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' Kz';
  }
  val(event: Event): string { return (event.target as HTMLInputElement).value; }
  numValSelect(event: Event): number | null {
    const v = (event.target as HTMLSelectElement).value;
    const n = Number(v);
    return Number.isFinite(n) && v !== '' ? n : null;
  }
  today(): string { return new Date().toISOString().slice(0, 10); }
  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    if (typeof err === 'object' && err !== null && 'error' in err) {
      const e = (err as { error: { message?: string } }).error;
      if (e?.message) return e.message;
    }
    return 'Erro ao processar lançamento.';
  }
}
