import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { NotificationService } from '../../../core/services/notification.service';

interface Kpi {
  readonly label: string;
  readonly value: string;
  readonly delta: string;
  readonly up: boolean;
  readonly icon: string;
  readonly variant: '' | 'g' | 'a' | 'v' | 'r';
}

@Component({
  selector: 'app-geral-page',
  standalone: true,
  imports: [PageHeaderComponent, KpiCardComponent, RouterLink],
  template: `
    <app-page-header title="Visão Geral" moduleLabel="Dashboard" description="Visão consolidada de todos os módulos do ERP" />

    <div class="kpis">
      @for (k of kpis; track k.label) {
        <app-kpi-card [label]="k.label" [value]="k.value" [delta]="k.delta" [deltaUp]="k.up" [icon]="k.icon" [variant]="k.variant" />
      }
    </div>

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-chart-line"></i> Receita vs Despesa — 2026</h3>
        <span class="hint">Valores em milhões Kz</span>
      </div>
      <svg viewBox="0 0 760 230" style="width:100%; height:auto">
        <line x1="50" y1="18" x2="742" y2="18" stroke="var(--border)" stroke-width="1" />
        <line x1="50" y1="76" x2="742" y2="76" stroke="var(--border)" stroke-width="1" />
        <line x1="50" y1="134" x2="742" y2="134" stroke="var(--border)" stroke-width="1" />
        <line x1="50" y1="202" x2="742" y2="202" stroke="var(--border)" stroke-width="1" />
        <!-- Receita -->
        <path d="M50,120 L110,95 L170,105 L230,70 L290,80 L350,45 L410,55 L470,35 L530,18 L590,30 L650,12 L742,10" fill="none" stroke="#1B75BB" stroke-width="2.2" />
        <!-- Despesa -->
        <path d="M50,155 L110,148 L170,152 L230,130 L290,135 L350,120 L410,125 L470,115 L530,105 L590,112 L650,98 L742,92" fill="none" stroke="#EF4444" stroke-width="2.2" />
      </svg>
      <div class="legend">
        <span><i style="background:#1B75BB"></i> Receita</span>
        <span><i style="background:#EF4444"></i> Despesa</span>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-clock-rotate-left"></i> Actividade Recente</h3></div>
        <div class="table-wrap">
          <table>
            <tbody>
              @for (a of atividade; track a[0]) {
                <tr>
                  <td style="width:34px"><span class="badge blue" style="padding:3px 7px"><i class="fa-solid fa-circle"></i></span></td>
                  <td><b>{{ a[0] }}</b><div class="mini" style="margin-top:3px">{{ a[1] }}</div></td>
                  <td style="text-align:right" class="mini">{{ a[2] }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-bolt"></i> Atalhos Rápidos</h3></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
          <a class="btn" routerLink="/invoicing/documentos" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-file-circle-plus" style="color:var(--blue)"></i> Nova Factura</a>
          <a class="btn" routerLink="/accounting/lancamentos" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-pen-to-square" style="color:var(--blue)"></i> Novo Lançamento</a>
          <a class="btn" routerLink="/treasury/movimentos" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-money-bill-transfer" style="color:var(--blue)"></i> Movimento Tesouraria</a>
          <a class="btn" routerLink="/crm/leads" style="justify-content:flex-start; padding:14px"><i class="fa-solid fa-user-plus" style="color:var(--blue)"></i> Novo Lead</a>
          <button class="btn" style="justify-content:flex-start; padding:14px" (click)="notify()"><i class="fa-solid fa-boxes-stacked" style="color:var(--blue)"></i> Entrada de Stock</button>
          <button class="btn" style="justify-content:flex-start; padding:14px" (click)="notify()"><i class="fa-solid fa-clock" style="color:var(--blue)"></i> Agendar Relatório</button>
        </div>
      </div>
    </div>
  `,
})
export class GeralPage {
  private readonly notifyService = inject(NotificationService);

  readonly kpis: readonly Kpi[] = [
    { label: 'Receita Total', value: '48.250.000,00 Kz', delta: '+12,4%', up: true, icon: 'fa-coins', variant: '' },
    { label: 'Despesas', value: '29.870.000,00 Kz', delta: '+4,1%', up: false, icon: 'fa-arrow-trend-down', variant: 'a' },
    { label: 'Margem Líquida', value: '38,1%', delta: '+2,3pp', up: true, icon: 'fa-chart-line', variant: 'g' },
    { label: 'Contas a Receber', value: '12.460.000,00 Kz', delta: '-3,2%', up: true, icon: 'fa-file-invoice-dollar', variant: 'v' },
  ];

  readonly atividade: readonly (readonly [string, string, string])[] = [
    ['Factura FT2026-000284 emitida', 'Invoicing', 'há 12 min'],
    ['Pagamento de 850.000 Kz recebido', 'Treasury', 'há 34 min'],
    ['Lançamento LAN-2026-000912 confirmado', 'Accounting', 'há 1 h'],
    ['Oportunidade "Expansão Benguela" → WON', 'CRM', 'há 2 h'],
  ];

  notify(): void {
    this.notifyService.show('info', 'Em desenvolvimento', 'Funcionalidade disponível em breve.');
  }
}
