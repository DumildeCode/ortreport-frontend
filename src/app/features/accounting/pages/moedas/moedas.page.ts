import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { CurrenciesApiService } from '../../services/currencies-api.service';
import type { Currency } from '../../models/currency.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-moedas-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Moedas" moduleLabel="Contabilidade" description="Gestão de moedas — AOA base + taxas de câmbio (AOA = 1)" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-coins"></i> Moedas</h3>
        <button class="btn primary sm" type="button" (click)="showCreate=true"><i class="fa-solid fa-plus"></i> Nova Moeda</button>
      </div>
      @if (state().kind === 'loading') { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Código</th><th>Nome</th><th>Símbolo</th><th style="text-align:right">Taxa (AOA)</th><th>Base</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              @for (c of state().data!; track c.id) {
                <tr>
                  <td><b>{{ c.code }}</b></td>
                  <td>{{ c.name }}</td>
                  <td>{{ c.symbol }}</td>
                  <td style="text-align:right">{{ c.isBase ? '1.00' : fmt(c.exchangeRate) }}</td>
                  <td>@if (c.isBase) { <span class="badge blue">BASE</span> } @else { <span class="mini">—</span> }</td>
                  <td><span class="badge" [class]="c.isActive ? 'green' : 'gray'">{{ c.isActive ? 'Activa' : 'Inactiva' }}</span></td>
                  <td>
                    @if (!c.isBase) { <button class="btn sm" type="button" (click)="edit(c)">Editar taxa</button> }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p class="mini" style="margin-top:8px">Taxa = quantos Kz por 1 unidade. A moeda base (AOA) vale sempre 1.</p>
      }
    </div>

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-coins"></i> Nova Moeda</h3><button class="modal-close" type="button" (click)="showCreate=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group"><label>Código <span class="req">*</span></label><input type="text" [value]="code()" (input)="code.set(val($event).toUpperCase())" placeholder="USD" maxlength="3" /></div>
              <div class="form-group"><label>Símbolo <span class="req">*</span></label><input type="text" [value]="symbol()" (input)="symbol.set(val($event))" placeholder="$" /></div>
            </div>
            <div class="form-group"><label>Nome <span class="req">*</span></label><input type="text" [value]="name()" (input)="name.set(val($event))" placeholder="Dólar Americano" /></div>
            <div class="form-group"><label>Taxa (AOA por 1) <span class="req">*</span></label><input type="number" [value]="rate() ?? ''" (input)="rate.set(numVal($event))" placeholder="832.5" /></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreate=false">Cancelar</button><button class="btn primary" type="button" (click)="create()" [disabled]="!code().trim() || !name().trim() || !symbol().trim() || !rate()">Criar</button></div>
        </div>
      </div>
    }

    @if (editing) {
      <div class="modal-backdrop" (click)="editing=null">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-pen"></i> Editar {{ editing.code }}</h3><button class="modal-close" type="button" (click)="editing=null"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Taxa (AOA por 1)</label><input type="number" [value]="editRate() ?? ''" (input)="editRate.set(numVal($event))" /></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="editing=null">Cancelar</button><button class="btn primary" type="button" (click)="saveEdit()">Guardar</button></div>
        </div>
      </div>
    }
  `,
})
export class MoedasPage implements OnInit {
  private readonly api = inject(CurrenciesApiService);
  state = signal<LoadState<readonly Currency[]>>({ kind: 'loading' });
  showCreate = false;
  editing: Currency | null = null;
  code = signal<string>(''); name = signal<string>(''); symbol = signal<string>(''); rate = signal<number | null>(null);
  editRate = signal<number | null>(null);

  ngOnInit(): void { this.reload(); }
  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }
  edit(c: Currency): void { this.editing = c; this.editRate.set(c.exchangeRate); }
  saveEdit(): void {
    if (!this.editing || !this.editRate()) return;
    this.api.update(this.editing.id, { exchangeRate: this.editRate()! }).subscribe({ next: () => { this.editing = null; this.reload(); } });
  }
  create(): void {
    const payload = { code: this.code().trim(), name: this.name().trim(), symbol: this.symbol().trim(), exchangeRate: this.rate()! };
    this.api.create(payload).subscribe({ next: () => { this.showCreate = false; this.code.set(''); this.name.set(''); this.symbol.set(''); this.rate.set(null); this.reload(); } });
  }
  fmt(v: number): string { return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v); }
  val(event: Event): string { return (event.target as HTMLInputElement).value; }
  numVal(event: Event): number | null {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    return Number.isFinite(v) ? v : null;
  }
  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) return (err as { message: string }).message;
    return 'Erro';
  }
}
