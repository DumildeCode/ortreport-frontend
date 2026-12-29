import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { LaunchTypesApiService } from '../../services/launch-types-api.service';
import { PermissionService } from '../../../../core/services/permission.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { LaunchType } from '../../models/launch-type.model';
import { isSystemLaunchType } from '../../models/launch-type.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-tipos-lancamento-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Tipos de Movimento" moduleLabel="Contabilidade" description="NORMAL, OPENING, CLOSING, ADJUSTMENT, RECTIFICATION, EXTRA_ORDER - OPENING/CLOSING são de sistema" />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-tags"></i> Tipos de Movimento</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          @if (canWrite()) {
            <button class="btn primary sm" type="button" (click)="openCreate()"><i class="fa-solid fa-plus"></i> Novo</button>
          }
        </div>
      </div>
      @if (state().kind === 'loading') { <div class="skeleton sk-line"></div> }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ state().message! }}</p></div><button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nome</th><th>Descrição</th><th>Estado</th><th>Sistema</th><th></th></tr></thead>
            <tbody>
              @for (t of state().data; track t.id) {
                <tr>
                  <td><b>{{ t.name }}</b> @if (isSystem(t.id)) { <span class="badge gray">SYSTEM</span> }</td>
                  <td>{{ t.description ?? '-' }}</td>
                  <td><span class="badge" [class]="t.status === 1 ? 'green' : 'gray'">{{ t.status === 1 ? 'Activo' : 'Inactivo' }}</span></td>
                  <td>@if (isSystem(t.id)) { <span class="badge amber">Bloqueado para edição</span> } @else { <span class="mini">-</span> }</td>
                  <td>
                    @if (!isSystem(t.id)) {
                      <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end">
                        @if (canUpdate()) { <button class="btn sm" type="button" (click)="openEdit(t)"><i class="fa-solid fa-pen"></i></button> }
                        @if (canDelete()) { <button class="btn sm danger" type="button" (click)="deleteTarget.set(t)"><i class="fa-solid fa-trash"></i></button> }
                      </div>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p class="mini" style="margin-top:10px"><b>OPENING/CLOSING</b> não devem ser criados manualmente via fluxo normal de movimentos - são gerados pelo sistema. A UI respeita <span class="code">SYSTEM_LAUNCH_TYPE</span>.</p>
      }
    </div>

    @if (showForm) {
      <div class="modal-backdrop" (click)="showForm = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-tags"></i> {{ editing() ? 'Editar Tipo de Movimento' : 'Novo Tipo de Movimento' }}</h3><button class="modal-close" type="button" (click)="showForm = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
                <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ formError()! }}</p></div>
              </div>
            }
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="name()" (input)="name.set(val($event))" placeholder="NORMAL" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="desc()" (input)="desc.set(val($event))" /></div>
            <p class="mini">Os tipos de abertura e fecho são gerados automaticamente pelo sistema.</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showForm = false">Cancelar</button><button class="btn primary" type="button" (click)="save()" [disabled]="!name().trim() || saving()">{{ saving() ? 'A guardar...' : (editing() ? 'Guardar' : 'Criar') }}</button></div>
        </div>
      </div>
    }

    @if (deleteTarget(); as target) {
      <div class="modal-backdrop" (click)="deleteTarget.set(null)">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Eliminar tipo de movimento</h3><button class="modal-close" type="button" (click)="deleteTarget.set(null)"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-trash"></i></div>
            <p>Eliminar o tipo <b>{{ target.name }}</b>?</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="deleteTarget.set(null)">Cancelar</button><button class="btn danger" type="button" (click)="doDelete()" [disabled]="deleting()">{{ deleting() ? 'A eliminar...' : 'Eliminar' }}</button></div>
        </div>
      </div>
    }
  `,
})
export class TiposLancamentoPage implements OnInit {
  private readonly api = inject(LaunchTypesApiService);
  private readonly perms = inject(PermissionService);
  private readonly notify = inject(NotificationService);

  state = signal<LoadState<readonly LaunchType[]>>({ kind: 'loading' });
  showForm = false;
  editing = signal<LaunchType | null>(null);
  name = signal<string>('');
  desc = signal<string>('');
  saving = signal<boolean>(false);
  formError = signal<string | null>(null);
  deleteTarget = signal<LaunchType | null>(null);
  deleting = signal<boolean>(false);

  canWrite = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_WRITE'));
  canUpdate = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_UPDATE'));
  canDelete = computed<boolean>(() => this.perms.hasPermission('ACCOUNTING_DELETE'));

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  isSystem(id: number): boolean { return isSystemLaunchType(id); }

  openCreate(): void {
    this.editing.set(null);
    this.name.set('');
    this.desc.set('');
    this.formError.set(null);
    this.showForm = true;
  }

  openEdit(t: LaunchType): void {
    if (this.isSystem(t.id)) return;
    this.editing.set(t);
    this.name.set(t.name);
    this.desc.set(t.description ?? '');
    this.formError.set(null);
    this.showForm = true;
  }

  save(): void {
    const n = this.name().trim();
    if (!n) return;
    const description = this.desc().trim() || undefined;
    this.saving.set(true);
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

  private onSaved(saved: LaunchType, isNew: boolean): void {
    this.saving.set(false);
    this.showForm = false;
    this.notify.show('success', isNew ? 'Tipo criado' : 'Tipo actualizado', saved.name);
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
        this.notify.show('success', 'Tipo eliminado', target.name);
        this.reload();
      },
      error: (err: unknown) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notify.show('error', 'Erro ao eliminar tipo', this.messageOf(err));
      },
    });
  }

  val(event: Event): string { return (event.target as HTMLInputElement).value; }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    return 'Erro ao processar tipo de movimento.';
  }
}
