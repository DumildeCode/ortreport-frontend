import { Component, OnInit, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DashboardFacade } from '../providers/dashboard-facade.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { formatLastUpdated } from '../utils/dashboard-formatters';

interface AlertaView {
  readonly tipo: 'red' | 'amber' | 'blue' | 'green';
  readonly icon: string;
  readonly titulo: string;
  readonly desc: string;
  readonly route: string;
}

@Component({
  selector: 'app-alertas-page',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header title="Alertas" moduleLabel="Dashboard" description="Alertas e notificações críticas do sistema" />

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
      <div class="card">
        <div class="skeleton sk-line" style="height:72px"></div>
        <div class="skeleton sk-line" style="height:72px; margin-top:10px"></div>
        <div class="skeleton sk-line" style="height:72px; margin-top:10px"></div>
      </div>
    } @else if (facade.error(); as err) {
      <div class="card" style="border-color:var(--red); background:var(--red-soft)">
        <div class="card-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Erro</h3><span class="badge red">{{ err.status }} {{ err.code }}</span></div>
        <p class="mini" style="margin-top:8px">{{ err.message }}</p>
        <div style="margin-top:12px"><button class="btn primary sm" type="button" (click)="facade.loadDashboard()"><i class="fa-solid fa-rotate"></i> Tentar novamente</button></div>
      </div>
    } @else {
      @if (alertas().length === 0) {
        <div class="card" style="text-align:center; padding:32px">
          <div style="width:56px; height:56px; border-radius:16px; background:var(--green-soft); display:flex; align-items:center; justify-content:center; margin:0 auto 12px">
            <i class="fa-solid fa-check" style="color:var(--green); font-size:20px"></i>
          </div>
          <h3>Nenhum alerta activo</h3>
          <p class="mini" style="margin-top:6px">Tudo em dia para <b>{{ companyContext.activeCompany()?.name }}</b> — sem facturas pendentes, sem oportunidades paradas, sem activos em manutenção excessiva.</p>
        </div>
      } @else {
        <div class="card">
          <div class="card-head">
            <h3><i class="fa-solid fa-bell"></i> Alertas Activos ({{ alertas().length }})</h3>
            <span class="hint"><i class="fa-solid fa-circle" style="font-size:6px;color:var(--green);animation:pulse 2s infinite"></i> Actualizado agora</span>
          </div>
          @for (a of alertas(); track a.titulo) {
            <a class="alert-item" [routerLink]="a.route" style="text-decoration:none; color:inherit">
              <div class="ai-icon" [class]="a.tipo"><i [class]="'fa-solid ' + a.icon"></i></div>
              <div style="flex:1">
                <h4>{{ a.titulo }}</h4>
                <p>{{ a.desc }}</p>
              </div>
              <span class="btn ghost" style="padding:7px 11px"><i class="fa-solid fa-arrow-right"></i></span>
            </a>
          }
        </div>
      }
      <p class="mini" style="margin-top:10px; color:var(--muted)">Os alertas reflectem a situação actual da empresa.</p>
    }
  `,
})
export class AlertasPage implements OnInit {
  readonly facade = inject(DashboardFacade);
  readonly companyContext = inject(CompanyContextService);
  formatLastUpdated = formatLastUpdated;

  alertas = computed<readonly AlertaView[]>(() => {
    const d = this.facade.dashboard();
    if (!d) return [];
    const list: AlertaView[] = [];
    // Facturas pendentes
    if (d.sales.pendingInvoices > 0) {
      list.push({
        tipo: 'amber',
        icon: 'fa-file-invoice',
        titulo: `${d.sales.pendingInvoices} facturas pendentes (RASCUNHO)`,
        desc: `${d.sales.pendingInvoices} documentos por emitir — total pendente ${d.financial.pendingInvoicesTotal.toLocaleString('pt-AO')} Kz.`,
        route: '/invoicing/documentos',
      });
    }
    if (d.financial.accountsPayable > 0) {
      list.push({
        tipo: 'red',
        icon: 'fa-triangle-exclamation',
        titulo: `Contas a pagar: ${d.financial.accountsPayable.toLocaleString('pt-AO')} Kz`,
        desc: `PaymentCharges PENDING — requer liquidação.`,
        route: '/treasury/bancos',
      });
    }
    if (d.crm.openOpportunities > 0) {
      const conv = d.crm.conversionRate;
      list.push({
        tipo: 'blue',
        icon: 'fa-bullseye',
        titulo: `${d.crm.openOpportunities} oportunidades em aberto`,
        desc: `Pipeline ${d.crm.pipelineValue.toLocaleString('pt-AO')} Kz · conversão ${conv.toFixed(1)}% · ${d.crm.totalLeads} leads.`,
        route: '/crm/oportunidades',
      });
    }
    if (d.assets.inMaintenance > 0) {
      list.push({
        tipo: 'amber',
        icon: 'fa-wrench',
        titulo: `${d.assets.inMaintenance} activos em manutenção`,
        desc: `Ver Fixed Assets → Manutenções.`,
        route: '/fixed-assets/manutencoes',
      });
    }
    if (d.sales.cancelledInvoices > 0) {
      list.push({
        tipo: 'red',
        icon: 'fa-ban',
        titulo: `${d.sales.cancelledInvoices} facturas anuladas`,
        desc: `Requer reconciliação — total notas crédito ${d.sales.creditNotesTotal.toLocaleString('pt-AO')} Kz.`,
        route: '/invoicing/documentos',
      });
    }
    return list;
  });

  ngOnInit(): void { if (!this.facade.dashboard()) this.facade.loadDashboard(); }
}
