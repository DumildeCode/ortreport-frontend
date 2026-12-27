import { Component, OnInit, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { DocumentsTypeApiService } from '../../services/documents-type-api.service';
import type { DocumentType } from '../../models/document-type.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-tipos-documento-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Tipos de Documento" moduleLabel="Contabilidade" description="FACTURA, RECIBO, CHEQUE, TRANSFERÊNCIA, etc." />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-file-lines"></i> Tipos de Documento</h3>
        <button class="btn primary sm" type="button" (click)="showCreate=true"><i class="fa-solid fa-plus"></i> Novo</button>
      </div>
      @if (state().kind === 'loading') { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ state().message! }}</p></div><button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nome</th><th>Descrição</th><th>Estado</th><th>Criado em</th></tr></thead>
            <tbody>
              @for (d of state().data; track d.id) {
                <tr><td><b>{{ d.name }}</b></td><td>{{ d.description ?? '—' }}</td><td><span class="badge" [class]="d.status===1 ? 'green' : 'gray'">{{ d.status===1 ? 'Activo' : 'Inactivo' }}</span></td><td>{{ d.createdAt }}</td></tr>
              }
              @if (state().data!.length===0) { <tr><td colspan="4" style="text-align:center" class="mini">Nenhum tipo encontrado. Seed inclui: FACTURA, FACTURA-RECIBO, NOTA DE DÉBITO, NOTA DE CRÉDITO, RECIBO, CHEQUE, TRANSFERÊNCIA, FOLHA DE SALÁRIO, NOTA DE LANÇAMENTO, OUTRO.</td></tr> }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-file-lines"></i> Novo Tipo de Documento</h3><button class="modal-close" type="button" (click)="showCreate=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="name()" (input)="name.set(val($event))" placeholder="FACTURA" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="desc()" (input)="desc.set(val($event))" /></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreate=false">Cancelar</button><button class="btn primary" type="button" (click)="create()" [disabled]="!name().trim()">Criar</button></div>
        </div>
      </div>
    }
  `,
})
export class TiposDocumentoPage implements OnInit {
  private readonly api = inject(DocumentsTypeApiService);
  state = signal<LoadState<readonly DocumentType[]>>({ kind: 'loading' });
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
