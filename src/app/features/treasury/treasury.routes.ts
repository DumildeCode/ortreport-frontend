
import { Routes } from '@angular/router';
export const TREASURY_ROUTES: Routes=[
  {path:'',redirectTo:'bancos',pathMatch:'full'},
  {path:'bancos',loadComponent:()=>import('./pages/bancos.page').then(m=>m.BancosPage)},
  {path:'movimentos',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Movimentos',description:'Movimentos de tesouraria'}},
  {path:'conciliacao',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Conciliação',description:'Conciliação bancária'}},
  {path:'encargos',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Encargos',description:'Encargos a pagar'}},
  {path:'cambios',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Taxas de Câmbio',description:'Taxas de câmbio'}},
  {path:'cashflow',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Cash Flow',description:'Previsão 30 dias'}},
  {path:'dashboard',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboard',description:'Dashboard tesouraria'}},
];
