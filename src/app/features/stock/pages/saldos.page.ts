
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-saldos',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Saldos" moduleLabel="Stock" description="Saldos actuais por armazém e produto" />
  <div class="kpis"><div class="kpi"><div class="icon"><i class="fa-solid fa-layer-group"></i></div><div class="label">SKUs</div><div class="value">184</div></div><div class="kpi r"><div class="icon"><i class="fa-solid fa-box-open"></i></div><div class="label">Ruptura</div><div class="value">2</div></div><div class="kpi a"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Baixo</div><div class="value">7</div></div><div class="kpi v"><div class="icon"><i class="fa-solid fa-coins"></i></div><div class="label">Valorização</div><div class="value">9.320.000 Kz</div></div></div>
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-layer-group"></i> Saldos</h3></div><div class="table-wrap"><table><thead><tr><th>SKU</th><th>Produto</th><th>Armazém</th><th>Qtd</th><th>Estado</th></tr></thead><tbody>
    <tr><td><span class="code">SKU-CC-001</span></td><td><b>Cimento Nº1</b></td><td>ARM-CENTRAL</td><td><b>12</b></td><td><span class="badge red">RUPTURA</span></td></tr>
    <tr><td><span class="code">SKU-FR-002</span></td><td><b>Ferro 12mm</b></td><td>ARM-CENTRAL</td><td><b>340</b></td><td><span class="badge green">OK</span></td></tr>
    <tr><td><span class="code">SKU-TJ-004</span></td><td><b>Tijolo Bloco 15</b></td><td>ARM-CENTRAL</td><td><b>1200</b></td><td><span class="badge amber">BAIXO</span></td></tr>
  </tbody></table></div></div>
`})
export class SaldosPage {}
