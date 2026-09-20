
import { Routes } from '@angular/router';
export const INTEGRATION_ROUTES: Routes=[
  {path:'',redirectTo:'rastreio',pathMatch:'full'},
  {path:'rastreio',loadComponent:()=>import('./pages/rastreio.page').then(m=>m.RastreioPage)},
  {path:'eventos',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Eventos',description:'Eventos de integração'}},
  {path:'links',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Links',description:'Links'}},
  {path:'timeline',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Timeline',description:'Timeline'}},
];
