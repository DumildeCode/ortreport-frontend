import { Component, OnInit, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { LaunchTypesApiService } from '../../services/launch-types-api.service';
import type { LaunchType } from '../../models/launch-type.model';
import { isSystemLaunchType } from '../../models/launch-type.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-tipos-lancamento-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Tipos de Movimento" moduleLabel="Contabilidade" description="NORMAL, OPENING, CLOSING, ADJUSTMENT, RECTIFICATION, EXTRA_ORDER — OPENING/CLOSING são de sistema" />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-tags"></i> Tipos de Movimento</h3>
        <button class="btn primary sm" type="button" (click)="showCreate=true"><i class="fa-solid fa-plus"></i> Novo</button>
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
            <thead><tr><th>Nome</th><th>Descrição</th><th>Estado</th><th>Sistema</th></tr></thead>
            <tbody>
              @for (t of state().data; track t.id) {
                <tr>
                  <td><b>{{ t.name }}</b> @if (isSystem(t.id)) { <span class="badge gray">SYSTEM</span> }</td>
                  <td>{{ t.description ?? '—' }}</td>
                  <td><span class="badge" [class]="t.status===1 ? 'green' : 'gray'">{{ t.status===1 ? 'Activo' : 'Inactivo' }}</span></td>
                  <td>@if (isSystem(t.id)) { <span class="badge amber">Bloqueado criação manual</span> } @else { <span class="mini">—</span> }</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p class="mini" style="margin-top:10px"><b>OPENING/CLOSING</b> não devem ser criados manualmente via fluxo normal de movimentos — são gerados pelo sistema. A UI respeita <span class="code">SYSTEM_LAUNCH_TYPE</span>.</p>
      }
    </div>

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-tags"></i> Novo Tipo de Movimento</h3><button class="modal-close" type="button" (click)="showCreate=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="name()" (input)="name.set(val($event))" placeholder="NORMAL" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="desc()" (input)="desc.set(val($event))" /></div>
            <p class="mini">Os tipos de abertura e fecho são gerados automaticamente pelo sistema.</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreate=false">Cancelar</button><button class="btn primary" type="button" (click)="create()" [disabled]="!name().trim()">Criar</button></div>
        </div>
      </div>
    }
  `,
})
export class TiposLancamentoPage implements OnInit {
  private readonly api = inject(LaunchTypesApiService);
  state = signal<LoadState<readonly LaunchType[]>>({ kind: 'loading' });
  showCreate = false;
  name = signal<string>('');
  desc = signal<string>('');

  ngOnInit(): void { this.reload(); }
  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }
  isSystem(id: number): boolean { return isSystemLaunchType(id); }
  create(): void {
    const n = this.name().trim();
    if (!n) return;
    this.api.create({ name: n, description: this.desc().trim() || undefined }).subscribe({
      next: () => { this.showCreate=false; this.name.set(''); this.desc.set(''); this.reload(); },
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }
  val(event: Event): string { return (event.target as HTMLInputElement).value; }
  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    return 'Erro.';
  }
}
