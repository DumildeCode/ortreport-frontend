
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-op',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Oportunidades" moduleLabel="CRM" description="Pipeline Kanban de oportunidades" />
  <div class="card" style="padding:16px"><div class="card-head" style="padding:0 4px 14px"><h3><i class="fa-solid fa-bullseye"></i> Pipeline</h3><span class="hint">Total: <b style="color:var(--blue)">159.200.000 Kz</b></span></div>
  <div style="overflow-x:auto"><div class="kanban">
    <div class="kb-col"><h4>PROSPECÇÃO <span>2</span></h4><div class="kb-card"><h5>Fornecimento Hotel Presidente</h5><div class="val">8.500.000 Kz</div><div class="meta"><span>15%</span><span class="badge blue">Activa</span></div></div><div class="kb-card"><h5>Material AgroBenguela</h5><div class="val">12.400.000 Kz</div><div class="meta"><span>20%</span><span class="badge blue">Activa</span></div></div></div>
    <div class="kb-col"><h4>QUALIFICAÇÃO <span>1</span></h4><div class="kb-card"><h5>Expansão Zahara Retail</h5><div class="val">22.000.000 Kz</div><div class="meta"><span>35%</span><span class="badge blue">Activa</span></div></div></div>
    <div class="kb-col"><h4>PROPOSTA <span>2</span></h4><div class="kb-card"><h5>Obra Kwanza — Fase 1</h5><div class="val">45.000.000 Kz</div><div class="meta"><span>55%</span><span class="badge blue">Activa</span></div></div><div class="kb-card"><h5>Fornecimento Contínuo FC</h5><div class="val">3.200.000 Kz</div><div class="meta"><span>50%</span><span class="badge blue">Activa</span></div></div></div>
    <div class="kb-col"><h4>NEGOCIAÇÃO <span>1</span></h4><div class="kb-card"><h5>Contrato Anual AgroBenguela</h5><div class="val">68.000.000 Kz</div><div class="meta"><span>75%</span><span class="badge amber">75%</span></div></div></div>
    <div class="kb-col"><h4>WON / LOST <span>2</span></h4><div class="kb-card"><h5>Expansão Benguela</h5><div class="val">18.500.000 Kz</div><div class="meta"><span>100%</span><span class="badge green">WON</span></div></div><div class="kb-card"><h5>Projeto Lubango</h5><div class="val">9.200.000 Kz</div><div class="meta"><span>0%</span><span class="badge red">LOST</span></div></div></div>
  </div></div></div>
`})
export class OportunidadesPage {}
