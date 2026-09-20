
import { Routes } from '@angular/router';
export const ADMINISTRATION_ROUTES: Routes=[
  {path:'',redirectTo:'empresas',pathMatch:'full'},
  {path:'empresas',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Empresas',description:'Gestão multi-empresa'}},
  {path:'utilizadores',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Utilizadores',description:'Gestão de utilizadores'}},
  {path:'roles',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Roles',description:'Roles e permissões'}},
  {path:'permissoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Permissões',description:'Catálogo de permissões'}},
  {path:'sessoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Sessões',description:'Sessões activas'}},
  {path:'auditoria',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Auditoria',description:'Registo append-only'}},
  {path:'dashboard',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboard',description:'Dashboard administração'}},
  {path:'definicoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Definições',description:'Definições'}},
];
