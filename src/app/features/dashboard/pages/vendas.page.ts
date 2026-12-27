import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { DashboardFacade } from '../providers/dashboard-facade.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { formatKz, formatCount, formatLastUpdated } from '../utils/dashboard-formatters';

@Component({
  selector: 'app-vendas-page',
  standalone: true,
  imports: [PageHeaderComponent, KpiCardComponent, RouterLink],
  template: `
    <app-page-header title="Vendas" moduleLabel="Dashboard" description="Performance de vendas e facturação da empresa" />

    <div style="display:flex; gap:10px; align-items:center; margin: 12px 0 16px; flex-wrap:wrap">
      <span class="mini" style="color:var(--muted)">Empresa: <b>{{ companyContext.activeCompany()?.name ?? '—' }}</b>
        @if (facade.lastUpdated()) { · {{ formatLastUpdated(facade.lastUpdated()!) }} }
      </span>
      <span style="flex:1"></span>
      <button class="btn sm" type="button" (click)="facade.refresh()" [disabled]="facade.isLoading() || facade.isRefreshing()">
        @if (facade.isRefreshing()) { <i class="fa-solid fa-spinner fa-spin"></i> Actualizando... } @else { <i class="fa-solid fa-rotate"></i> Actualizar }
      </button>
    </div>

    @if (facade.isLoading()) {
      <div class="kpis">@for (i of [1,2,3,4]; track i) { <div class="skeleton" style="height:110px; border-radius:16px"></div> }</div>
    } @else if (facade.error(); as err) {
      <div class="card" style="border-color:var(--red); background:var(--red-soft)">
        <div class="card-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Erro</h3><span class="badge red">{{ err.status }} {{ err.code }}</span></div>
        <p class="mini" style="margin-top:8px">{{ err.message }}</p>
        <div style="margin-top:12px"><button class="btn primary sm" type="button" (click)="facade.loadDashboard()"><i class="fa-solid fa-rotate"></i> Tentar novamente</button></div>
      </div>
    } @else if (facade.dashboard(); as d) {
      @if (d.sales.totalSales === 0 && d.sales.emittedInvoices === 0) {
        <div class="card" style="text-align:center; padding:28px">
          <i class="fa-solid fa-cart-shopping" style="font-size:22px; color:var(--muted)"></i>
          <h3 style="margin-top:8px">Sem vendas registadas</h3>
          <p class="mini" style="margin-top:6px">Emita uma factura em <a routerLink="/invoicing/documentos">Invoicing</a> para ver KPIs.</p>
        </div>
      } @else {
        <div class="kpis">
          <app-kpi-card label="Total Vendido" [value]="fmtKz(d.sales.totalSales)" [delta]="fmtCount(d.sales.emittedInvoices)+' emitidas'" icon="fa-cart-shopping" />
          <app-kpi-card label="Pagas" [value]="fmtCount(d.sales.paidInvoices)" delta="PAGO" [deltaUp]="true" icon="fa-circle-check" variant="g" />
          <app-kpi-card label="Pendentes" [value]="fmtCount(d.sales.pendingInvoices)" delta="RASCUNHO" icon="fa-hourglass-half" variant="a" />
          <app-kpi-card label="Anuladas" [value]="fmtCount(d.sales.cancelledInvoices)" delta="ANULADO" icon="fa-ban" variant="r" />
          <app-kpi-card label="Notas Crédito" [value]="fmtKz(d.sales.creditNotesTotal)" icon="fa-file-circle-minus" />
          <app-kpi-card label="IVA Total" [value]="fmtKz(d.sales.taxTotal)" icon="fa-percent" variant="v" />
        </div>

        <div class="card" style="margin-top:16px">
          <div class="card-head"><h3><i class="fa-solid fa-table"></i> Detalhe Vendas</h3></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Indicador</th><th>Valor</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td>Total Vendas (não ANULADO)</td><td><b>{{ fmtKz(d.sales.totalSales) }}</b></td><td class="mini">sum total</td></tr>
                <tr><td>Emitidas</td><td><b>{{ fmtCount(d.sales.emittedInvoices) }}</b></td><td><span class="badge blue">EMITIDO</span></td></tr>
                <tr><td>Pagas</td><td><b>{{ fmtCount(d.sales.paidInvoices) }}</b></td><td><span class="badge green">PAGO</span></td></tr>
                <tr><td>Pendentes</td><td><b>{{ fmtCount(d.sales.pendingInvoices) }}</b></td><td><span class="badge amber">RASCUNHO</span></td></tr>
                <tr><td>Anuladas</td><td><b>{{ fmtCount(d.sales.cancelledInvoices) }}</b></td><td><span class="badge red">ANULADO</span></td></tr>
              </tbody>
            </table>
          </div>
          <p class="mini" style="margin-top:8px; color:var(--muted)">O ranking de clientes encontra-se em <a routerLink="/reporting">Reporting → Vendas</a>.</p>
        </div>
      }
    }
  `,
})
export class VendasPage implements OnInit {
  readonly facade = inject(DashboardFacade);
  readonly companyContext = inject(CompanyContextService);
  fmtKz = formatKz;
  fmtCount = formatCount;
  formatLastUpdated = formatLastUpdated;
  ngOnInit(): void { if (!this.facade.dashboard()) this.facade.loadDashboard(); }
}
