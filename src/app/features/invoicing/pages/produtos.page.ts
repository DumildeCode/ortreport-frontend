
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-produtos',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Produtos" moduleLabel="Facturação" description="Catálogo de produtos e serviços" />
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-box"></i> Produtos</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Novo Produto</button></div>
  <div class="table-wrap"><table><thead><tr><th>SKU</th><th>Designação</th><th>Preço</th><th>IVA</th><th>Stock</th></tr></thead><tbody>
    <tr><td><span class="code">SKU-CC-001</span></td><td><b>Cimento Nº1 (50kg)</b></td><td>4.500 Kz</td><td><span class="badge blue">14%</span></td><td><span class="badge green">Sim</span></td></tr>
    <tr><td><span class="code">SKU-FR-002</span></td><td><b>Ferro 12mm</b></td><td>12.800 Kz</td><td><span class="badge blue">14%</span></td><td><span class="badge green">Sim</span></td></tr>
    <tr><td><span class="code">SRV-TR-001</span></td><td><b>Serviço Transporte</b></td><td>75.000 Kz</td><td><span class="badge blue">14%</span></td><td><span class="badge gray">Não</span></td></tr>
  </tbody></table></div></div>
`})
export class ProdutosPage {}
