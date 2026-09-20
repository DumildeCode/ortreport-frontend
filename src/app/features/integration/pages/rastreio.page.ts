
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-rastreio',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Rastreabilidade" moduleLabel="Integração" description="Rastreabilidade ponta-a-ponta cross-módulo" />
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-diagram-project"></i> Oportunidade #123</h3><span class="hint">company_id = 1</span></div>
  <div class="flow">
    <div class="flow-node"><i class="fa-solid fa-user-tie"></i><span>Cliente</span><b>Sonangol</b></div><i class="fa-solid fa-arrow-right flow-arrow"></i>
    <div class="flow-node"><i class="fa-solid fa-bullseye"></i><span>Oportunidade</span><b>#123</b></div><i class="fa-solid fa-arrow-right flow-arrow"></i>
    <div class="flow-node"><i class="fa-solid fa-file-invoice"></i><span>Factura</span><b>FT2026-000284</b></div><i class="fa-solid fa-arrow-right flow-arrow"></i>
    <div class="flow-node"><i class="fa-solid fa-money-bill-transfer"></i><span>Pagamento</span><b>TRM-00421</b></div><i class="fa-solid fa-arrow-right flow-arrow"></i>
    <div class="flow-node"><i class="fa-solid fa-pen-to-square"></i><span>Lançamento</span><b>LAN-000912</b></div><i class="fa-solid fa-arrow-right flow-arrow"></i>
    <div class="flow-node"><i class="fa-solid fa-shield-halved"></i><span>SAF-T</span><b>2026-08</b></div>
  </div></div>
`})
export class RastreioPage {}
