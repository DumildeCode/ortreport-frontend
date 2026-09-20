import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';

@Component({
  selector: 'app-vendas-page',
  standalone: true,
  imports: [PageHeaderComponent, KpiCardComponent],
  template: `
    <app-page-header title="Vendas" moduleLabel="Dashboard" description="Performance de vendas e facturação" />
    <div class="kpis">
      <app-kpi-card label="Total Vendido" value="48.250.000 Kz" icon="fa-cart-shopping" />
      <app-kpi-card label="Facturas Pagas" value="198" icon="fa-circle-check" variant="g" />
      <app-kpi-card label="Por Receber" value="12.460.000 Kz" icon="fa-hourglass-half" variant="a" />
      <app-kpi-card label="Anuladas" value="11" icon="fa-ban" variant="r" />
    </div>
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-trophy"></i> Top Clientes</h3></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Facturado</th>
              <th>Nº Docs</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>Sonangol EP</b></td>
              <td>18.420.000 Kz</td>
              <td>14</td>
            </tr>
            <tr>
              <td><b>Banco BAI</b></td>
              <td>12.400.000 Kz</td>
              <td>9</td>
            </tr>
            <tr>
              <td><b>Unitel SA</b></td>
              <td>8.750.000 Kz</td>
              <td>22</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class VendasPage {}
