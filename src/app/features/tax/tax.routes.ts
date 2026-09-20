
import { Routes } from '@angular/router';
export const TAX_ROUTES: Routes=[
  {path:'',redirectTo:'obrigacoes',pathMatch:'full'},
  {path:'obrigacoes',loadComponent:()=>import('./pages/obrigacoes.page').then(m=>m.ObrigacoesPage)},
  {path:'config',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Configuração',description:'Configuração fiscal'}},
  {path:'taxas',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Códigos & Taxas',description:'IVA e retenção'}},
  {path:'periodos',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Períodos',description:'Períodos fiscais'}},
  {path:'compliance',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Compliance',description:'Validação compliance'}},
  {path:'saft',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'SAF-T',description:'SAF-T'}},
  {path:'dashboard',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboard',description:'Dashboard fiscal'}},
];
