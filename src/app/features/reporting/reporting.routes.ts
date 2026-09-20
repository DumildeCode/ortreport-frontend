
import { Routes } from '@angular/router';
export const REPORTING_ROUTES: Routes=[
  {path:'',redirectTo:'dashboards',pathMatch:'full'},
  {path:'dashboards',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Dashboards',description:'BI consolidado'}},
  {path:'financeiro',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Financeiro',description:'Relatórios financeiros'}},
  {path:'vendas',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Vendas',description:'Relatórios de vendas'}},
  {path:'agendados',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Agendados',description:'Relatórios agendados'}},
  {path:'exportacoes',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Exportações',description:'Histórico'}},
  {path:'tesouraria',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Tesouraria',description:'Tesouraria'}},
  {path:'crm-report',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'CRM',description:'CRM report'}},
  {path:'activos',loadComponent:()=>import('../../shared/components/placeholder/placeholder.page').then(m=>m.PlaceholderPage),data:{title:'Activos',description:'Activos'}},
];
