
import { Component, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-ai-workspace',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Workspace" moduleLabel="IA Copilot" description="Copilot IA com RAG e ferramentas read-only" />
  <div class="card" style="padding:0">
    <div style="padding:16px 20px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px">
      <div style="display:flex; align-items:center; gap:11px"><div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--violet),var(--blue));display:grid;place-items:center;color:#fff"><i class="fa-solid fa-robot"></i></div><div><h3 style="font-size:14px;font-weight:700">Copilot ORTReport</h3><div class="mini"><i class="fa-solid fa-circle" style="font-size:6px;color:var(--green);animation:pulse 2s infinite"></i> DeepSeek V3 · RAG · 100+ Tools</div></div></div>
      <span class="badge green">DATABASE = SOURCE OF TRUTH</span>
    </div>
    <div class="chat-body">
      @for(m of messages(); track m.id){
        <div class="msg" [class.user]="m.role==='user'" [class.ai]="m.role==='ai'">
          <div class="av" [style.background]="m.role==='user'?'var(--blue)':'linear-gradient(135deg,var(--violet),var(--blue))'"><i [class]="m.role==='user'?'fa-solid fa-user':'fa-solid fa-robot'"></i></div>
          <div class="bubble" [innerHTML]="m.text"></div>
        </div>
      }
    </div>
    <div class="chat-input"><input placeholder="Pergunta ao ERP..." [value]="input()" (input)="onInput($event)" (keydown.enter)="send()" /><button (click)="send()" type="button"><i class="fa-solid fa-paper-plane"></i></button></div>
  </div>
`})
export class WorkspacePage {
  input=signal('');
  messages=signal<Array<{id:number,role:'user'|'ai',text:string}>>([
    {id:1,role:'ai',text:'Olá! Pergunta por exemplo: <b>Quanto vendemos este mês?</b> ou <b>Quais obrigações vencidas?</b>'}
  ]);
  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.input.set(target.value);
  }
  send(){
    const q=this.input().trim(); if(!q) return;
    const id=Date.now();
    this.messages.update(ms=>[...ms,{id,role:'user',text:q}]);
    this.input.set('');
    setTimeout(()=>{
      let ans='Não encontrei dados. Tenta: <b>Quanto vendemos este mês?</b>';
      let cite='Nenhuma tool invocada';
      const low=q.toLowerCase();
      if(low.includes('vendemos')||low.includes('vendas')){ans='Total vendido em <b>Setembro 2026</b>: <b>48.250.000 Kz</b> (284 docs).'; cite='tool getSalesSummary()';}
      else if(low.includes('obriga')){ans='<b>1 obrigação VENCIDA</b>: IVA Agosto 1.180.000 Kz.'; cite='tool getTaxObligations()';}
      else if(low.includes('pipeline')){ans='Pipeline <b>159.200.000 Kz</b>. Maior: Contrato Anual AgroBenguela 68M.'; cite='tool getPipelineValue()';}
      else if(low.includes('stock')){ans='<b>2 produtos em ruptura</b> — SKU-CC-001.'; cite='tool getStockAlerts()';}
      this.messages.update((ms) => [...ms, { id: id + 1, role: 'ai', text: ans + '<div class="cite"><i class="fa-solid fa-quote-left"></i> ' + cite + '</div>' }]);
    }, 600);
  }
}
