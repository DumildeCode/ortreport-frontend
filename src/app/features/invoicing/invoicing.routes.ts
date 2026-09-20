
import { Routes } from '@angular/router';
export const INVOICING_ROUTES: Routes=[
  {path:'',redirectTo:'documentos',pathMatch:'full'},
  {path:'documentos',loadComponent:()=>import('./pages/documentos.page').then(m=>m.DocumentosPage)},
  {path:'clientes',loadComponent:()=>import('./pages/clientes.page').then(m=>m.ClientesPage)},
  {path:'produtos',loadComponent:()=>import('./pages/produtos.page').then(m=>m.ProdutosPage)},
  {path:'dashboard',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboard',description:'Dashboard de facturação'}},
  {path:'pagamentos',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Pagamentos',description:'Pagamentos de documentos'}},
  {path:'series',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Séries',description:'Séries de numeração'}},
  {path:'saft',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'SAF-T',description:'Submissão SAF-T à AGT'}},
  {path:'auditoria',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Auditoria',description:'Auditoria de documentos'}},
];
