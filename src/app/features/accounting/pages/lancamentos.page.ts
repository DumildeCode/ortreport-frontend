import { Component, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { Release } from '../models/account.model';

@Component({
  selector: 'app-lancamentos-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Lançamentos" moduleLabel="Contabilidade" description="Lançamentos contabilísticos com partida dobrada" />
    <div class="kpis">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-pen-to-square"></i></div><div class="label">Lançamentos</div><div class="value">912</div><div class="delta neutral">exercício 2026</div></div>
      <div class="kpi g"><div class="icon"><i class="fa-solid fa-check-double"></i></div><div class="label">Confirmados</div><div class="value">878</div></div>
      <div class="kpi a"><div class="icon"><i class="fa-solid fa-pencil"></i></div><div class="label">Rascunhos</div><div class="value">28</div></div>
      <div class="kpi r"><div class="icon"><i class="fa-solid fa-rotate-left"></i></div><div class="label">Rectificações</div><div class="value">6</div></div>
    </div>

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-list"></i> Lançamentos</h3>
        <div style="display:flex; gap:8px">
          <button class="btn" type="button"><i class="fa-solid fa-download"></i> Exportar</button>
          <button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Novo</button>
        </div>
      </div>
      <div class="filter-bar">
        <div class="search-input">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Pesquisar lançamento..." [value]="q()" (input)="onQuery($event)" />
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nº</th>
              <th>Data</th>
              <th>Descrição</th>
              <th>Tipo</th>
              <th>Débito</th>
              <th>Crédito</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            @for (l of filtered(); track l.id) {
              <tr class="clickable">
                <td><b>{{ l.id }}</b></td>
                <td>{{ l.date }}</td>
                <td>{{ l.description }}</td>
                <td><span class="badge blue">{{ l.type }}</span></td>
                <td>{{ fmt(l.debit) }}</td>
                <td>{{ fmt(l.credit) }}</td>
                <td><span [class]="l.status === 'CONFIRMADO' ? 'badge green' : 'badge amber'">{{ l.status }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-scale-balanced"></i> Indicador de Equilíbrio</h3></div>
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:13px">
        <span>Total Débito: <b style="color:var(--blue)">9.120.000 Kz</b></span>
        <span>Total Crédito: <b style="color:var(--blue)">9.120.000 Kz</b></span>
        <span class="badge green"><i class="fa-solid fa-check"></i> Equilibrado</span>
      </div>
      <p class="mini" style="margin-top:10px;">O equilíbrio é validado pelo backend; o frontend apenas apresenta o resultado.</p>
    </div>
  `,
})
export class LancamentosPage {
  q = signal('');

  readonly lancamentos: readonly Release[] = [
    { id: 'LAN-2026-000912', date: '2026-09-18', description: 'Venda a Dinheiro — FT2026-000284', type: 'NORMAL', debit: 9120000, credit: 9120000, status: 'CONFIRMADO' },
    { id: 'LAN-2026-000911', date: '2026-09-18', description: 'Recebimento Cliente Sonangol', type: 'NORMAL', debit: 850000, credit: 850000, status: 'CONFIRMADO' },
    { id: 'LAN-2026-000910', date: '2026-09-17', description: 'Compra de mercadorias', type: 'NORMAL', debit: 4300000, credit: 4300000, status: 'CONFIRMADO' },
    { id: 'LAN-2026-000909', date: '2026-09-17', description: 'Provisão para férias', type: 'NORMAL', debit: 620000, credit: 620000, status: 'RASCUNHO' },
  ];

  filtered(): readonly Release[] {
    const v = this.q().toLowerCase();
    if (!v) return this.lancamentos;
    return this.lancamentos.filter((l) => l.id.toLowerCase().includes(v) || l.description.toLowerCase().includes(v));
  }

  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.q.set(target.value);
  }

  fmt(v: number): string {
    return new Intl.NumberFormat('pt-PT', { minimumFractionDigits: 2 }).format(v) + ' Kz';
  }
}
