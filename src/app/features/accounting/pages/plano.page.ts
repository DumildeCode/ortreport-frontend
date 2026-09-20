import { Component, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { Account } from '../models/account.model';

@Component({
  selector: 'app-plano-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Plano de Contas" moduleLabel="Contabilidade" description="Plano Geral de Contabilidade (PGC Angola)" />
    <div class="kpis">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-sitemap"></i></div><div class="label">Total de Contas</div><div class="value">142</div></div>
      <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Contas Activas</div><div class="value">138</div></div>
      <div class="kpi a"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Sem Movimento</div><div class="value">31</div></div>
      <div class="kpi v"><div class="icon"><i class="fa-solid fa-layer-group"></i></div><div class="label">Classes</div><div class="value">8</div></div>
    </div>

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-sitemap"></i> Plano de Contas</h3>
        <button class="btn primary" type="button"> <i class="fa-solid fa-plus"></i> Nova Conta</button>
      </div>
      <div class="filter-bar">
        <div class="search-input">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Pesquisar por código ou designação..." [value]="query()" (input)="onQuery($event)" />
        </div>
        <button class="btn" type="button"><i class="fa-solid fa-filter"></i> Filtros</button>
        <button class="btn" type="button"><i class="fa-solid fa-download"></i> Exportar</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Designação</th>
              <th>Classe</th>
              <th>Tipo</th>
              <th>Saldo Normal</th>
              <th>Saldo Actual</th>
            </tr>
          </thead>
          <tbody>
            @for (c of filtered(); track c.code) {
              <tr>
                <td><b>{{ c.code }}</b></td>
                <td>{{ c.name }}</td>
                <td>{{ c.classe }}</td>
                <td><span class="badge blue">{{ c.type }}</span></td>
                <td>{{ c.normalBalance }}</td>
                <td><b>{{ formatKz(c.balance) }}</b></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class PlanoPage {
  query = signal('');

  readonly contas: readonly Account[] = [
    { code: '11', name: 'Caixa', classe: '1', type: 'ACTIVO', normalBalance: 'DEBIT', balance: 1240000 },
    { code: '12', name: 'Depósitos à Ordem', classe: '1', type: 'ACTIVO', normalBalance: 'DEBIT', balance: 18450000 },
    { code: '21', name: 'Clientes', classe: '2', type: 'ACTIVO', normalBalance: 'DEBIT', balance: 12460000 },
    { code: '22', name: 'Fornecedores', classe: '2', type: 'PASSIVO', normalBalance: 'CREDIT', balance: 6780000 },
    { code: '31', name: 'Mercadorias', classe: '3', type: 'ACTIVO', normalBalance: 'DEBIT', balance: 9320000 },
    { code: '43', name: 'Activos Fixos Tangíveis', classe: '4', type: 'ACTIVO', normalBalance: 'DEBIT', balance: 34100000 },
    { code: '51', name: 'Capital Social', classe: '5', type: 'CAPITAL', normalBalance: 'CREDIT', balance: 25000000 },
    { code: '61', name: 'Vendas', classe: '6', type: 'RECEITA', normalBalance: 'CREDIT', balance: 48250000 },
    { code: '71', name: 'CMV', classe: '7', type: 'DESPESA', normalBalance: 'DEBIT', balance: 29870000 },
  ];

  filtered(): readonly Account[] {
    const q = this.query().toLowerCase().trim();
    if (!q) return this.contas;
    return this.contas.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
  }

  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.query.set(target.value);
  }

  formatKz(v: number): string {
    return new Intl.NumberFormat('pt-PT', { minimumFractionDigits: 2 }).format(v) + ' Kz';
  }
}
