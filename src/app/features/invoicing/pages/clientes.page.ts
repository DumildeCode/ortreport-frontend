import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { HttpClient } from '@angular/common/http';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { ApiConfigService } from '../../../core/services/api-config.service';

interface InvoicingClient {
  readonly id: number;
  readonly name: string;
  readonly nif: string;
  readonly province?: string;
  readonly email?: string;
  readonly creditLimit?: number;
}

type LoadState<T> = { readonly kind: 'loading'; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Clientes" moduleLabel="Facturação" description="Cadastro de clientes e condições comerciais" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-user-tie"></i> Clientes</h3>
        <div style="display:flex; gap:8px; align-items:center">
          <span class="mini" style="color:var(--muted)">{{ companyCtx.activeCompany()?.name ?? '—' }}</span>
          <button class="btn primary" type="button" disabled title="Disponível em breve"><i class="fa-solid fa-plus"></i> Novo Cliente</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-input">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Pesquisar por NIF ou nome..." [value]="q()" (input)="onQuery($event)" />
        </div>
        <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
      </div>

      @if (state().kind === 'loading') {
        <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
      }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar os clientes</h4><p>{{ state().message }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (filtered().length === 0) {
          <div style="text-align:center; padding:24px">
            <i class="fa-solid fa-inbox" style="font-size:20px; color:var(--muted)"></i>
            <p class="mini" style="margin-top:8px">Nenhum cliente encontrado para esta empresa.</p>
            <p class="mini" style="color:var(--muted)">Ainda não existem clientes registados nesta empresa.</p>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Nome</th><th>NIF</th><th>Província</th><th>Email</th><th>Limite</th></tr></thead>
              <tbody>
                @for (c of filtered(); track c.id) {
                  <tr><td><b>{{ c.name }}</b></td><td><span class="code">{{ c.nif }}</span></td><td>{{ c.province ?? '—' }}</td><td>{{ c.email ?? '—' }}</td><td>{{ c.creditLimit ?? '—' }}</td></tr>
                }
              </tbody>
            </table>
          </div>
          <p class="mini" style="margin-top:8px; color:var(--muted)">{{ filtered().length }} clientes</p>
        }
      }
    </div>
  `,
})
export class ClientesPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);
  readonly companyCtx = inject(CompanyContextService);

  q = signal<string>('');
  state = signal<LoadState<readonly InvoicingClient[]>>({ kind: 'loading' });

  filtered = computed<readonly InvoicingClient[]>(() => {
    const s = this.state();
    if (s.kind !== 'success') return [];
    const v = this.q().toLowerCase().trim();
    if (!v) return s.data;
    return s.data.filter((c) => c.name.toLowerCase().includes(v) || c.nif.includes(v) || (c.email ?? '').toLowerCase().includes(v));
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    const companyId = this.companyCtx.activeCompany()?.id;
    if (!companyId) {
      this.state.set({ kind: 'error', message: 'Empresa não seleccionada' });
      return;
    }
    this.state.set({ kind: 'loading' });
    const url = `${this.apiConfig.baseUrl}/invoicing/clients?companyId=${encodeURIComponent(companyId)}&page=0&pageSize=20`;
    this.http.get<unknown>(url).subscribe({
      next: (body: unknown) => {
        const list = this.extractList(body);
        this.state.set({ kind: 'success', data: list });
      },
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.q.set(target.value);
  }

  private extractList(body: unknown): readonly InvoicingClient[] {
    if (Array.isArray(body)) {
      return (body as unknown[]).filter((x): x is InvoicingClient => typeof x === 'object' && x !== null && 'id' in (x as Record<string, unknown>)) as InvoicingClient[];
    }
    if (body !== null && typeof body === 'object') {
      const obj = body as Record<string, unknown>;
      if (Array.isArray(obj['content'])) {
        return (obj['content'] as unknown[]).filter((x): x is InvoicingClient => typeof x === 'object' && x !== null && 'id' in (x as Record<string, unknown>)) as InvoicingClient[];
      }
      if (Array.isArray(obj['data'])) {
        return (obj['data'] as unknown[]).filter((x): x is InvoicingClient => typeof x === 'object' && x !== null && 'id' in (x as Record<string, unknown>)) as InvoicingClient[];
      }
    }
    return [];
  }

  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    return 'Não foi possível carregar os clientes. Tente novamente.';
  }
}
