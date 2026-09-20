import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

interface Balancete {
  readonly id: string;
  readonly periodo: string;
  readonly estado: 'PROVISÓRIO' | 'DEFINITIVO';
  readonly equilibrio: 'Equilibrado' | 'Diferença';
  readonly autor: string;
  readonly debito: number;
  readonly credito: number;
}

@Component({
  selector: 'app-balancetes-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Balancetes" moduleLabel="Contabilidade" description="Balancetes provisórios e definitivos" />
    <div class="grid-3">
      <div class="card" style="text-align:center"><div class="mini">Total Débito</div><div style="font-size:22px; font-weight:800; color:var(--blue); margin-top:6px">2.140.000 Kz</div></div>
      <div class="card" style="text-align:center"><div class="mini">Total Crédito</div><div style="font-size:22px; font-weight:800; color:var(--blue); margin-top:6px">2.140.000 Kz</div></div>
      <div class="card" style="text-align:center"><div class="mini">Equilíbrio</div><div style="font-size:22px; font-weight:800; color:var(--green); margin-top:6px"><i class="fa-solid fa-circle-check"></i> OK</div></div>
    </div>
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-scale-balanced"></i> Balancetes</h3>
        <button class="btn primary" type="button"><i class="fa-solid fa-play"></i> Gerar Balancete</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Código</th><th>Período</th><th>Estado</th><th>Equilíbrio</th><th>Gerado Por</th><th>Débito</th><th>Crédito</th>
            </tr>
          </thead>
          <tbody>
            @for (b of balancetes; track b.id) {
              <tr>
                <td><b>{{ b.id }}</b></td>
                <td>{{ b.periodo }}</td>
                <td><span [class]="b.estado === 'DEFINITIVO' ? 'badge green' : 'badge amber'">{{ b.estado }}</span></td>
                <td><span class="badge green">{{ b.equilibrio }}</span></td>
                <td>{{ b.autor }}</td>
                <td><b>{{ fmt(b.debito) }}</b></td>
                <td><b>{{ fmt(b.credito) }}</b></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class BalancetesPage {
  readonly balancetes: readonly Balancete[] = [
    { id: 'BL-2026-09', periodo: 'Setembro 2026', estado: 'PROVISÓRIO', equilibrio: 'Equilibrado', autor: 'EV', debito: 2140000, credito: 2140000 },
    { id: 'BL-2026-08', periodo: 'Agosto 2026', estado: 'DEFINITIVO', equilibrio: 'Equilibrado', autor: 'EV', debito: 8980000, credito: 8980000 },
    { id: 'BL-2026-07', periodo: 'Julho 2026', estado: 'DEFINITIVO', equilibrio: 'Equilibrado', autor: 'EV', debito: 7420000, credito: 7420000 },
  ];
  fmt(v: number): string { return new Intl.NumberFormat('pt-PT', { minimumFractionDigits: 2 }).format(v) + ' Kz'; }
}
