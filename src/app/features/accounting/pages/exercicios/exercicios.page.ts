import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ExercisesApiService } from '../../services/exercises-api.service';
import { AccountingContextBarComponent } from '../../components/accounting-context-bar/accounting-context-bar.component';
import { CompanyContextService } from '../../../../core/services/company-context.service';
import { PermissionService } from '../../../../core/services/permission.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { Exercise } from '../../models/exercise.model';
import { exerciseStatusLabel, isExerciseOpen } from '../../models/exercise.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-exercicios-page',
  standalone: true,
  imports: [PageHeaderComponent, AccountingContextBarComponent],
  template: `
    <app-page-header title="Exercícios" moduleLabel="Contabilidade" description="Gestão de exercícios fiscais - abertura, fecho, edição e bloqueios" />

    <app-accounting-context-bar [exercise]="activeExercise()" [companyName]="companyName()" />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-calendar"></i> Exercícios</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          @if (canWrite()) {
            <button class="btn primary sm" type="button" (click)="openCreate()"><i class="fa-solid fa-plus"></i> Novo Exercício</button>
          }
        </div>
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
          <p class="mini" style="text-align:center; padding:18px">Nenhum exercício encontrado. Crie o primeiro exercício fiscal.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Exercício</th><th>Código</th><th>Ano</th><th>Início</th><th>Fim</th><th>Estado</th><th>Permite lanç.</th><th>Fecho</th><th></th></tr></thead>
              <tbody>
                @for (e of state().data; track e.id) {
                  <tr>
                    <td><b>{{ e.name }}</b> @if (e.selected === 1) { <span class="badge blue">Activo</span> }</td>
                    <td>{{ e.code ?? '-' }}</td>
                    <td>{{ e.fiscalYear }}</td>
                    <td>{{ e.startDate }}</td>
                    <td>{{ e.endDate }}</td>
                    <td><span class="badge" [class]="isOpen(e) ? 'green' : 'red'">{{ label(e) }}</span></td>
                    <td><span class="badge" [class]="e.allowsReleases === 1 ? 'green' : 'red'">{{ e.allowsReleases === 1 ? 'Sim' : 'Não' }}</span></td>
                    <td>{{ e.closingDate ?? '-' }}</td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end">
                        @if (isOpen(e) && canApprove()) {
                          <button class="btn sm danger" type="button" (click)="confirmClose(e)" [disabled]="closingId() === e.id">{{ closingId() === e.id ? 'A fechar...' : 'Fechar exercício' }}</button>
                        } @else {
                          <span class="badge gray">Fechado</span>
                        }
                        @if (canUpdate()) {
                          <button class="btn sm" type="button" (click)="openEdit(e)"><i class="fa-solid fa-pen"></i></button>
                        }
                        @if (canDelete()) {
                          <button class="btn sm danger" type="button" (click)="deleteTarget.set(e)"><i class="fa-solid fa-trash"></i></button>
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

    @if (activeExercise() && !isOpen(activeExercise()!)) {
      <div class="alert-item" style="border-color:var(--amber); background:var(--amber-soft)">
        <div class="ai-icon amber"><i class="fa-solid fa-lock"></i></div>
        <div><h4>Exercício fechado</h4><p>Não é possível criar/confirmar/anular movimentos neste exercício.</p></div>
      </div>
    }

    @if (showForm) {
      <div class="modal-backdrop" (click)="showForm = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3><i class="fa-solid fa-calendar-plus"></i> {{ editing() ? 'Editar Exercício' : 'Novo Exercício' }}</h3>
            <button class="modal-close" type="button" (click)="showForm = false"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
                <div><h4>Erro</h4><p>{{ formError()! }}</p></div>
              </div>
            }
            <div class="form-row">
              <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="formName()" (input)="formName.set(val($event))" placeholder="Exercício 2026" /></div>
              <div class="form-group"><label>Código</label><input type="text" [value]="formCode()" (input)="formCode.set(val($event))" placeholder="2026" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Ano Fiscal <span class="req">*</span></label><input type="number" [value]="formYear() ?? ''" (input)="formYear.set(numVal($event))" placeholder="2026" /></div>
              <div class="form-group"><label>Descrição</label><input type="text" [value]="formDesc()" (input)="formDesc.set(val($event))" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Data Inicial <span class="req">*</span></label><input type="date" [value]="formStart()" (input)="formStart.set(val($event))" /></div>
              <div class="form-group"><label>Data Final <span class="req">*</span></label><input type="date" [value]="formEnd()" (input)="formEnd.set(val($event))" /></div>
            </div>
            @if (editing()) {
              <div class="form-row">
                <div class="form-group"><label>Permite lançamentos</label>
                  <select [value]="formAllowsReleases()" (change)="formAllowsReleases.set(numValSelect($event) ?? 0)">
                    <option [value]="1" [selected]="formAllowsReleases() === 1">Sim</option>
                    <option [value]="0" [selected]="formAllowsReleases() === 0">Não</option>
                  </select>
                </div>
                <div class="form-group"><label>Activo</label>
                  <select [value]="formIsActive()" (change)="formIsActive.set(numValSelect($event) ?? 1)">
                    <option [value]="1" [selected]="formIsActive() === 1">Sim</option>
                    <option [value]="0" [selected]="formIsActive() === 0">Não</option>
                  </select>
                </div>
              </div>
            }
            @if (formStart() && formEnd() && formStart() >= formEnd()) {
              <p class="mini" style="color:var(--red)">Data inicial deve ser anterior à data final.</p>
            }
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="showForm = false">Cancelar</button>
            <button class="btn primary" type="button" (click)="save()" [disabled]="!canSave() || saving()">{{ saving() ? 'A guardar...' : (editing() ? 'Guardar' : 'Criar') }}</button>
          </div>
        </div>
      </div>
    }

    @if (closeTarget(); as target) {
      <div class="modal-backdrop" (click)="closeTarget.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Fechar exercício</h3><button class="modal-close" type="button" (click)="closeTarget.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-lock"></i></div>
            <p style="font-weight:700">{{ target.name }} - {{ target.fiscalYear }}</p>
            <p class="mini" style="margin-top:8px">Esta operação bloqueia novos movimentos. Não é possível fechar com movimentos em <b>RASCUNHO</b>.</p>
            @if (closeError()) { <p class="mini" style="color:var(--red); margin-top:8px">{{ closeError()! }}</p> }
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="closeTarget.set(null)">Cancelar</button><button class="btn danger" type="button" (click)="doClose()" [disabled]="closingId() !== null">Fechar exercício</button></div>
        </div>
      </div>
    }

    @if (deleteTarget(); as target) {
      <div class="modal-backdrop" (click)="deleteTarget.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Eliminar exercício</h3><button class="modal-close" type="button" (click)="deleteTarget.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-trash"></i></div>
            <p>Eliminar o exercício <b>{{ target.name }} ({{ target.fiscalYear }})</b>?</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="deleteTarget.set(null)">Cancelar</button><button class="btn danger" type="button" (click)="doDelete()" [disabled]="deleting()">{{ deleting() ? 'A eliminar...' : 'Eliminar' }}</button></div>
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
  private readonly perms = inject(PermissionService);
  private readonly notify = inject(NotificationService);

  state = signal<LoadState<readonly Exercise[]>>({ kind: 'loading' });
  closingId = signal<number | null>(null);
  closeTarget = signal<Exercise | null>(null);
  closeError = signal<string | null>(null);
  deleteTarget = signal<Exercise | null>(null);
  deleting = signal<boolean>(false);

  showForm = false;
  editing = signal<Exercise | null>(null);
  formName = signal<string>('');
  formCode = signal<string>('');
  formYear = signal<number | null>(null);
  formDesc = signal<string>('');
  formStart = signal<string>('');
  formEnd = signal<string>('');
  formAllowsReleases = signal<number>(1);
  formIsActive = signal<number>(1);
  saving = signal<boolean>(false);
  formError = signal<string | null>(null);

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canDelete = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_DELETE'));
  canApprove = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_APPROVE'));

  activeExercise = computed<Exercise | null>(() => {
    const s = this.state();
    if (s.kind !== 'success') return null;
    return s.data.find((e) => e.selected === 1) ?? s.data[0] ?? null;
  });

  companyName = computed<string | null>(() => this.companyCtx.activeCompany()?.name ?? null);

  canSave = computed<boolean>(() => {
    return !!this.formName().trim() && !!this.formYear() && !!this.formStart() && !!this.formEnd() && this.formStart() < this.formEnd();
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  isOpen(e: Exercise): boolean { return isExerciseOpen(e); }
  label(e: Exercise): string { return exerciseStatusLabel(e); }

  openCreate(): void {
    this.editing.set(null);
    this.formName.set('');
    this.formCode.set('');
    this.formYear.set(null);
    this.formDesc.set('');
    this.formStart.set('');
    this.formEnd.set('');
    this.formAllowsReleases.set(1);
    this.formIsActive.set(1);
    this.formError.set(null);
    this.showForm = true;
  }

  openEdit(e: Exercise): void {
    this.editing.set(e);
    this.formName.set(e.name);
    this.formCode.set(e.code ?? '');
    this.formYear.set(e.fiscalYear);
    this.formDesc.set(e.description ?? '');
    this.formStart.set(e.startDate.slice(0, 10));
    this.formEnd.set(e.endDate.slice(0, 10));
    this.formAllowsReleases.set(e.allowsReleases ?? 0);
    this.formIsActive.set(e.isActive ?? 1);
    this.formError.set(null);
    this.showForm = true;
  }

  save(): void {
    if (!this.canSave()) return;
    this.saving.set(true);
    this.formError.set(null);
    const editing = this.editing();
    const base = {
      name: this.formName().trim(),
      code: this.formCode().trim() || undefined,
      fiscalYear: this.formYear() as number,
      startDate: this.formStart(),
      endDate: this.formEnd(),
      description: this.formDesc().trim() || undefined,
    };
    if (editing) {
      this.api.update(editing.id, { ...base, allowsReleases: this.formAllowsReleases(), isActive: this.formIsActive() }).subscribe({
        next: (updated) => this.onSaved(updated, false),
        error: (err: unknown) => this.onSaveError(err),
      });
      return;
    }
    this.api.create(base).subscribe({
      next: (created) => this.onSaved(created, true),
      error: (err: unknown) => this.onSaveError(err),
    });
  }

  private onSaved(saved: Exercise, isNew: boolean): void {
    this.saving.set(false);
    this.showForm = false;
    this.notify.show('success', isNew ? 'Exercício criado' : 'Exercício actualizado', `${saved.name} (${saved.fiscalYear})`);
    this.reload();
  }

  private onSaveError(err: unknown): void {
    this.saving.set(false);
    this.formError.set(this.messageOf(err));
  }

  confirmClose(e: Exercise): void { this.closeTarget.set(e); this.closeError.set(null); }

  doClose(): void {
    const target = this.closeTarget();
    if (!target) return;
    this.closingId.set(target.id);
    this.closeError.set(null);
    this.api.close(target.id).subscribe({
      next: () => {
        this.closingId.set(null);
        this.closeTarget.set(null);
        this.notify.show('success', 'Exercício fechado', `${target.name} (${target.fiscalYear})`);
        this.reload();
      },
      error: (err: unknown) => {
        this.closingId.set(null);
        this.closeError.set(this.messageOf(err));
      },
    });
  }

  doDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;
    this.deleting.set(true);
    this.api.delete(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notify.show('success', 'Exercício eliminado', `${target.name} (${target.fiscalYear})`);
        this.reload();
      },
      error: (err: unknown) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notify.show('error', 'Erro ao eliminar exercício', this.messageOf(err));
      },
    });
  }

  val(event: Event): string { return (event.target as HTMLInputElement).value; }

  numVal(event: Event): number | null {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    return Number.isFinite(v) ? v : null;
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
    return 'Erro ao processar exercício.';
  }
}
