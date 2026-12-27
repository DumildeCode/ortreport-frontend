import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { AccountsApiService } from '../../services/accounts-api.service';
import type { BackendAccount } from '../../models/account-backend.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-contas-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Contas" moduleLabel="Contabilidade" description="Gestão de contas do PGC — detalhe, saldo e movimentos" />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-list"></i> Contas</h3>
        <button class="btn primary sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
      </div>
      <div class="filter-bar">
        <div class="search-input">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Pesquisar por código ou nome..." [value]="query()" (input)="onQuery($event)" />
        </div>
        <span class="mini">{{ filtered().length }} contas</span>
      </div>

      @if (state().kind === 'loading') {
        <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
      }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar contas</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (filtered().length === 0) {
          @if (query().trim()) {
            <div style="text-align:center; padding:18px"><p class="mini">Nenhuma conta corresponde aos filtros.</p><button class="btn sm" type="button" (click)="query.set('')">Limpar filtros</button></div>
          } @else {
            <p class="mini" style="text-align:center; padding:18px">Nenhuma conta encontrada.</p>
          }
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Designação</th><th>Classe</th><th>Tipo</th><th>Saldo Normal</th><th>Estado</th></tr></thead>
              <tbody>
                @for (c of filtered(); track c.id) {
                  <tr (click)="selected.set(c)" [style.background]="selected()?.id===c.id ? 'var(--blue-soft)' : ''" class="clickable">
                    <td><b>{{ c.code }}</b></td>
                    <td>{{ c.name }}</td>
                    <td>{{ c.classNumber ?? '—' }}</td>
                    <td><span class="badge blue">{{ c.type ?? '—' }}</span></td>
                    <td>{{ c.normalBalance ?? '—' }}</td>
                    <td><span class="badge" [class]="c.status===1 ? 'green' : 'gray'">{{ c.status===1 ? 'Activa' : 'Inactiva' }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    @if (selected()) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head"><h3><i class="fa-solid fa-circle-info"></i> {{ selected()!.code }} — {{ selected()!.name }}</h3><button class="btn sm" type="button" (click)="selected.set(null)">Fechar</button></div>
        <div class="tabs">
          <button class="tab" [class.active]="tab()==='resumo'" type="button" (click)="tab.set('resumo')">Resumo</button>
          <button class="tab" [class.active]="tab()==='movimentos'" type="button" (click)="tab.set('movimentos')">Movimentos</button>
          <button class="tab" [class.active]="tab()==='regras'" type="button" (click)="tab.set('regras')">Regras</button>
        </div>

        @if (tab() === 'resumo') {
          <div class="detail-grid">
            <div class="detail-item"><div class="mini">Código</div><b>{{ selected()!.code }}</b></div>
            <div class="detail-item"><div class="mini">Classe</div><b>{{ selected()!.classNumber ?? '—' }}</b></div>
            <div class="detail-item"><div class="mini">Tipo</div><b>{{ selected()!.type ?? '—' }}</b></div>
            <div class="detail-item"><div class="mini">Saldo Normal</div><b>{{ selected()!.normalBalance ?? '—' }}</b></div>
            <div class="detail-item"><div class="mini">Criada em</div><b>{{ selected()!.createdAt }}</b></div>
            <div class="detail-item"><div class="mini">Estado</div><span class="badge" [class]="selected()!.status===1 ? 'green' : 'gray'">{{ selected()!.status===1 ? 'Activa' : 'Inactiva' }}</span></div>
          </div>
          <div class="alert-item" style="background:var(--blue-soft); border-color:var(--blue)">
            <div class="ai-icon blue"><i class="fa-solid fa-scale-balanced"></i></div>
            <div><h4>Saldo</h4><p class="mini">O saldo da conta é apresentado após o carregamento dos movimentos.</p></div>
          </div>
        }

        @if (tab() === 'movimentos') {
          <div class="alert-item" style="border-color:var(--amber); background:var(--amber-soft)">
            <div class="ai-icon amber"><i class="fa-solid fa-triangle-exclamation"></i></div>
            <div><h4>Movimentos por conta</h4><p>Os movimentos desta conta ainda não estão disponíveis.</p></div>
          </div>
          <div class="table-wrap" style="opacity:0.6">
            <table>
              <thead><tr><th>Data</th><th>Movimento</th><th>Documento</th><th>Descrição</th><th>Débito</th><th>Crédito</th><th>Saldo</th></tr></thead>
              <tbody><tr><td colspan="7" style="text-align:center; padding:18px" class="mini">Ainda não existem movimentos para apresentar.</td></tr></tbody>
            </table>
          </div>
        }

        @if (tab() === 'regras') {
          <div class="grid-2">
            <div><div class="mini" style="font-weight:700">Quando Debitar</div><p class="mini">{{ selected()!.whenToDebit ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Quando Creditar</div><p class="mini">{{ selected()!.whenToCredit ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Regra Débito</div><p class="mini">{{ selected()!.debitRule ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Regra Crédito</div><p class="mini">{{ selected()!.creditRule ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Contrapartidas débito</div><p class="mini">{{ selected()!.typicalCounterpartsDebit ?? '—' }}</p></div>
            <div><div class="mini" style="font-weight:700">Contrapartidas crédito</div><p class="mini">{{ selected()!.typicalCounterpartsCredit ?? '—' }}</p></div>
          </div>
          @if (selected()!.mainExamples) { <div style="margin-top:12px"><div class="mini" style="font-weight:700">Exemplos</div><p class="mini">{{ selected()!.mainExamples }}</p></div> }
        }
      </div>
    }
  `,
})
export class ContasPage implements OnInit {
  private readonly api = inject(AccountsApiService);

  query = signal<string>('');
  state = signal<LoadState<readonly BackendAccount[]>>({ kind: 'loading' });
  selected = signal<BackendAccount | null>(null);
  tab = signal<'resumo' | 'movimentos' | 'regras'>('resumo');

  filtered = computed<readonly BackendAccount[]>(() => {
    const s = this.state();
    if (s.kind !== 'success') return [];
    const q = this.query().toLowerCase().trim();
    if (!q) return s.data;
    return s.data.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.query.set(target.value);
  }

  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    return 'Erro ao carregar contas.';
  }
}
