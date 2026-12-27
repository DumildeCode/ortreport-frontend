import { Component, OnInit, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { DiariesApiService } from '../../services/diaries-api.service';
import type { Diary } from '../../models/diary.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-diarios-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Diários" moduleLabel="Contabilidade" description="Diários contabilísticos — Compras, Vendas, Caixa, Banco, etc." />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-book-open"></i> Diários</h3>
        <button class="btn primary sm" type="button" (click)="showCreate=true"><i class="fa-solid fa-plus"></i> Novo Diário</button>
      </div>

      @if (state().kind === 'loading') { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar diários</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (state().data!.length === 0) {
          <p class="mini" style="text-align:center; padding:18px">Nenhum diário encontrado. Ex.: Compras, Vendas, Caixa, Banco, Salários, Operações Diversas, Imobilizado, IVA, Abertura, Fecho.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Nome</th><th>Descrição</th><th>Estado</th><th>Criado em</th><th></th></tr></thead>
              <tbody>
                @for (d of state().data; track d.id) {
                  <tr>
                    <td><b>{{ d.name }}</b></td>
                    <td>{{ d.description ?? '—' }}</td>
                    <td><span class="badge" [class]="d.status===1 ? 'green' : 'gray'">{{ d.status===1 ? 'Activo' : 'Inactivo' }}</span></td>
                    <td>{{ d.createdAt }}</td>
                    <td><button class="btn sm" type="button" (click)="selected=d">Contas</button></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    @if (selected) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head"><h3><i class="fa-solid fa-link"></i> Diário — {{ selected.name }} · Contas associadas</h3><button class="btn sm" type="button" (click)="selected=null">Fechar</button></div>
        <p class="mini">Aqui pode consultar e gerir as contas associadas a este diário.</p>
        <div class="alert-item" style="background:var(--blue-soft); border-color:var(--blue)">
          <div class="ai-icon blue"><i class="fa-solid fa-circle-info"></i></div>
            <div><h4>Gestão de contas do diário</h4><p>Seleccione as contas que pertencem a este diário.</p></div>
        </div>
      </div>
    }

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-book-open"></i> Novo Diário</h3><button class="modal-close" type="button" (click)="showCreate=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="name()" (input)="name.set(val($event))" placeholder="Caixa" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [value]="desc()" (input)="desc.set(val($event))" /></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreate=false">Cancelar</button><button class="btn primary" type="button" (click)="create()" [disabled]="!name().trim() || creating()">Criar</button></div>
        </div>
      </div>
    }
  `,
})
export class DiariosPage implements OnInit {
  private readonly api = inject(DiariesApiService);
  state = signal<LoadState<readonly Diary[]>>({ kind: 'loading' });
  selected: Diary | null = null;
  showCreate = false;
  name = signal<string>('');
  desc = signal<string>('');
  creating = signal<boolean>(false);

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
    this.creating.set(true);
    this.api.create({ name: n, description: this.desc().trim() || undefined }).subscribe({
      next: () => { this.creating.set(false); this.showCreate=false; this.name.set(''); this.desc.set(''); this.reload(); },
      error: (err: unknown) => { this.creating.set(false); this.state.set({ kind: 'error', message: this.toMessage(err) }); },
    });
  }

  val(event: Event): string { return (event.target as HTMLInputElement).value; }

  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    return 'Erro ao carregar diários.';
  }
}
