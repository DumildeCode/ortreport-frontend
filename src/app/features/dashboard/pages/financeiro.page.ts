import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { DashboardFacade } from '../providers/dashboard-facade.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { formatKz, formatCount, formatLastUpdated } from '../utils/dashboard-formatters';

@Component({
  selector: 'app-financeiro-page',
  standalone: true,
  imports: [PageHeaderComponent, KpiCardComponent, RouterLink],
  template: `
    <app-page-header title="Financeiro" moduleLabel="Dashboard" description="Indicadores financeiros e fluxo de caixa da empresa" />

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
      <div class="card" style="margin-top:16px"><div class="skeleton sk-line" style="height:120px"></div></div>
    } @else if (facade.error(); as err) {
      <div class="card" style="border-color:var(--red); background:var(--red-soft)">
        <div class="card-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Erro</h3><span class="badge red">{{ err.status }} {{ err.code }}</span></div>
        <p class="mini" style="margin-top:8px">{{ err.message }}</p>
        <div style="margin-top:12px"><button class="btn primary sm" type="button" (click)="facade.loadDashboard()"><i class="fa-solid fa-rotate"></i> Tentar novamente</button></div>
      </div>
    } @else if (facade.dashboard(); as d) {
      @if (d.financial.totalRevenue === 0 && d.financial.totalExpenses === 0 && d.financial.totalInvoices === 0) {
        <div class="card" style="text-align:center; padding:28px">
          <i class="fa-solid fa-inbox" style="font-size:22px; color:var(--muted)"></i>
          <h3 style="margin-top:8px">Sem dados financeiros para esta empresa/período</h3>
          <p class="mini" style="margin-top:6px">Crie movimentos de tesouraria (INFLOW/OUTFLOW) e facturas EMITIDO para ver KPIs.</p>
        </div>
      } @else {
        <div class="kpis">
          <app-kpi-card label="Receita" [value]="fmtKz(d.financial.totalRevenue)" icon="fa-sack-dollar" />
          <app-kpi-card label="Despesas" [value]="fmtKz(d.financial.totalExpenses)" icon="fa-receipt" variant="a" />
          <app-kpi-card label="Fluxo Caixa Líquido" [value]="fmtKz(d.financial.netCashFlow)" [delta]="d.financial.netCashFlow >=0 ? 'Positivo' : 'Negativo'" [deltaUp]="d.financial.netCashFlow >=0" icon="fa-wallet" [variant]="d.financial.netCashFlow >=0 ? 'g' : 'r'" />
          <app-kpi-card label="Contas a Receber" [value]="fmtKz(d.financial.accountsReceivable)" delta="EMITIDO" icon="fa-file-invoice-dollar" variant="v" />
          <app-kpi-card label="Contas a Pagar" [value]="fmtKz(d.financial.accountsPayable)" delta="PENDING" icon="fa-file-invoice" variant="a" />
          <app-kpi-card label="Pendentes" [value]="fmtKz(d.financial.pendingInvoicesTotal)" [delta]="fmtCount(d.financial.totalInvoices)+' docs'" icon="fa-hourglass-half" />
        </div>

        <div class="card" style="margin-top:16px">
          <div class="card-head"><h3><i class="fa-solid fa-scale-balanced"></i> Detalhe Financeiro</h3></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Indicador</th><th>Valor</th><th>Origem</th></tr></thead>
              <tbody>
                <tr><td>Receita Total</td><td><b>{{ fmtKz(d.financial.totalRevenue) }}</b></td><td class="mini">Treasury INFLOW sum</td></tr>
                <tr><td>Despesas Totais</td><td><b>{{ fmtKz(d.financial.totalExpenses) }}</b></td><td class="mini">Treasury OUTFLOW sum</td></tr>
                <tr><td>Fluxo Líquido</td><td><b>{{ fmtKz(d.financial.netCashFlow) }}</b></td><td class="mini">receita - despesa</td></tr>
                <tr><td>Contas a Receber</td><td><b>{{ fmtKz(d.financial.accountsReceivable) }}</b></td><td class="mini">Invoicing EMITIDO</td></tr>
                <tr><td>Contas a Pagar</td><td><b>{{ fmtKz(d.financial.accountsPayable) }}</b></td><td class="mini">PaymentCharges PENDING</td></tr>
                <tr><td>Total Facturas</td><td><b>{{ fmtCount(d.financial.totalInvoices) }}</b></td><td class="mini">Invoicing count</td></tr>
              </tbody>
            </table>
          </div>
          <p class="mini" style="margin-top:8px; color:var(--muted)">Para margem, liquidez e endividamento, consulte o Balanço em Reporting.</p>
        </div>
      }
    }
  `,
})
export class FinanceiroPage implements OnInit {
  readonly facade = inject(DashboardFacade);
  readonly companyContext = inject(CompanyContextService);
  fmtKz = formatKz;
  fmtCount = formatCount;
  formatLastUpdated = formatLastUpdated;
  ngOnInit(): void { if (!this.facade.dashboard()) this.facade.loadDashboard(); }
}
