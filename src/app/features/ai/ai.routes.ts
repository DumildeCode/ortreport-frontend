
import { Routes } from '@angular/router';
export const AI_ROUTES: Routes=[
  {path:'',redirectTo:'workspace',pathMatch:'full'},
  {path:'workspace',loadComponent:()=>import('./pages/workspace.page').then(m=>m.WorkspacePage)},
  {path:'conhecimento',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Conhecimento',description:'Base RAG'}},
  {path:'tools',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Ferramentas',description:'Catálogo de tools'}},
  {path:'providers',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Providers',description:'Providers IA'}},
  {path:'usage',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Uso & Métricas',description:'Métricas'}},
  {path:'health',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Saúde',description:'Saúde dos providers'}},
];
