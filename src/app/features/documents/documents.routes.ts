
import { Routes } from '@angular/router';
export const DOCUMENTS_ROUTES: Routes=[
  {path:'',redirectTo:'lista',pathMatch:'full'},
  {path:'lista',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Biblioteca',description:'Documentos com hash'}},
  {path:'recentes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Recentes',description:'Documentos recentes'}},
  {path:'por-tipo',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Por Tipo',description:'Por tipo'}},
  {path:'versoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Versões',description:'Versões'}},
  {path:'partilhados',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Partilhados',description:'Partilhados'}},
];
