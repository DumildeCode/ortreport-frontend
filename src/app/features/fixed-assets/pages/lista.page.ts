
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-fa-lista',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Activos" moduleLabel="Activos Fixos" description="Registo de activos fixos tangíveis" />
  <div class="kpis"><div class="kpi"><div class="icon"><i class="fa-solid fa-industry"></i></div><div class="label">Total</div><div class="value">6</div></div><div class="kpi g"><div class="icon"><i class="fa-solid fa-coins"></i></div><div class="label">Aquisição</div><div class="value">68.750.000 Kz</div></div><div class="kpi a"><div class="icon"><i class="fa-solid fa-chart-line"></i></div><div class="label">Depreciação</div><div class="value">24.966.666 Kz</div></div><div class="kpi v"><div class="icon"><i class="fa-solid fa-scale-balanced"></i></div><div class="label">Líquido</div><div class="value">43.783.334 Kz</div></div></div>
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-list"></i> Activos</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Novo Activo</button></div>
  <div class="table-wrap"><table><thead><tr><th>Código</th><th>Designação</th><th>Categoria</th><th>Aquisição</th><th>Líquido</th><th>Estado</th></tr></thead><tbody>
    <tr><td><span class="code">FA-0001</span></td><td><b>Viatura Toyota Hilux</b></td><td><span class="badge violet">VIATURAS</span></td><td>18.500.000 Kz</td><td><b>6.166.667 Kz</b></td><td><span class="badge green">ACTIVO</span></td></tr>
    <tr><td><span class="code">FA-0002</span></td><td><b>Empilhadora Manitou</b></td><td><span class="badge violet">EQUIPAMENTOS</span></td><td>9.200.000 Kz</td><td><b>3.680.000 Kz</b></td><td><span class="badge green">ACTIVO</span></td></tr>
  </tbody></table></div></div>
`})
export class ListaPage {}
