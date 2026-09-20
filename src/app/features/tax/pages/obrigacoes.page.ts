
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-obr',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Obrigações" moduleLabel="Fiscalidade" description="Obrigações fiscais e prazos AGT" />
  <div class="kpis"><div class="kpi r"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Vencidas</div><div class="value">1</div></div><div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Pagas</div><div class="value">2</div></div><div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Pendentes</div><div class="value">1</div></div></div>
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-file-shield"></i> Obrigações</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Nova</button></div>
  <div class="table-wrap"><table><thead><tr><th>Código</th><th>Período</th><th>Montante</th><th>Estado</th><th>Vencimento</th></tr></thead><tbody>
    <tr><td><span class="code">OBR-2026-08-IVA</span></td><td>PER-2026-08</td><td><b>1.180.000 Kz</b></td><td><span class="badge red">VENCIDO</span></td><td>10-09-2026</td></tr>
    <tr><td><span class="code">OBR-2026-08-II</span></td><td>PER-2026-08</td><td><b>340.000 Kz</b></td><td><span class="badge green">PAGO</span></td><td>10-09-2026</td></tr>
  </tbody></table></div></div>
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-clipboard-check"></i> Compliance</h3><button class="btn primary" type="button"><i class="fa-solid fa-play"></i> Validar</button></div>
  <div style="padding:18px; background:var(--red-soft); border-radius:12px; display:flex; gap:14px; align-items:center; border:1px solid #FECACA"><div style="width:48px;height:48px;border-radius:12px;background:var(--surface);color:var(--red);display:grid;place-items:center;font-size:20px"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4 style="font-weight:800;color:var(--red-ink)">NON_COMPLIANT</h4><p style="font-size:12.5px;color:var(--red-ink);margin-top:3px">1 obrigação VENCIDA — IVA Agosto/2026.</p></div></div></div>
`})
export class ObrigacoesPage {}
