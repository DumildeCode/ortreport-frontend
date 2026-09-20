
import { Routes } from '@angular/router';
export const FIXED_ASSETS_ROUTES: Routes=[
  {path:'',redirectTo:'lista',pathMatch:'full'},
  {path:'lista',loadComponent:()=>import('./pages/lista.page').then(m=>m.ListaPage)},
  {path:'dashboard',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboard',description:'Dashboard activos'}},
  {path:'categorias',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Categorias',description:'Categorias'}},
  {path:'depreciacoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Depreciações',description:'Cálculo mensal'}},
  {path:'manutencoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Manutenções',description:'Manutenções'}},
  {path:'transferencias',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Transferências',description:'Transferências'}},
  {path:'alienacoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Alienações',description:'Alienações'}},
];
