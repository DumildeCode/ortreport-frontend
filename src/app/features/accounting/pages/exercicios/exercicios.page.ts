import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ExercisesApiService } from '../../services/exercises-api.service';
import { AccountingContextBarComponent } from '../../components/accounting-context-bar/accounting-context-bar.component';
import { CompanyContextService } from '../../../../core/services/company-context.service';
import type { Exercise } from '../../models/exercise.model';
import { exerciseStatusLabel, isExerciseOpen } from '../../models/exercise.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-exercicios-page',
  standalone: true,
  imports: [PageHeaderComponent, AccountingContextBarComponent],
  template: `
    <app-page-header title="Exercícios" moduleLabel="Contabilidade" description="Gestão de exercícios fiscais — abertura, fecho e bloqueios" />

    <app-accounting-context-bar [exercise]="activeExercise()" [companyName]="companyName()" />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-calendar"></i> Exercícios</h3>
        <button class="btn primary sm" type="button" (click)="showCreate=true"><i class="fa-solid fa-plus"></i> Novo Exercício</button>
      </div>

      @if (state().kind === 'loading') {
        <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
      }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar exercícios</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (state().data!.length === 0) {
          <p class="mini" style="text-align:center; padding:18px">Nenhum exercício encontrado.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Exercício</th><th>Código</th><th>Ano</th><th>Início</th><th>Fim</th><th>Estado</th><th>Permite lanç.</th><th>Fecho</th><th></th></tr></thead>
              <tbody>
                @for (e of state().data; track e.id) {
                  <tr>
                    <td><b>{{ e.name }}</b> @if (e.selected===1){<span class="badge blue">Activo</span>}</td>
                    <td>{{ e.code ?? '—' }}</td>
                    <td>{{ e.fiscalYear }}</td>
                    <td>{{ e.startDate }}</td>
                    <td>{{ e.endDate }}</td>
                    <td><span class="badge" [class]="isOpen(e) ? 'green' : 'red'">{{ label(e) }}</span></td>
                    <td><span class="badge" [class]="e.allowsReleases===1 ? 'green' : 'red'">{{ e.allowsReleases===1 ? 'Sim' : 'Não' }}</span></td>
                    <td>{{ e.closingDate ?? '—' }}</td>
                    <td>
                      @if (isOpen(e)) {
                        <button class="btn sm danger" type="button" (click)="confirmClose(e)" [disabled]="closingId()===e.id">{{ closingId()===e.id ? 'A fechar…' : 'Fechar exercício' }}</button>
                      } @else {
                        <span class="badge gray">Fechado</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    @if (activeExercise() && !isOpen(activeExercise()!)) {
      <div class="alert-item" style="border-color:var(--amber); background:var(--amber-soft)">
        <div class="ai-icon amber"><i class="fa-solid fa-lock"></i></div>
        <div><h4>Exercício fechado</h4><p>Não é possível criar/confirmar/anular movimentos neste exercício.</p></div>
      </div>
    }

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate=false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-calendar-plus"></i> Novo Exercício</h3><button class="modal-close" type="button" (click)="showCreate=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="formName()" (input)="formName.set(val($event))" placeholder="Exercício 2026" /></div>
              <div class="form-group"><label>Código</label><input type="text" [value]="formCode()" (input)="formCode.set(val($event))" placeholder="2026" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Ano Fiscal <span class="req">*</span></label><input type="number" [value]="formYear()" (input)="formYear.set(numVal($event))" placeholder="2026" /></div>
              <div class="form-group"><label>Descrição</label><input type="text" [value]="formDesc()" (input)="formDesc.set(val($event))" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Data Inicial <span class="req">*</span></label><input type="date" [value]="formStart()" (input)="formStart.set(val($event))" /></div>
              <div class="form-group"><label>Data Final <span class="req">*</span></label><input type="date" [value]="formEnd()" (input)="formEnd.set(val($event))" /></div>
            </div>
            @if (formStart() && formEnd() && formStart() >= formEnd()) {
              <p class="mini" style="color:var(--red)">Data inicial deve ser anterior à data final.</p>
            }
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreate=false">Cancelar</button><button class="btn primary" type="button" (click)="create()" [disabled]="!canCreate() || creating()"> {{ creating() ? 'A criar…' : 'Criar' }}</button></div>
        </div>
      </div>
    }

    @if (closeTarget) {
      <div class="modal-backdrop" (click)="closeTarget=null">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Fechar exercício</h3><button class="modal-close" type="button" (click)="closeTarget=null"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-lock"></i></div>
            <p style="font-weight:700">{{ closeTarget.name }} — {{ closeTarget.fiscalYear }}</p>
            <p class="mini" style="margin-top:8px">Esta operação bloqueia novos movimentos. Não é possível fechar com movimentos em <b>RASCUNHO</b>.</p>
            @if (closeError) { <p class="mini" style="color:var(--red); margin-top:8px">{{ closeError }}</p> }
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="closeTarget=null">Cancelar</button><button class="btn danger" type="button" (click)="doClose()">Fechar exercício</button></div>
        </div>
      </div>
    }

    <div class="card" style="border-color:var(--violet)">
      <div class="card-head"><h3><i class="fa-solid fa-circle-info"></i> Fecho & Apuramento</h3></div>
      <p class="mini">O fecho bloqueia novos movimentos. O apuramento das classes 6 e 7 é efectuado antes do movimento de fecho.</p>
    </div>
  `,
})
export class ExerciciosPage implements OnInit {
  private readonly api = inject(ExercisesApiService);
  private readonly companyCtx = inject(CompanyContextService);

  state = signal<LoadState<readonly Exercise[]>>({ kind: 'loading' });
  closingId = signal<number | null>(null);
  showCreate = false;
  closeTarget: Exercise | null = null;
  closeError: string | null = null;

  formName = signal<string>('');
  formCode = signal<string>('');
  formYear = signal<number | null>(null);
  formDesc = signal<string>('');
  formStart = signal<string>('');
  formEnd = signal<string>('');
  creating = signal<boolean>(false);

  activeExercise = computed<Exercise | null>(() => {
    const s = this.state();
    if (s.kind !== 'success') return null;
    return s.data.find((e) => e.selected === 1) ?? s.data[0] ?? null;
  });

  companyName = computed<string | null>(() => this.companyCtx.activeCompany()?.name ?? null);

  canCreate = computed<boolean>(() => {
    return !!this.formName().trim() && !!this.formYear() && !!this.formStart() && !!this.formEnd() && this.formStart() < this.formEnd();
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  isOpen(e: Exercise): boolean { return isExerciseOpen(e); }
  label(e: Exercise): string { return exerciseStatusLabel(e); }

  confirmClose(e: Exercise): void { this.closeTarget = e; this.closeError = null; }

  doClose(): void {
    if (!this.closeTarget) return;
    const id = this.closeTarget.id;
    this.closingId.set(id);
    this.api.close(id).subscribe({
      next: () => {
        this.closingId.set(null);
        this.closeTarget = null;
        this.reload();
      },
      error: (err: unknown) => {
        this.closingId.set(null);
        this.closeError = this.toMessage(err);
      },
    });
  }

  create(): void {
    if (!this.canCreate()) return;
    this.creating.set(true);
    const payload = {
      name: this.formName().trim(),
      code: this.formCode().trim() || undefined,
      fiscalYear: this.formYear() as number,
      startDate: this.formStart(),
      endDate: this.formEnd(),
      description: this.formDesc().trim() || undefined,
    };
    this.api.create(payload).subscribe({
      next: () => {
        this.creating.set(false);
        this.showCreate = false;
        this.formName.set(''); this.formCode.set(''); this.formYear.set(null); this.formDesc.set(''); this.formStart.set(''); this.formEnd.set('');
        this.reload();
      },
      error: (err: unknown) => {
        this.creating.set(false);
        this.state.set({ kind: 'error', message: this.toMessage(err) });
      },
    });
  }

  val(event: Event): string { return (event.target as HTMLInputElement).value; }
  numVal(event: Event): number | null {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    return Number.isFinite(v) ? v : null;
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
    return 'Erro ao processar exercício.';
  }
}
