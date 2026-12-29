import { Component, OnInit, computed, inject, signal, effect, OnDestroy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { AccountingContextBarComponent } from '../../components/accounting-context-bar/accounting-context-bar.component';
import { BalanceCardComponent } from '../../components/balance-card/balance-card.component';
import { AccountAutocompleteComponent } from '../../components/account-autocomplete/account-autocomplete.component';
import { ReleasesApiService } from '../../services/releases-api.service';
import { ExercisesApiService } from '../../services/exercises-api.service';
import { DiariesApiService } from '../../services/diaries-api.service';
import { DocumentsTypeApiService } from '../../services/documents-type-api.service';
import { LaunchTypesApiService } from '../../services/launch-types-api.service';
import { AccountsApiService } from '../../services/accounts-api.service';
import { AccountingIaService } from '../../services/accounting-ia.service';
import { CurrenciesApiService } from '../../services/currencies-api.service';
import { JobsApiService, AccountingJob } from '../../services/jobs-api.service';
import type { Currency } from '../../models/currency.model';
import type { CreateReleaseRequest, Release } from '../../models/release.model';
import { CompanyContextService } from '../../../../core/services/company-context.service';
import { PermissionService } from '../../../../core/services/permission.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { Exercise } from '../../models/exercise.model';
import type { BackendAccount } from '../../models/account-backend.model';
import type { Diary } from '../../models/diary.model';
import type { DocumentType } from '../../models/document-type.model';
import type { LaunchType } from '../../models/launch-type.model';
import type { AiClassifyRequest } from '../../models/ia.model';
import { isSystemLaunchType } from '../../models/launch-type.model';

// Typed reactive forms
interface LineForm {
  readonly accountId: FormControl<number | null>;
  readonly description: FormControl<string>;
  readonly debit: FormControl<number | null>;
  readonly credit: FormControl<number | null>;
  readonly coin: FormControl<string>;
  readonly exchangeRate: FormControl<number | null>;
}

interface HeaderForm {
  readonly date: FormControl<string>;
  readonly exerciseId: FormControl<number | null>;
  readonly diaryId: FormControl<number | null>;
  readonly launchTypeId: FormControl<number | null>;
  readonly documentTypeId: FormControl<number | null>;
  readonly documentNumber: FormControl<string>;
  readonly description: FormControl<string>;
}

type AiLineState =
  | { readonly kind: 'IDLE' }
  | { readonly kind: 'ANALYZING' }
  | { readonly kind: 'SUGGESTED'; readonly accountCode: string; readonly accountName: string; readonly debit: number; readonly credit: number; readonly reason: string; readonly fromCache?: boolean }
  | { readonly kind: 'REVIEWED' }
  | { readonly kind: 'ERROR'; readonly message: string };

@Component({
  selector: 'app-release-editor-page',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe, PageHeaderComponent, AccountingContextBarComponent, BalanceCardComponent, AccountAutocompleteComponent],
  styles: [`
    .editor-layout { display: grid; grid-template-columns: 1fr; gap: 12px; align-items: start; }
    .editor-layout > * { min-width: 0; }
    .ai-panel { position: static; }
    @media (min-width: 1024px) {
      .editor-layout { grid-template-columns: 1fr 340px; gap: 12px; }
      .ai-panel { position: sticky; top: 16px; align-self: start; margin-left: -4px; }
      .ai-panel .card { border-left: 3px solid var(--violet); box-shadow: var(--shadow-md); }
    }
    @media (max-width: 768px) {
      .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
      .table-wrap table { min-width: 650px; }
      .form-row.three { grid-template-columns: 1fr !important; }
      .card { padding: 12px; }
      .ai-panel { margin-top: -8px; }
    }
  `],
  template: `
    <app-page-header title="Novo Movimento" moduleLabel="Contabilidade" description="Página completa de trabalho contabilístico — IA em tempo real" />
    
    <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:10px">
      <button class="btn sm" type="button" (click)="goBack()"><i class="fa-solid fa-arrow-left"></i> Voltar para Movimentos</button>
      <span class="badge amber">RASCUNHO</span>
      <span class="mini">Contabilidade &gt; Movimentos &gt; Novo Movimento</span>
      <span style="margin-left:auto" class="mini">Empresa: {{ companyName() }} · Exercício: {{ activeExercise()?.fiscalYear ?? '—' }}</span>
    </div>

    <app-accounting-context-bar [exercise]="activeExercise()" [companyName]="companyName()" />

    @if (errorMessage()) {
      <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
        <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div><h4>Não foi possível guardar o lançamento</h4><p>{{ errorMessage()! }}</p></div>
        <button class="btn sm" type="button" (click)="errorMessage.set(null)">Fechar</button>
      </div>
    }

    <div class="editor-layout">
      <!-- LEFT: FORM -->
      <div>
        <div class="card">
          <div class="card-head"><h3><i class="fa-solid fa-file-lines"></i> Dados do lançamento</h3></div>
          <form [formGroup]="headerGroup">
            <div class="form-row three">
              <div class="form-group"><label>Data <span class="req">*</span></label><input type="date" formControlName="date" /></div>
              <div class="form-group"><label>Exercício <span class="req">*</span></label>
                <select formControlName="exerciseId">
                  <option [ngValue]="null">—</option>
                  @for (e of exercises(); track e.id) { <option [ngValue]="e.id">{{ e.name }} ({{ e.fiscalYear }})</option> }
                </select>
              </div>
              <div class="form-group"><label>Diário <span class="req">*</span></label>
                <select formControlName="diaryId">
                  <option [ngValue]="null">—</option>
                  @for (d of diaries(); track d.id) { <option [ngValue]="d.id">{{ d.name }}</option> }
                </select>
              </div>
            </div>
            <div class="form-row three">
              <div class="form-group"><label>Tipo lançamento <span class="req">*</span></label>
                <select formControlName="launchTypeId">
                  <option [ngValue]="null">—</option>
                  @for (t of launchTypes(); track t.id) { <option [ngValue]="t.id" [disabled]="isSystem(t.id)">{{ t.name }}</option> }
                </select>
              </div>
              <div class="form-group"><label>Tipo documento <span class="req">*</span></label>
                <select formControlName="documentTypeId">
                  <option [ngValue]="null">—</option>
                  @for (d of docTypes(); track d.id) { <option [ngValue]="d.id">{{ d.name }}</option> }
                </select>
              </div>
              <div class="form-group"><label>Nº documento</label><input type="text" formControlName="documentNumber" placeholder="FT2026-0001" /></div>
            </div>
            <div class="form-group"><label>Descrição</label><textarea rows="2" formControlName="description" placeholder="Descrição global do movimento"></textarea></div>
            @if (headerGroup.controls.date.value && activeExerciseForForm() && (headerGroup.controls.date.value < activeExerciseForForm()!.startDate.slice(0,10) || headerGroup.controls.date.value > activeExerciseForForm()!.endDate.slice(0,10))) {
              <p class="mini" style="color:var(--red)">Data fora do exercício {{ activeExerciseForForm()!.startDate.slice(0,10) }} → {{ activeExerciseForForm()!.endDate.slice(0,10) }}</p>
            }
          </form>
        </div>

        <div class="card">
          <div class="card-head">
            <h3><i class="fa-solid fa-table"></i> Linhas do lançamento</h3>
            <button class="btn sm primary" type="button" (click)="addLine()"><i class="fa-solid fa-plus"></i> Adicionar linha</button>
          </div>

          <div class="table-wrap">
            <table>
              <thead><tr><th style="width:22%">Conta</th><th>Descrição</th><th style="text-align:right">Débito</th><th style="text-align:right">Crédito</th><th>Moeda</th><th>Taxa</th><th></th></tr></thead>
              <tbody>
                @for (group of linesArray.controls; track $index) {
                  <tr [style.background]="selectedLineIndex() === $index ? 'var(--blue-soft)' : ''" (click)="selectLine($index)" class="clickable">
                    <td>
                      <app-account-autocomplete [selectedAccount]="getAccountForLine($index)" (selectedAccountChange)="onAccountSelected($index, $event)" placeholder="Código ou descrição..."></app-account-autocomplete>
                      @if (aiStates()[$index]; as s) {
                        @if (s.kind === 'ANALYZING') { <span class="mini" style="color:var(--violet)"><i class="fa-solid fa-spinner fa-spin"></i> Analisando...</span> }
                        @if (s.kind === 'SUGGESTED') { <span class="badge violet">SUGESTÃO IA</span> }
                        @if (s.kind === 'REVIEWED') { <span class="badge gray">REVISTO</span> }
                        @if (s.kind === 'ERROR') { <span class="mini" style="color:var(--red)">Não foi possível classificar</span> }
                      }
                    </td>
                    <td><input type="text" [formControl]="group.controls.description" placeholder="Descrição da linha" style="width:100%; padding:6px; border:1px solid var(--border); border-radius:6px" /></td>
                    <td><input type="number" [formControl]="group.controls.debit" placeholder="0.00" style="width:100%; padding:6px; border:1px solid var(--border); border-radius:6px; text-align:right" /></td>
                    <td><input type="number" [formControl]="group.controls.credit" placeholder="0.00" style="width:100%; padding:6px; border:1px solid var(--border); border-radius:6px; text-align:right" /></td>
                    <td>
                      <select [formControl]="group.controls.coin" (change)="onCoinChange($index)" style="width:90px; padding:6px; border:1px solid var(--border); border-radius:6px">
                        @for (c of currencies(); track c.id) { <option [value]="c.code">{{ c.code }} ({{ c.symbol }})</option> }
                      </select>
                    </td>
                    <td><input type="number" [formControl]="group.controls.exchangeRate" [readonly]="isBaseCoin(group.controls.coin.value)" placeholder="1.0" style="width:80px; padding:6px; border:1px solid var(--border); border-radius:6px; background: isBaseCoin(group.controls.coin.value) ? 'var(--surface-2)' : 'var(--surface)'" /></td>
                    <td>
                      <button class="btn sm" type="button" (click)="duplicateLine($index)"><i class="fa-solid fa-copy"></i></button>
                      <button class="btn sm danger" type="button" (click)="removeLine($index)"><i class="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                }
                @if (linesArray.length === 0) { <tr><td colspan="7" style="text-align:center" class="mini">Sem linhas. Adicione pelo menos 2.</td></tr> }
              </tbody>
            </table>
          </div>
          <p class="mini" style="margin-top:8px">Débito e crédito não podem ser ambos &gt;0. Se moeda ≠ AOA, taxa obrigatória. Focus automático na nova linha.</p>
        </div>

          <app-balance-card [data]="balance()" [lineCount]="linesArray.length" hint="Totais actualizados em tempo real; o equilíbrio é verificado ao confirmar." />

        <div style="position:sticky; bottom:0; background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:12px; display:flex; flex-wrap:wrap; gap:8px; justify-content:flex-end; margin-top:12px; z-index:10">
          <button class="btn" type="button" (click)="goBack()">Cancelar</button>
          <button class="btn primary" type="button" (click)="saveDraft()" [disabled]="!canSave() || saving()">{{ saving() ? 'A guardar...' : 'Guardar rascunho' }}</button>
          <button class="btn primary" type="button" (click)="confirm()" [disabled]="!canConfirm() || confirming()" style="background:var(--green); border-color:var(--green)">{{ confirming() ? 'A confirmar...' : 'Confirmar lançamento' }}</button>
        </div>
      </div>

      <!-- RIGHT: AI PANEL (desktop sticky, tablet collapsible, mobile drawer) -->
      <div class="ai-panel">
        <div class="card" style="padding:14px">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px">
            <h3 style="font-size:13px; font-weight:800; display:flex; gap:8px; align-items:center"><i class="fa-solid fa-wand-magic-sparkles" style="color:var(--violet)"></i> Assistente IA</h3>
            <span class="badge" [class]="aiOnline() ? 'green' : 'red'">{{ aiOnline() ? '● Disponível' : '● Indisponível' }}</span>
          </div>
          <p class="mini" style="margin-bottom:10px">IA contextual, assíncrona, não bloqueante. Sugestão → revisão humana → rascunho → confirmação.</p>

          @if (selectedLineIndex() !== null) {
            <div style="background:var(--surface-2); border:1px solid var(--border); border-radius:8px; padding:10px; margin-bottom:10px">
              <div class="mini" style="font-weight:700">Linha selecionada #{{ selectedLineIndex()! + 1 }}</div>
              <div class="mini">Descrição: {{ linesArray.at(selectedLineIndex()!)!.controls.description.value || '—' }}</div>
              @if (aiStates()[selectedLineIndex()!]; as s) {
                @if (s.kind === 'ANALYZING') { <div class="mini" style="color:var(--violet)"><i class="fa-solid fa-spinner fa-spin"></i> Analisando...</div> }
                @if (s.kind === 'SUGGESTED') {
                  <div style="margin-top:8px">
                    <div><b>{{ s.accountCode }}</b> — {{ s.accountName }}</div>
                    <div class="mini">Débito: {{ s.debit }} · Crédito: {{ s.credit }}</div>
                    <div class="mini">{{ s.reason }}</div>
                    @if (s.fromCache) { <span class="badge gray">cache</span> }
                    <button class="btn primary sm" type="button" (click)="applySuggestion(selectedLineIndex()!)" style="margin-top:6px">Aplicar</button>
                  </div>
                }
                @if (s.kind === 'ERROR') { <div class="mini" style="color:var(--red)">{{ s.message }}</div> }
                @if (s.kind === 'IDLE') { <div class="mini">Aguardando descrição (mín. 3 chars)...</div> }
              }
            </div>
          } @else {
            <div class="mini" style="text-align:center; padding:12px">Selecione uma linha para ver sugestão contextual.</div>
          }

          <div style="border-top:1px solid var(--border); padding-top:10px; margin-top:10px">
            <h4 style="font-size:11px; font-weight:700; margin-bottom:6px">Live — linhas</h4>
            @for (s of aiStates(); track $index) {
              <div style="display:flex; gap:8px; align-items:center; padding:6px; border-radius:6px" [style.background]="selectedLineIndex() === $index ? 'var(--blue-soft)' : ''">
                <span class="mini">Linha {{ $index + 1 }}</span>
                @if (s.kind === 'IDLE') { <span class="badge gray">Aguardando</span> }
                @if (s.kind === 'ANALYZING') { <span class="badge violet">Analisando...</span> }
                @if (s.kind === 'SUGGESTED') { <span class="badge green">✓ Classificada</span> }
                @if (s.kind === 'REVIEWED') { <span class="badge blue">Revisto</span> }
                @if (s.kind === 'ERROR') { <span class="badge red">Erro</span> }
              </div>
            }
          </div>

          <div style="margin-top:10px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; text-align:center">
            <div><div class="mini">Débito</div><b>{{ totals().debit | number }}</b></div>
            <div><div class="mini">Crédito</div><b>{{ totals().credit | number }}</b></div>
            <div><div class="mini">Diferença</div><b [style.color]="totals().balanced ? 'var(--green)' : 'var(--red)'">{{ totals().difference | number }}</b></div>
          </div>
          <p class="mini" style="margin-top:6px; text-align:center">{{ totals().balanced ? 'EQUILIBRADO' : 'NÃO EQUILIBRADO' }}</p>
        </div>
      </div>
    </div>
  `,
})
export class ReleaseEditorPage implements OnInit, OnDestroy {
  private readonly releasesApi = inject(ReleasesApiService);
  private readonly exercisesApi = inject(ExercisesApiService);
  private readonly diariesApi = inject(DiariesApiService);
  private readonly docTypesApi = inject(DocumentsTypeApiService);
  private readonly launchTypesApi = inject(LaunchTypesApiService);
  private readonly accountsApi = inject(AccountsApiService);
  private readonly currenciesApi = inject(CurrenciesApiService);
  private readonly ia = inject(AccountingIaService);
  private readonly companyCtx = inject(CompanyContextService);
  private readonly perms = inject(PermissionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly jobsApi = inject(JobsApiService);
  private readonly notify = inject(NotificationService);

  errorMessage = signal<string | null>(null);

  headerGroup = new FormGroup<HeaderForm>({
    date: new FormControl<string>(new Date().toISOString().slice(0,10), { nonNullable: true, validators: [Validators.required] }),
    exerciseId: new FormControl<number | null>(null, { validators: [Validators.required] }),
    diaryId: new FormControl<number | null>(null, { validators: [Validators.required] }),
    launchTypeId: new FormControl<number | null>(null, { validators: [Validators.required] }),
    documentTypeId: new FormControl<number | null>(null, { validators: [Validators.required] }),
    documentNumber: new FormControl<string>('', { nonNullable: true }),
    description: new FormControl<string>('', { nonNullable: true }),
  });

  linesArray = new FormArray<FormGroup<LineForm>>([]);
  private readonly headerValue = toSignal(this.headerGroup.valueChanges, { initialValue: this.headerGroup.getRawValue() });
  private readonly headerStatus = toSignal(this.headerGroup.statusChanges, { initialValue: this.headerGroup.status });
  private readonly linesValue = toSignal(this.linesArray.valueChanges, { initialValue: this.linesArray.getRawValue() });
  aiStates = signal<readonly AiLineState[]>([]);
  aiOnline = signal<boolean>(true);
  selectedLineIndex = signal<number | null>(null);

  exercises = signal<readonly Exercise[]>([]);
  diaries = signal<readonly Diary[]>([]);
  docTypes = signal<readonly DocumentType[]>([]);
  launchTypes = signal<readonly LaunchType[]>([]);
  accounts = signal<readonly BackendAccount[]>([]);
  currencies = signal<readonly Currency[]>([]);

  saving = signal<boolean>(false);
  confirming = signal<boolean>(false);
  private timers = new Map<number, ReturnType<typeof setTimeout>>();
  private revisions = new Map<number, number>();
  private lastPayload = new Map<number, string>();

  activeExercise = computed<Exercise | null>(() => this.exercises().find(e => e.selected === 1) ?? this.exercises()[0] ?? null);
  activeExerciseForForm = computed<Exercise | null>(() => {
    const id = this.headerValue().exerciseId;
    return this.exercises().find(e => e.id === id) ?? this.activeExercise();
  });
  companyName = computed<string | null>(() => this.companyCtx.activeCompany()?.name ?? null);

  totals = computed<{ readonly debit: number; readonly credit: number; readonly difference: number; readonly balanced: boolean }>(() => {
    let debit = 0;
    let credit = 0;
    const lines = this.linesValue();
    for (const g of lines) {
      debit += Number(g.debit ?? 0);
      credit += Number(g.credit ?? 0);
    }
    const diff = Math.round((debit - credit) * 100) / 100;
    return { debit, credit, difference: diff, balanced: lines.length >= 2 && diff === 0 };
  });

  balance = computed(() => {
    const t = this.totals();
    return { balanced: t.balanced, totalDebit: t.debit, totalCredit: t.credit, difference: t.difference, lineCount: this.linesValue().length };
  });

  canSave = computed<boolean>(() => this.headerStatus() === 'VALID' && !this.isSystem(this.headerValue().launchTypeId ?? -1));

  canConfirm = computed<boolean>(() => {
    if (!this.canSave()) return false;
    const validLines = this.linesValue().filter((g) => {
      const d = Number(g.debit ?? 0);
      const c = Number(g.credit ?? 0);
      return g.accountId !== null && ((d > 0 && c === 0) || (c > 0 && d === 0));
    }).length;
    return validLines >= 2 && this.totals().balanced;
  });

  constructor() {
    // Live IA: observa mudanças em cada linha com debounce
    effect(() => {
      // reage a mudanças no array (add/remove)
      void this.linesArray.length;
    });
  }

  ngOnInit(): void {
    this.exercisesApi.list().subscribe(d => {
      this.exercises.set(d);
      const sel = d.find(e => e.selected === 1) ?? d[0];
      if (sel) this.headerGroup.controls.exerciseId.setValue(sel.id);
    });
    this.diariesApi.list().subscribe(d => this.diaries.set(d));
    this.docTypesApi.list().subscribe(d => this.docTypes.set(d));
    this.launchTypesApi.list().subscribe(d => this.launchTypes.set(d));
    this.accountsApi.list().subscribe(d => this.accounts.set(d));
    this.currenciesApi.list().subscribe(d => this.currencies.set(d));
    // inicia com 2 linhas vazias
    this.addLine(); this.addLine();
  }

  ngOnDestroy(): void {
    for (const t of this.timers.values()) clearTimeout(t);
  }

  goBack(): void {
    if (this.headerGroup.dirty || this.linesArray.dirty) {
      if (!confirm('Existem alterações não guardadas. Sair?')) return;
    }
    void this.router.navigateByUrl('/accounting/movimentos');
  }

  isSystem(id: number): boolean { return isSystemLaunchType(id); }

  addLine(): void {
    const group = new FormGroup<LineForm>({
      accountId: new FormControl<number | null>(null),
      description: new FormControl<string>('', { nonNullable: true }),
      debit: new FormControl<number | null>(null),
      credit: new FormControl<number | null>(null),
      coin: new FormControl<string>('AOA', { nonNullable: true }),
      exchangeRate: new FormControl<number | null>(null),
    });
    this.linesArray.push(group);
    const idx = this.linesArray.length - 1;
    this.aiStates.update(s => [...s, { kind: 'IDLE' }]);
    this.revisions.set(idx, 0);
    // debounce + deduplication per line
    group.valueChanges.subscribe(() => this.scheduleAi(idx));
    // focus
    setTimeout(() => {
      const el = document.querySelector(`tbody tr:nth-child(${idx + 1}) input`) as HTMLElement | null;
      el?.focus();
    }, 0);
  }

  duplicateLine(idx: number): void {
    const src = this.linesArray.at(idx);
    const clone = new FormGroup<LineForm>({
      accountId: new FormControl<number | null>(src.controls.accountId.value),
      description: new FormControl<string>(src.controls.description.value, { nonNullable: true }),
      debit: new FormControl<number | null>(src.controls.debit.value),
      credit: new FormControl<number | null>(src.controls.credit.value),
      coin: new FormControl<string>(src.controls.coin.value, { nonNullable: true }),
      exchangeRate: new FormControl<number | null>(src.controls.exchangeRate.value),
    });
    this.linesArray.insert(idx + 1, clone);
    this.aiStates.update(s => {
      const copy = [...s];
      copy.splice(idx + 1, 0, { kind: 'IDLE' });
      return copy;
    });
    clone.valueChanges.subscribe(() => this.scheduleAi(idx + 1));
  }

  removeLine(idx: number): void {
    this.linesArray.removeAt(idx);
    this.aiStates.update(s => s.filter((_, i) => i !== idx));
    if (this.selectedLineIndex() === idx) this.selectedLineIndex.set(null);
  }

  selectLine(idx: number): void { this.selectedLineIndex.set(idx); }

  isBaseCoin(code: string): boolean {
    const c = this.currencies().find(cur => cur.code === code);
    return c?.isBase ?? code === 'AOA';
  }

  onCoinChange(idx: number): void {
    const group = this.linesArray.at(idx);
    const code = group.controls.coin.value;
    const currency = this.currencies().find(c => c.code === code);
    if (currency) {
      if (currency.isBase) {
        group.controls.exchangeRate.setValue(null);
      } else {
        group.controls.exchangeRate.setValue(currency.exchangeRate);
      }
    }
  }

  getAccountForLine(idx: number): BackendAccount | null {
    const id = this.linesArray.at(idx)?.controls.accountId.value ?? null;
    if (id === null) return null;
    return this.accounts().find((a) => a.id === id) ?? null;
  }

  onAccountSelected(idx: number, account: BackendAccount | null): void {
    const group = this.linesArray.at(idx);
    if (!group) return;
    group.controls.accountId.setValue(account?.id ?? null);
    group.controls.accountId.markAsDirty();
    const s = this.aiStates()[idx];
    if (s && s.kind === 'SUGGESTED') {
      this.updateAiState(idx, { kind: 'REVIEWED' });
    }
  }

  private scheduleAi(idx: number): void {
    const group = this.linesArray.at(idx);
    if (!group) return;
    const desc = (group.controls.description.value ?? '').trim();
    if (desc.length < 3) {
      this.updateAiState(idx, { kind: 'IDLE' });
      return;
    }
    const payload: AiClassifyRequest = {
      descricao: desc,
      valor_base_kz: Number(group.controls.debit.value ?? group.controls.credit.value ?? 0) || undefined,
      iva_taxa: 14,
      contexto_adicional: this.headerGroup.controls.description.value || undefined,
    };
    const key = JSON.stringify(payload);
    if (this.lastPayload.get(idx) === key) return; // deduplication
    this.lastPayload.set(idx, key);
    const rev = (this.revisions.get(idx) ?? 0) + 1;
    this.revisions.set(idx, rev);
    if (this.timers.get(idx)) clearTimeout(this.timers.get(idx)!);
    this.updateAiState(idx, { kind: 'ANALYZING' });
    const timer = setTimeout(() => {
      const currentRev = this.revisions.get(idx);
      this.ia.classify(payload).subscribe({
        next: res => {
          if (this.revisions.get(idx) !== currentRev) return; // stale
          const anyRes = res as unknown as { lancamentos?: unknown[]; query?: string; responseTime?: string; fromCache?: boolean };
          if (anyRes.lancamentos && Array.isArray(anyRes.lancamentos) && anyRes.lancamentos.length) {
            const first = (anyRes.lancamentos[0] as unknown) as { debitos?: { conta: string; nome: string; valor_kz: number }[]; creditos?: { conta: string; nome: string; valor_kz: number }[]; justificacao?: string };
            const d = first.debitos?.[0];
            const c = first.creditos?.[0];
            const accountCode = d?.conta ?? c?.conta ?? '';
            const accountName = d?.nome ?? c?.nome ?? '';
            const debit = d?.valor_kz ?? 0;
            const credit = c?.valor_kz ?? 0;
            this.updateAiState(idx, { kind: 'SUGGESTED', accountCode, accountName, debit, credit, reason: (first as unknown as { justificacao?: string }).justificacao ?? 'Sugestão IA', fromCache: (anyRes as unknown as { fromCache?: boolean }).fromCache });
            this.aiOnline.set(true);
          } else {
            const err = res as unknown as { mensagem?: string };
            this.updateAiState(idx, { kind: 'ERROR', message: err.mensagem ?? 'Não foi possível classificar' });
          }
        },
        error: () => {
          if (this.revisions.get(idx) !== currentRev) return;
          this.updateAiState(idx, { kind: 'ERROR', message: 'Assistente IA indisponível' });
          this.aiOnline.set(false);
        },
      });
    }, 350);
    this.timers.set(idx, timer);
  }

  private updateAiState(idx: number, state: AiLineState): void {
    this.aiStates.update(arr => {
      const copy = [...arr];
      copy[idx] = state;
      return copy;
    });
  }

  applySuggestion(idx: number): void {
    const s = this.aiStates()[idx];
    if (!s || s.kind !== 'SUGGESTED') return;
    const group = this.linesArray.at(idx);
    // human review: preenche mas mantém editável, muda badge para REVIEWED após editar
    const acc = this.accounts().find(a => a.code === s.accountCode);
    if (acc) group.controls.accountId.setValue(acc.id);
    if (s.debit) group.controls.debit.setValue(s.debit);
    if (s.credit) group.controls.credit.setValue(s.credit);
    this.updateAiState(idx, { kind: 'REVIEWED' });
    // se usuário editar depois, o valueChanges vai voltar a IDLE→ANALYZING (não bloqueia)
    const sub = group.valueChanges.subscribe(() => {
      this.updateAiState(idx, { kind: 'IDLE' });
      sub.unsubscribe();
    });
  }

  saveDraft(): void {
    void this.persist(false);
  }


  confirm(): void {
    if (!this.canConfirm()) return;
    void this.persist(true);
  }

  private async persist(confirmAfter: boolean): Promise<void> {
    if (!this.canSave() || this.saving() || this.confirming()) return;
    this.errorMessage.set(null);
    if (confirmAfter) this.confirming.set(true);
    else this.saving.set(true);

    const payload: CreateReleaseRequest = {
      documentDate: this.headerGroup.controls.date.value,
      idExercicie: this.headerGroup.controls.exerciseId.value as number,
      idDiary: this.headerGroup.controls.diaryId.value as number,
      idLaunchType: this.headerGroup.controls.launchTypeId.value as number,
      idDocumentsType: this.headerGroup.controls.documentTypeId.value as number,
      documentNumber: this.headerGroup.controls.documentNumber.value || undefined,
      description: this.headerGroup.controls.description.value || undefined,
    };

    let created: Release;
    try {
      created = await firstValueFrom(this.releasesApi.create(payload));
    } catch (err) {
      this.setError(err, 'Erro ao criar o lançamento.');
      this.saving.set(false);
      this.confirming.set(false);
      return;
    }

    // Guardar linhas sequencialmente com tratamento de erro real
    try {
      for (let i = 0; i < this.linesArray.length; i++) {
        const g = this.linesArray.at(i);
        const accountId = g.controls.accountId.value;
        const debit = Number(g.controls.debit.value ?? 0);
        const credit = Number(g.controls.credit.value ?? 0);
        if (!accountId) {
          if (debit > 0 || credit > 0) throw new Error(`Linha ${i + 1}: seleccione a conta.`);
          continue;
        }
        if (debit <= 0 && credit <= 0) continue;
        if (debit > 0 && credit > 0) throw new Error(`Linha ${i + 1}: débito e crédito não podem ser ambos > 0.`);
        const account = this.accounts().find((a) => a.id === accountId);
        if (account && account.code.replace(/[.\-]/g, '').length < 3) {
          throw new Error(`Linha ${i + 1}: a conta ${account.code} é de nível superior. Utilize uma conta de movimento (ex.: ${account.code}.1).`);
        }
        await firstValueFrom(this.releasesApi.createLine(created.id, {
          idRelease: created.id,
          idAccount: accountId,
          description: g.controls.description.value || undefined,
          debit: debit > 0 ? debit : undefined,
          credit: credit > 0 ? credit : undefined,
          coin: g.controls.coin.value || 'AOA',
          exchangeRate: g.controls.exchangeRate.value ?? undefined,
        }));
      }
    } catch (err) {
      this.setError(err, 'O rascunho foi criado mas uma linha não foi guardada.');
      this.saving.set(false);
      this.confirming.set(false);
      this.notify.show('error', 'Erro nas linhas', this.errorMessage() ?? 'O movimento ficou como rascunho; corrija as linhas nos Movimentos.', 8000);
      void this.router.navigate(['/accounting/movimentos'], { queryParams: { id: created.id } });
      return;
    }

    if (!confirmAfter) {
      this.saving.set(false);
      this.notify.show('success', 'Rascunho guardado', `Movimento ${created.number} criado como rascunho.`);
      void this.router.navigate(['/accounting/movimentos'], { queryParams: { id: created.id } });
      return;
    }

    try {
      const accepted = await firstValueFrom(this.releasesApi.confirm(created.id));
      const job = await this.waitJob(accepted.jobId);
      this.confirming.set(false);
      const status = (job?.status ?? '').toUpperCase();
      if (status === 'COMPLETED') {
        this.notify.show('success', 'Lançamento confirmado', `Movimento ${created.number} confirmado com sucesso.`);
      } else {
        this.notify.show('error', 'Confirmação não concluída', job?.error ?? 'A confirmação não foi concluída. O movimento ficou como rascunho.');
      }
      void this.router.navigate(['/accounting/movimentos'], { queryParams: { id: created.id } });
    } catch (err) {
      this.setError(err, 'Erro ao confirmar o lançamento.');
      this.confirming.set(false);
      this.notify.show('error', 'Confirmação falhou', 'O movimento ficou como rascunho. Pode confirmar novamente nos Movimentos.');
      void this.router.navigate(['/accounting/movimentos'], { queryParams: { id: created.id } });
    }
  }

  private async waitJob(jobId: string): Promise<AccountingJob | null> {
    const max = 25;
    for (let i = 0; i < max; i++) {
      await new Promise<void>((resolve) => setTimeout(resolve, 1200));
      try {
        const job = await firstValueFrom(this.jobsApi.getJob(jobId));
        const s = (job.status ?? '').toUpperCase();
        if (s === 'COMPLETED' || s === 'FAILED') return job;
      } catch {
        // retry até ao limite
      }
    }
    return null;
  }

  private setError(err: unknown, fallback: string): void {
    const parsed = parseApiError(err);
    if (parsed.message) {
      this.errorMessage.set(parsed.message);
      return;
    }
    if (err instanceof Error && err.message) {
      this.errorMessage.set(err.message);
      return;
    }
    this.errorMessage.set(fallback);
  }
}
