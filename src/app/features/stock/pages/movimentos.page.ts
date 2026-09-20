
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-mov',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Movimentos" moduleLabel="Stock" description="Entradas, saídas e transferências" />
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-right-left"></i> Movimentos</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Registar</button></div>
  <div class="table-wrap"><table><thead><tr><th>Nº</th><th>Tipo</th><th>SKU</th><th>Armazém</th><th>Qtd</th><th>Data</th></tr></thead><tbody>
    <tr><td><b>MOV-00124</b></td><td><span class="badge green">ENTRADA</span></td><td>SKU-FR-002</td><td>ARM-CENTRAL</td><td>200</td><td>18-09-2026</td></tr>
    <tr><td><b>MOV-00123</b></td><td><span class="badge red">SAÍDA</span></td><td>SKU-CC-001</td><td>ARM-CENTRAL</td><td>50</td><td>18-09-2026</td></tr>
    <tr><td><b>MOV-00122</b></td><td><span class="badge blue">TRANSFERÊNCIA</span></td><td>SKU-AR-003</td><td>ARM-BENGUELA</td><td>30</td><td>17-09-2026</td></tr>
  </tbody></table></div></div>
`})
export class MovimentosPage {}
