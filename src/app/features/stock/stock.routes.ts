
import { Routes } from '@angular/router';
export const STOCK_ROUTES: Routes=[
  {path:'',redirectTo:'saldos',pathMatch:'full'},
  {path:'saldos',loadComponent:()=>import('./pages/saldos.page').then(m=>m.SaldosPage)},
  {path:'movimentos',loadComponent:()=>import('./pages/movimentos.page').then(m=>m.MovimentosPage)},
  {path:'armazens',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Armazéns',description:'Gestão de armazéns'}},
  {path:'transferencias',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Transferências',description:'Transferências entre armazéns'}},
  {path:'contagens',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Contagens',description:'Contagens físicas'}},
  {path:'valorizacao',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Valorização',description:'Valorização de stock'}},
  {path:'dashboard',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboard',description:'Dashboard de stock'}},
  {path:'lotes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Lotes',description:'Gestão de lotes'}},
  {path:'custeio',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Custeio',description:'Métodos de custeio'}},
];
