import { Component, OnInit, OnDestroy, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { DashboardFacade } from '../providers/dashboard-facade.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { formatKz, formatCount, formatPercent, formatLastUpdated } from '../utils/dashboard-formatters';

@Component({
  selector: 'app-geral-page',
  standalone: true,
  imports: [PageHeaderComponent, KpiCardComponent, RouterLink],
  template: `
    <app-page-header
      title="Visão Geral"
      moduleLabel="Dashboard"
      [description]="headerDescription()"
    />

    <div style="display:flex; gap:10px; align-items:center; margin: 12px 0 16px; flex-wrap:wrap">
      <span class="mini" style="color:var(--muted)">
        Empresa: <b>{{ companyContext.activeCompany()?.name ?? '—' }}</b>
        @if (facade.lastUpdated()) {
          · {{ formatLastUpdated(facade.lastUpdated()!) }}
        }
      </span>
      <span style="flex:1"></span>
      <button class="btn sm" type="button" (click)="facade.refresh()" [disabled]="facade.isLoading() || facade.isRefreshing()">
        @if (facade.isRefreshing()) {
          <i class="fa-solid fa-spinner fa-spin"></i> Actualizando...
        } @else {
          <i class="fa-solid fa-rotate"></i> Actualizar
        }
      </button>
    </div>

    @if (facade.isLoading()) {
      <div class="kpis">
        @for (i of [1,2,3,4,5,6,7,8]; track i) {
          <div class="skeleton" style="height:110px; border-radius:16px"></div>
        }
      </div>
      <div class="card" style="margin-top:16px">
        <div class="skeleton sk-line" style="height:180px"></div>
      </div>
    } @else if (facade.error(); as err) {
      <div class="card" style="border-color:var(--red); background:var(--red-soft)">
        <div class="card-head">
          <h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Não foi possível carregar o painel</h3>
        </div>
        <p class="mini" style="margin-top:8px">{{ err.message }}</p>
        @if (err.status === 403) {
          <p class="mini" style="margin-top:6px">Não tem permissão para ver este painel. Contacte o administrador.</p>
        } @else if (err.status === 0) {
          <p class="mini" style="margin-top:6px; color:var(--muted)">Verifique a sua ligação à internet e tente novamente.</p>
        } @else if (err.status === 429) {
          <p class="mini" style="margin-top:6px">
            @if (err.retryAfterSeconds) { Tente novamente em {{ err.retryAfterSeconds }}s. }
          </p>
        }
        <div style="margin-top:14px; display:flex; gap:8px">
          <button class="btn primary sm" type="button" (click)="facade.loadDashboard()"><i class="fa-solid fa-rotate"></i> Tentar novamente</button>
          <a routerLink="/reporting" class="btn sm"><i class="fa-solid fa-chart-column"></i> Ir para Reporting</a>
        </div>
      </div>
    } @else if (dashboard(); as d) {
      <!-- Empty check: todos os totais zero -->
      @if (isEmpty(d)) {
        <div class="card" style="text-align:center; padding:32px">
          <div style="width:56px; height:56px; border-radius:16px; background:var(--blue-soft); display:flex; align-items:center; justify-content:center; margin:0 auto 12px">
            <i class="fa-solid fa-inbox" style="color:var(--blue); font-size:20px"></i>
          </div>
          <h3>Nenhum dado disponível para esta empresa.</h3>
          <p class="mini" style="margin-top:6px; max-width:520px; margin-inline:auto">
            O backend não retornou movimentos, facturas ou oportunidades para <b>{{ companyContext.activeCompany()?.name }}</b>.
            Crie um lançamento, uma factura ou uma oportunidade para ver KPIs.
          </p>
          <div style="margin-top:14px; display:flex; gap:8px; justify-content:center">
            <a routerLink="/accounting/movimentos" class="btn sm"><i class="fa-solid fa-book"></i> Lançamentos</a>
            <a routerLink="/invoicing/documentos" class="btn sm"><i class="fa-solid fa-file-invoice"></i> Facturas</a>
          </div>
        </div>
      } @else {
        <!-- Financeiro -->
        <div class="mini" style="font-weight:700; letter-spacing:0.04em; text-transform:uppercase; margin:14px 2px 8px; color:var(--muted)">Financeiro</div>
        <div class="kpis">
          <app-kpi-card label="Receita Total" [value]="fmtKz(d.financial.totalRevenue)" delta="Treasury INFLOW" [deltaUp]="true" icon="fa-coins" variant="" />
          <app-kpi-card label="Despesas" [value]="fmtKz(d.financial.totalExpenses)" delta="Treasury OUTFLOW" [deltaUp]="false" icon="fa-arrow-trend-down" variant="a" />
          <app-kpi-card label="Fluxo Caixa Líquido" [value]="fmtKz(d.financial.netCashFlow)" [delta]="d.financial.netCashFlow >= 0 ? 'Positivo' : 'Negativo'" [deltaUp]="d.financial.netCashFlow >= 0" icon="fa-wallet" [variant]="d.financial.netCashFlow >= 0 ? 'g' : 'r'" />
          <app-kpi-card label="Contas a Receber" [value]="fmtKz(d.financial.accountsReceivable)" delta="EMITIDO" icon="fa-file-invoice-dollar" variant="v" />
          <app-kpi-card label="Contas a Pagar" [value]="fmtKz(d.financial.accountsPayable)" delta="PENDING" icon="fa-file-invoice" variant="a" />
          <app-kpi-card label="Facturas Pendentes" [value]="fmtKz(d.financial.pendingInvoicesTotal)" [delta]="fmtCount(d.financial.totalInvoices) + ' docs'" icon="fa-hourglass-half" variant="" />
        </div>

        <!-- Receita vs Despesa — comparação real de dois valores (sem série mensal fake) -->
        <div class="card" style="margin-top:14px">
          <div class="card-head">
            <h3><i class="fa-solid fa-scale-balanced"></i> Receita vs Despesa — comparativo real</h3>
            <span class="hint">Comparativo do período</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; align-items:end; padding:12px 0">
            <div>
              <div class="mini" style="font-weight:700">Receita</div>
              <div style="font-size:22px; font-weight:800; color:#1B75BB">{{ fmtKz(d.financial.totalRevenue) }}</div>
              <div style="height:12px; background:var(--border); border-radius:999px; margin-top:8px; overflow:hidden">
                <div style="height:100%; background:#1B75BB; border-radius:999px" [style.width.%]="barWidth(d.financial.totalRevenue, d.financial.totalRevenue + d.financial.totalExpenses)"></div>
              </div>
            </div>
            <div>
              <div class="mini" style="font-weight:700">Despesa</div>
              <div style="font-size:22px; font-weight:800; color:#EF4444">{{ fmtKz(d.financial.totalExpenses) }}</div>
              <div style="height:12px; background:var(--border); border-radius:999px; margin-top:8px; overflow:hidden">
                <div style="height:100%; background:#EF4444; border-radius:999px" [style.width.%]="barWidth(d.financial.totalExpenses, d.financial.totalRevenue + d.financial.totalExpenses)"></div>
              </div>
            </div>
          </div>
          <p class="mini" style="margin-top:8px; color:var(--muted)">Saldo: <b [style.color]="d.financial.netCashFlow >= 0 ? 'var(--green)' : 'var(--red)'">{{ fmtKz(d.financial.netCashFlow) }}</b> · Empresa {{ companyContext.activeCompany()?.name }}</p>
        </div>

        <!-- Vendas -->
        <div class="mini" style="font-weight:700; letter-spacing:0.04em; text-transform:uppercase; margin:18px 2px 8px; color:var(--muted)">Vendas</div>
        <div class="kpis">
          <app-kpi-card label="Total Vendido" [value]="fmtKz(d.sales.totalSales)" [delta]="fmtCount(d.sales.emittedInvoices) + ' emitidas'" icon="fa-cart-shopping" />
          <app-kpi-card label="Pagas" [value]="fmtCount(d.sales.paidInvoices)" delta="PAGO" [deltaUp]="true" icon="fa-circle-check" variant="g" />
          <app-kpi-card label="Pendentes" [value]="fmtCount(d.sales.pendingInvoices)" delta="RASCUNHO" icon="fa-hourglass-half" variant="a" />
          <app-kpi-card label="Anuladas" [value]="fmtCount(d.sales.cancelledInvoices)" delta="ANULADO" icon="fa-ban" variant="r" />
          <app-kpi-card label="Notas Crédito" [value]="fmtKz(d.sales.creditNotesTotal)" icon="fa-file-circle-minus" variant="" />
          <app-kpi-card label="IVA Total" [value]="fmtKz(d.sales.taxTotal)" icon="fa-percent" variant="v" />
        </div>

        <!-- CRM -->
        <div class="mini" style="font-weight:700; letter-spacing:0.04em; text-transform:uppercase; margin:18px 2px 8px; color:var(--muted)">CRM</div>
        <div class="kpis">
          <app-kpi-card label="Leads" [value]="fmtCount(d.crm.totalLeads)" icon="fa-user-plus" />
          <app-kpi-card label="Oportunidades Abertas" [value]="fmtCount(d.crm.openOpportunities)" delta="WON/LOST excluídos" icon="fa-bullseye" variant="a" />
          <app-kpi-card label="Pipeline" [value]="fmtKz(d.crm.pipelineValue)" icon="fa-diagram-project" variant="v" />
          <app-kpi-card label="Ganhos" [value]="fmtCount(d.crm.wonCount)" delta="WON" [deltaUp]="true" icon="fa-trophy" variant="g" />
          <app-kpi-card label="Perdidas" [value]="fmtCount(d.crm.lostCount)" delta="LOST" icon="fa-circle-xmark" variant="r" />
          <app-kpi-card label="Conversão" [value]="fmtPct(d.crm.conversionRate)" icon="fa-chart-line" variant="" />
          <app-kpi-card label="Comissões" [value]="fmtKz(d.crm.totalCommissions)" icon="fa-sack-dollar" variant="" />
        </div>

        <!-- Activos -->
        <div class="mini" style="font-weight:700; letter-spacing:0.04em; text-transform:uppercase; margin:18px 2px 8px; color:var(--muted)">Activos Fixos</div>
        <div class="kpis">
          <app-kpi-card label="Total Activos" [value]="fmtCount(d.assets.totalAssets)" icon="fa-industry" />
          <app-kpi-card label="Valor Aquisição" [value]="fmtKz(d.assets.totalAcquisitionValue)" icon="fa-coins" variant="" />
          <app-kpi-card label="Valor Líquido" [value]="fmtKz(d.assets.totalNetBookValue)" icon="fa-scale-balanced" variant="g" />
          <app-kpi-card label="Depreciação Acumulada" [value]="fmtKz(d.assets.accumulatedDepreciation)" icon="fa-chart-line" variant="a" />
          <app-kpi-card label="Depreciação Mensal" [value]="fmtKz(d.assets.monthlyDepreciation)" delta="mês actual Africa/Luanda" icon="fa-calendar" variant="" />
          <app-kpi-card label="Em Manutenção" [value]="fmtCount(d.assets.inMaintenance)" icon="fa-wrench" variant="v" />
          <app-kpi-card label="Alienados" [value]="fmtCount(d.assets.disposed)" icon="fa-right-from-bracket" variant="r" />
        </div>

        <!-- Atalhos (UI config permitido) -->
        <div class="grid-2" style="margin-top:18px">
          <div class="card">
            <div class="card-head"><h3><i class="fa-solid fa-bolt"></i> Atalhos Rápidos</h3></div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
              <a class="btn" routerLink="/invoicing/documentos" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-file-circle-plus" style="color:var(--blue)"></i> Nova Factura</a>
              <a class="btn" routerLink="/accounting/movimentos" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-pen-to-square" style="color:var(--blue)"></i> Novo Lançamento</a>
              <a class="btn" routerLink="/treasury/movimentos" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-money-bill-transfer" style="color:var(--blue)"></i> Movimento Tesouraria</a>
              <a class="btn" routerLink="/crm/leads" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-user-plus" style="color:var(--blue)"></i> Novo Lead</a>
            </div>
          </div>
          <div class="card">
            <div class="card-head"><h3><i class="fa-solid fa-clock-rotate-left"></i> Última actualização</h3></div>
            <p class="mini" style="margin-top:6px">Sincronizado em <b>{{ formatLastUpdated(facade.lastUpdated()!) }}</b></p>
            <p class="mini" style="margin-top:4px; color:var(--muted)">Empresa <b>{{ companyContext.activeCompany()?.name }}</b></p>
            <div style="margin-top:12px; display:flex; gap:8px">
              <button class="btn primary sm" type="button" (click)="facade.refresh()" [disabled]="facade.isRefreshing()"><i class="fa-solid fa-rotate"></i> Actualizar agora</button>
              <a routerLink="/reporting" class="btn sm"><i class="fa-solid fa-chart-column"></i> Ver Reporting</a>
            </div>
          </div>
        </div>
      }
    }
  `,
})
export class GeralPage implements OnInit, OnDestroy {
  readonly facade = inject(DashboardFacade);
  readonly companyContext = inject(CompanyContextService);

  ngOnInit(): void {
    this.facade.loadDashboard();
  }

  ngOnDestroy(): void {
    // Não limpar estado aqui — manter cache durante navegação; CompanyContext switch já limpa via geração
  }

  headerDescription(): string {
    const co = this.companyContext.activeCompany()?.name ?? '—';
    return `Visão executiva consolidada da empresa ${co}`;
  }

  dashboard = this.facade.dashboard;

  fmtKz = formatKz;
  fmtCount = formatCount;
  fmtPct = formatPercent;
  formatLastUpdated = formatLastUpdated;

  barWidth(value: number, total: number): number {
    if (total <= 0) return 0;
    return Math.max(4, Math.min(100, (value / total) * 100));
  }

  isEmpty(d: import('../models/dashboard.model').MainDashboard): boolean {
    const f = d.financial, s = d.sales, c = d.crm, a = d.assets;
    return (
      f.totalRevenue === 0 && f.totalExpenses === 0 && f.totalInvoices === 0 &&
      s.totalSales === 0 && s.emittedInvoices === 0 &&
      c.totalLeads === 0 && c.openOpportunities === 0 &&
      a.totalAssets === 0
    );
  }
}
