import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

interface Alerta {
  readonly tipo: 'red' | 'amber' | 'blue' | 'green';
  readonly icon: string;
  readonly titulo: string;
  readonly desc: string;
  readonly tempo: string;
  readonly route: string;
}

@Component({
  selector: 'app-alertas-page',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header title="Alertas" moduleLabel="Dashboard" description="Alertas e notificações críticas do sistema" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-bell"></i> Alertas Activos ({{ alertas.length }})</h3>
        <span class="hint"><i class="fa-solid fa-circle" style="font-size:6px;color:var(--green);animation:pulse 2s infinite"></i> Actualizado agora</span>
      </div>
      @for (a of alertas; track a.titulo) {
        <a class="alert-item" [routerLink]="a.route" style="text-decoration:none; color:inherit">
          <div class="ai-icon" [class]="a.tipo"><i [class]="'fa-solid ' + a.icon"></i></div>
          <div style="flex:1">
            <h4>{{ a.titulo }}</h4>
            <p>{{ a.desc }}</p>
            <div class="time"><i class="fa-regular fa-clock"></i> {{ a.tempo }}</div>
          </div>
          <span class="btn ghost" style="padding:7px 11px"><i class="fa-solid fa-arrow-right"></i></span>
        </a>
      }
    </div>
  `,
})
export class AlertasPage {
  readonly alertas: readonly Alerta[] = [
    {
      tipo: 'red',
      icon: 'fa-triangle-exclamation',
      titulo: 'Obrigações fiscais OVERDUE',
      desc: 'IVA de Agosto vencido há 9 dias — 1.180.000 Kz em falta.',
      tempo: 'há 2 horas',
      route: '/tax/obrigacoes',
    },
    {
      tipo: 'amber',
      icon: 'fa-box-open',
      titulo: 'Stock em ruptura',
      desc: 'Cimento Nº1 (SKU-CC-001) abaixo do mínimo em Armazém Central.',
      tempo: 'há 5 horas',
      route: '/stock/saldos',
    },
    {
      tipo: 'blue',
      icon: 'fa-clock',
      titulo: 'Oportunidades paradas >7 dias',
      desc: '3 oportunidades em NEGOCIAÇÃO sem interacção desde 12/09.',
      tempo: 'há 1 dia',
      route: '/crm/oportunidades',
    },
  ];
}
