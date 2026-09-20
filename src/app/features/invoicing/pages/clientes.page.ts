
import { Component, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
@Component({selector:'app-clientes',standalone:true,imports:[PageHeaderComponent],template:`
  <app-page-header title="Clientes" moduleLabel="Facturação" description="Cadastro de clientes e condições comerciais" />
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-user-tie"></i> Clientes</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Novo Cliente</button></div>
  <div class="filter-bar"><div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Pesquisar..." [value]="q()" (input)="onQuery($event)" /></div></div>
  <div class="table-wrap"><table><thead><tr><th>Nome</th><th>NIF</th><th>Província</th><th>Email</th><th>Limite</th></tr></thead><tbody>
    @for(c of filtered(); track c.nif){<tr><td><b>{{c.name}}</b></td><td><span class="code">{{c.nif}}</span></td><td>{{c.province}}</td><td>{{c.email}}</td><td>{{c.credit}}</td></tr>}
  </tbody></table></div></div>
`})
export class ClientesPage {
  q=signal('');
  readonly cs=[{name:'Sonangol EP',nif:'5410000001',province:'Luanda',email:'financeiro@sonangol.ao',credit:'25.000.000 Kz'},{name:'Unitel SA',nif:'5410000002',province:'Luanda',email:'ap@unitel.ao',credit:'15.000.000 Kz'},{name:'Banco BAI',nif:'5410000003',province:'Luanda',email:'fornecedores@bai.ao',credit:'40.000.000 Kz'}];
  onQuery(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.q.set(target.value);
  }
  filtered(){const v=this.q().toLowerCase(); if(!v) return this.cs; return this.cs.filter(c=>c.name.toLowerCase().includes(v)||c.nif.includes(v));}
}
