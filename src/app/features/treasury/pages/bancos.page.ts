
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-bancos',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Contas Bancárias" moduleLabel="Tesouraria" description="Contas bancárias em AOA, USD e EUR" />
  <div class="kpis"><div class="kpi"><div class="icon"><i class="fa-solid fa-building-columns"></i></div><div class="label">Saldo AOA</div><div class="value">25.770.000 Kz</div></div><div class="kpi g"><div class="icon"><i class="fa-solid fa-dollar-sign"></i></div><div class="label">USD</div><div class="value">12.400 USD</div></div><div class="kpi v"><div class="icon"><i class="fa-solid fa-euro-sign"></i></div><div class="label">EUR</div><div class="value">3.150 EUR</div></div></div>
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-building-columns"></i> Contas</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Nova Conta</button></div>
  <div class="table-wrap"><table><thead><tr><th>Código</th><th>Banco</th><th>Conta</th><th>Moeda</th><th>Saldo</th><th>Estado</th></tr></thead><tbody>
    <tr><td><span class="code">BAI-001</span></td><td><b>Banco BAI</b></td><td><span class="hash">0040 0000 1234 5678</span></td><td><span class="badge blue">AOA</span></td><td><b>18.450.000 AOA</b></td><td><span class="badge green">Activa</span></td></tr>
    <tr><td><span class="code">BFA-002</span></td><td><b>Banco BFA</b></td><td><span class="hash">0006 0000 8765 4321</span></td><td><span class="badge blue">AOA</span></td><td><b>7.320.000 AOA</b></td><td><span class="badge green">Activa</span></td></tr>
  </tbody></table></div></div>
`})
export class BancosPage {}
