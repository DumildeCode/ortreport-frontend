
import { Component, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { InvoiceDocument } from '../models/invoice.model';
@Component({selector:'app-doc-page', standalone:true, imports:[PageHeaderComponent], template: `
    <app-page-header title="Documentos" moduleLabel="Facturação" description="Documentos fiscais com hash e QR AGT" />
    <div class="kpis">
      <div class="kpi"><div class="icon"><i class="fa-solid fa-file-invoice"></i></div><div class="label">Emitidos</div><div class="value">284</div></div>
      <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Liquidado</div><div class="value">32.480.000 Kz</div></div>
      <div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Pendente</div><div class="value">12.460.000 Kz</div></div>
      <div class="kpi r"><div class="icon"><i class="fa-solid fa-ban"></i></div><div class="label">Anulados</div><div class="value">11</div></div>
    </div>
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-file-lines"></i> Documentos Fiscais</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Nova Factura</button></div>
      <div class="filter-bar"><div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Pesquisar por nº, cliente ou hash..." [value]="q()" (input)="onQuery($event)" /></div></div>
      <div class="table-wrap"><table><thead><tr><th>Nº</th><th>Tipo</th><th>Cliente</th><th>Data</th><th>Total</th><th>Hash</th><th>Estado</th></tr></thead><tbody>
        @for (d of filtered(); track d.id) {<tr><td><b>{{d.id}}</b></td><td><span class="badge blue">{{d.type}}</span></td><td>{{d.client}}</td><td>{{d.date}}</td><td><b>{{fmt(d.total)}}</b></td><td><span class="hash">{{d.hash}}</span></td><td><span [class]="d.status==='PAGO'?'badge green':d.status==='EMITIDO'?'badge blue':'badge red'">{{d.status}}</span></td></tr>}
      </tbody></table></div>
    </div>
  `})
export class DocumentosPage {
  q=signal('');
  readonly docs: readonly InvoiceDocument[]=[
    {id:'FT2026-000284',type:'FT',client:'Sonangol EP',date:'18-09-2026',subtotal:9120000,iva:1276800,total:10396800,hash:'8f3a2b19',status:'PAGO'},
    {id:'FT2026-000283',type:'FT',client:'Unitel SA',date:'17-09-2026',subtotal:4750000,iva:665000,total:5415000,hash:'a91c7d02',status:'EMITIDO'},
    {id:'FT2026-000282',type:'FS',client:'Consumidor Final',date:'17-09-2026',subtotal:85000,iva:11900,total:96900,hash:'c4e0b8f1',status:'PAGO'},
    {id:'NC2026-000014',type:'NC',client:'Angola Cables',date:'16-09-2026',subtotal:-1200000,iva:-168000,total:-1368000,hash:'7b2d1a90',status:'EMITIDO'},
  ];
  filtered(): readonly InvoiceDocument[]{const v=this.q().toLowerCase(); if(!v) return this.docs; return this.docs.filter(d=>d.id.toLowerCase().includes(v)||d.client.toLowerCase().includes(v));}
  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.q.set(target.value);
  }
  fmt(v:number){return new Intl.NumberFormat('pt-PT',{minimumFractionDigits:2}).format(v)+' Kz';}
}
