import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { HttpClient } from '@angular/common/http';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { ApiConfigService } from '../../../core/services/api-config.service';

interface InvoicingDoc {
  readonly id: string;
  readonly type?: string;
  readonly client?: string;
  readonly date?: string;
  readonly total?: number;
  readonly hash?: string;
  readonly status?: string;
}

type LoadState<T> = { readonly kind: 'loading'; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-doc-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Documentos" moduleLabel="Facturação" description="Documentos fiscais com código de verificação AGT" />
    <div class="kpis">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-file-invoice"></i></div><div class="label">Emitidos</div><div class="value">{{ kpiEmitidos() }}</div></div>
      <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Liquidado</div><div class="value">{{ kpiLiquidado() }}</div></div>
      <div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Pendente</div><div class="value">{{ kpiPendente() }}</div></div>
      <div class="kpi r"><div class="icon"><i class="fa-solid fa-ban"></i></div><div class="label">Anulados</div><div class="value">{{ kpiAnulados() }}</div></div>
    </div>
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-file-lines"></i> Documentos Fiscais</h3>
        <div style="display:flex; gap:8px; align-items:center">
          <span class="mini" style="color:var(--muted)">{{ companyCtx.activeCompany()?.name ?? '—' }}</span>
          <button class="btn primary" type="button" disabled title="Disponível em breve"><i class="fa-solid fa-plus"></i> Nova Factura</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-input">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Pesquisar por nº, cliente ou hash..." [value]="q()" (input)="onQuery($event)" />
        </div>
        <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
      </div>

      @if (state().kind === 'loading') {
        <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
      }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar os documentos</h4><p>{{ state().message }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (filtered().length === 0) {
          <div style="text-align:center; padding:24px">
            <i class="fa-solid fa-inbox" style="font-size:20px; color:var(--muted)"></i>
            <p class="mini" style="margin-top:8px">Nenhum documento para esta empresa.</p>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Nº</th><th>Tipo</th><th>Cliente</th><th>Data</th><th>Total</th><th>Hash</th><th>Estado</th></tr></thead>
              <tbody>
                @for (d of filtered(); track d.id) {
                  <tr><td><b>{{ d.id }}</b></td><td><span class="badge blue">{{ d.type ?? '—' }}</span></td><td>{{ d.client ?? '—' }}</td><td>{{ d.date ?? '—' }}</td><td><b>{{ d.total !== undefined ? fmt(d.total!) : '—' }}</b></td><td><span class="hash">{{ d.hash ?? '—' }}</span></td><td><span [class]="d.status==='PAGO'?'badge green':d.status==='EMITIDO'?'badge blue':'badge red'">{{ d.status ?? '—' }}</span></td></tr>
                }
              </tbody>
            </table>
          </div>
          <p class="mini" style="margin-top:8px; color:var(--muted)">{{ filtered().length }} documentos</p>
        }
      }
    </div>
  `,
})
export class DocumentosPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);
  readonly companyCtx = inject(CompanyContextService);

  q = signal<string>('');
  state = signal<LoadState<readonly InvoicingDoc[]>>({ kind: 'loading' });

  filtered = computed<readonly InvoicingDoc[]>(() => {
    const s = this.state();
    if (s.kind !== 'success') return [];
    const v = this.q().toLowerCase().trim();
    if (!v) return s.data;
    return s.data.filter((d) => d.id.toLowerCase().includes(v) || (d.client ?? '').toLowerCase().includes(v) || (d.hash ?? '').toLowerCase().includes(v));
  });

  kpiEmitidos = computed<string>(() => {
    const s = this.state();
    if (s.kind !== 'success') return '—';
    return String(s.data.filter((d) => d.status === 'EMITIDO').length);
  });
  kpiAnulados = computed<string>(() => {
    const s = this.state();
    if (s.kind !== 'success') return '—';
    return String(s.data.filter((d) => d.status === 'ANULADO').length);
  });
  kpiPendente = computed<string>(() => {
    const s = this.state();
    if (s.kind !== 'success') return '—';
    const pending = s.data.filter((d) => d.status !== 'PAGO' && d.status !== 'ANULADO');
    const sum = pending.reduce((acc, d) => acc + (d.total ?? 0), 0);
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(sum) + ' Kz';
  });
  kpiLiquidado = computed<string>(() => {
    const s = this.state();
    if (s.kind !== 'success') return '—';
    const paid = s.data.filter((d) => d.status === 'PAGO');
    const sum = paid.reduce((acc, d) => acc + (d.total ?? 0), 0);
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(sum) + ' Kz';
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    const companyId = this.companyCtx.activeCompany()?.id;
    if (!companyId) {
      this.state.set({ kind: 'error', message: 'Empresa não seleccionada' });
      return;
    }
    this.state.set({ kind: 'loading' });
    const url = `${this.apiConfig.baseUrl}/invoicing/documents?companyId=${encodeURIComponent(companyId)}&page=0&pageSize=20`;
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

  fmt(v: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v) + ' Kz';
  }

  private extractList(body: unknown): readonly InvoicingDoc[] {
    if (Array.isArray(body)) {
      return (body as unknown[]).filter((x): x is InvoicingDoc => typeof x === 'object' && x !== null && 'id' in (x as Record<string, unknown>)) as InvoicingDoc[];
    }
    if (body !== null && typeof body === 'object') {
      const obj = body as Record<string, unknown>;
      const arr = (obj['content'] ?? obj['data']) as unknown;
      if (Array.isArray(arr)) {
        return (arr as unknown[]).filter((x): x is InvoicingDoc => typeof x === 'object' && x !== null && 'id' in (x as Record<string, unknown>)) as InvoicingDoc[];
      }
    }
    return [];
  }

  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    return 'Não foi possível carregar os documentos. Tente novamente.';
  }
}
