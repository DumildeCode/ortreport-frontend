import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';

@Component({
  selector: 'app-financeiro-page',
  standalone: true,
  imports: [PageHeaderComponent, KpiCardComponent],
  template: `
    <app-page-header title="Financeiro" moduleLabel="Dashboard" description="Indicadores financeiros e fluxo de caixa" />
    <div class="kpis">
      <app-kpi-card label="Receita" value="48.250.000 Kz" icon="fa-sack-dollar" />
      <app-kpi-card label="Despesas" value="29.870.000 Kz" icon="fa-receipt" variant="a" />
      <app-kpi-card label="Fluxo de Caixa 30d" value="3.820.000 Kz" icon="fa-wallet" variant="g" />
      <app-kpi-card label="Contas a Receber" value="12.460.000 Kz" icon="fa-file-invoice-dollar" variant="v" />
    </div>
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-scale-balanced"></i> Indicadores Chave</h3></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Indicador</th>
              <th>Valor</th>
              <th>Variação</th>
              <th>Tendência</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Margem Bruta</td>
              <td><b>38,1%</b></td>
              <td>+2,3pp</td>
              <td><span class="badge green">Subiu</span></td>
            </tr>
            <tr>
              <td>Liquidez Corrente</td>
              <td><b>2,14</b></td>
              <td>+0,08</td>
              <td><span class="badge green">Subiu</span></td>
            </tr>
            <tr>
              <td>Endividamento</td>
              <td><b>34,2%</b></td>
              <td>-2,0pp</td>
              <td><span class="badge green">Desceu</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class FinanceiroPage {}
