
import { Routes } from '@angular/router';
export const CRM_ROUTES: Routes=[
  {path:'',redirectTo:'oportunidades',pathMatch:'full'},
  {path:'oportunidades',loadComponent:()=>import('./pages/oportunidades.page').then(m=>m.OportunidadesPage)},
  {path:'leads',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Leads',description:'Prospecção de leads'}},
  {path:'interacoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Interacções',description:'Histórico multicanal'}},
  {path:'campanhas',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Campanhas',description:'Campanhas de marketing'}},
  {path:'prescritores',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Prescritores',description:'Referenciadores'}},
  {path:'comissoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Comissões',description:'Comissões'}},
  {path:'whatsapp',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'WhatsApp',description:'WhatsApp Business'}},
  {path:'dashboard',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboard',description:'Dashboard CRM'}},
];
