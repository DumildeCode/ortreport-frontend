import { Permission } from '../models/permission.model';

export type ModuleId =
  | 'dashboard'
  | 'ai'
  | 'accounting'
  | 'invoicing'
  | 'stock'
  | 'treasury'
  | 'fixed-assets'
  | 'tax'
  | 'crm'
  | 'reporting'
  | 'documents'
  | 'integration'
  | 'administration';

export interface SidebarItem {
  readonly id: string;
  readonly label: string;
  readonly route: string;
  readonly icon: string;
  readonly requiredPermission?: Permission;
  readonly badge?: number;
  readonly children?: readonly SidebarItem[];
}

export interface ModuleNavigation {
  readonly id: ModuleId;
  readonly label: string;
  readonly icon: string;
  readonly route: string;
  readonly defaultRoute: string;
  readonly requiredPermission?: Permission;
  readonly sidebar: readonly SidebarItem[];
}

export const MODULE_NAVIGATION: readonly ModuleNavigation[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'fa-gauge-high',
    route: '/dashboard',
    defaultRoute: '/dashboard/geral',
    sidebar: [
      { id: 'geral', label: 'Visão Geral', route: '/dashboard/geral', icon: 'fa-chart-pie' },
      { id: 'financeiro', label: 'Financeiro', route: '/dashboard/financeiro', icon: 'fa-coins' },
      { id: 'vendas', label: 'Vendas', route: '/dashboard/vendas', icon: 'fa-cart-shopping' },
      { id: 'alertas', label: 'Alertas', route: '/dashboard/alertas', icon: 'fa-bell', badge: 5 },
    ],
  },
  {
    id: 'ai',
    label: 'IA Copilot',
    icon: 'fa-wand-magic-sparkles',
    route: '/ai',
    defaultRoute: '/ai/workspace',
    requiredPermission: 'AI_USE',
    sidebar: [
      { id: 'workspace', label: 'Workspace', route: '/ai/workspace', icon: 'fa-comments' },
      { id: 'conhecimento', label: 'Conhecimento', route: '/ai/conhecimento', icon: 'fa-book-open' },
      { id: 'tools', label: 'Ferramentas', route: '/ai/tools', icon: 'fa-screwdriver-wrench' },
      { id: 'providers', label: 'Providers', route: '/ai/providers', icon: 'fa-server' },
      { id: 'usage', label: 'Uso & Métricas', route: '/ai/usage', icon: 'fa-chart-simple' },
      { id: 'health', label: 'Saúde', route: '/ai/health', icon: 'fa-heart-pulse' },
    ],
  },
  {
    id: 'accounting',
    label: 'Contabilidade',
    icon: 'fa-book',
    route: '/accounting',
    defaultRoute: '/accounting/plano',
    requiredPermission: 'ACCOUNTING_READ',
    sidebar: [
      { id: 'overview', label: 'Visão Geral', route: '/accounting/overview', icon: 'fa-chart-pie' },
      { id: 'plano', label: 'Plano de Contas', route: '/accounting/plano', icon: 'fa-sitemap' },
      { id: 'contas', label: 'Contas', route: '/accounting/contas', icon: 'fa-list' },
      { id: 'exercicios', label: 'Exercícios', route: '/accounting/exercicios', icon: 'fa-calendar' },
      { id: 'diarios', label: 'Diários', route: '/accounting/diarios', icon: 'fa-book-open' },
      { id: 'tipos-documento', label: 'Tipos de Documento', route: '/accounting/tipos-documento', icon: 'fa-file-lines' },
      { id: 'tipos-lancamento', label: 'Tipos de Lançamento', route: '/accounting/tipos-lancamento', icon: 'fa-tags' },
      { id: 'lancamentos', label: 'Lançamentos', route: '/accounting/lancamentos', icon: 'fa-pen-to-square', badge: 28 },
      { id: 'balancetes', label: 'Balancetes', route: '/accounting/balancetes', icon: 'fa-scale-balanced', badge: 1 },
      { id: 'analise', label: 'Análise / Equilíbrio', route: '/accounting/analise', icon: 'fa-chart-line' },
    ],
  },
  {
    id: 'invoicing',
    label: 'Facturação',
    icon: 'fa-file-invoice',
    route: '/invoicing',
    defaultRoute: '/invoicing/documentos',
    requiredPermission: 'INVOICING_READ',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/invoicing/dashboard', icon: 'fa-gauge-high' },
      { id: 'clientes', label: 'Clientes', route: '/invoicing/clientes', icon: 'fa-user-tie' },
      { id: 'produtos', label: 'Produtos', route: '/invoicing/produtos', icon: 'fa-box' },
      { id: 'documentos', label: 'Documentos', route: '/invoicing/documentos', icon: 'fa-file-lines' },
      { id: 'pagamentos', label: 'Pagamentos', route: '/invoicing/pagamentos', icon: 'fa-money-bill-transfer' },
      { id: 'series', label: 'Séries', route: '/invoicing/series', icon: 'fa-list-ol' },
      { id: 'saft', label: 'SAF-T', route: '/invoicing/saft', icon: 'fa-shield-halved' },
      { id: 'auditoria', label: 'Auditoria', route: '/invoicing/auditoria', icon: 'fa-clipboard-list' },
    ],
  },
  {
    id: 'stock',
    label: 'Stock',
    icon: 'fa-boxes-stacked',
    route: '/stock',
    defaultRoute: '/stock/saldos',
    requiredPermission: 'STOCK_READ',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/stock/dashboard', icon: 'fa-gauge-high' },
      { id: 'armazens', label: 'Armazéns', route: '/stock/armazens', icon: 'fa-warehouse' },
      { id: 'saldos', label: 'Saldos', route: '/stock/saldos', icon: 'fa-layer-group', badge: 2 },
      { id: 'movimentos', label: 'Movimentos', route: '/stock/movimentos', icon: 'fa-right-left' },
      { id: 'lotes', label: 'Lotes', route: '/stock/lotes', icon: 'fa-cubes' },
      { id: 'transferencias', label: 'Transferências', route: '/stock/transferencias', icon: 'fa-shuffle' },
      { id: 'contagens', label: 'Contagens', route: '/stock/contagens', icon: 'fa-clipboard-check' },
      { id: 'valorizacao', label: 'Valorização', route: '/stock/valorizacao', icon: 'fa-coins' },
      { id: 'custeio', label: 'Custeio', route: '/stock/custeio', icon: 'fa-calculator' },
    ],
  },
  {
    id: 'treasury',
    label: 'Tesouraria',
    icon: 'fa-vault',
    route: '/treasury',
    defaultRoute: '/treasury/bancos',
    requiredPermission: 'TREASURY_READ',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/treasury/dashboard', icon: 'fa-gauge-high' },
      { id: 'bancos', label: 'Contas Bancárias', route: '/treasury/bancos', icon: 'fa-building-columns' },
      { id: 'movimentos', label: 'Movimentos', route: '/treasury/movimentos', icon: 'fa-arrow-right-arrow-left' },
      { id: 'conciliacao', label: 'Conciliação', route: '/treasury/conciliacao', icon: 'fa-check-double', badge: 1 },
      { id: 'encargos', label: 'Encargos', route: '/treasury/encargos', icon: 'fa-file-invoice-dollar', badge: 3 },
      { id: 'cambios', label: 'Taxas de Câmbio', route: '/treasury/cambios', icon: 'fa-money-bill-transfer' },
      { id: 'cashflow', label: 'Cash Flow', route: '/treasury/cashflow', icon: 'fa-chart-area' },
    ],
  },
  {
    id: 'fixed-assets',
    label: 'Activos Fixos',
    icon: 'fa-industry',
    route: '/fixed-assets',
    defaultRoute: '/fixed-assets/lista',
    requiredPermission: 'FIXED_ASSETS_READ',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/fixed-assets/dashboard', icon: 'fa-gauge-high' },
      { id: 'categorias', label: 'Categorias', route: '/fixed-assets/categorias', icon: 'fa-tags' },
      { id: 'lista', label: 'Activos', route: '/fixed-assets/lista', icon: 'fa-list' },
      { id: 'depreciacoes', label: 'Depreciações', route: '/fixed-assets/depreciacoes', icon: 'fa-chart-line' },
      { id: 'transferencias', label: 'Transferências', route: '/fixed-assets/transferencias', icon: 'fa-shuffle' },
      { id: 'manutencoes', label: 'Manutenções', route: '/fixed-assets/manutencoes', icon: 'fa-wrench', badge: 1 },
      { id: 'alienacoes', label: 'Alienações', route: '/fixed-assets/alienacoes', icon: 'fa-right-from-bracket' },
    ],
  },
  {
    id: 'tax',
    label: 'Fiscalidade',
    icon: 'fa-scale-balanced',
    route: '/tax',
    defaultRoute: '/tax/obrigacoes',
    requiredPermission: 'TAX_READ',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/tax/dashboard', icon: 'fa-gauge-high' },
      { id: 'config', label: 'Configuração', route: '/tax/config', icon: 'fa-gear' },
      { id: 'taxas', label: 'Códigos & Taxas', route: '/tax/taxas', icon: 'fa-percent' },
      { id: 'periodos', label: 'Períodos', route: '/tax/periodos', icon: 'fa-calendar-days' },
      { id: 'obrigacoes', label: 'Obrigações', route: '/tax/obrigacoes', icon: 'fa-file-shield', badge: 1 },
      { id: 'compliance', label: 'Compliance', route: '/tax/compliance', icon: 'fa-clipboard-check' },
      { id: 'saft', label: 'SAF-T', route: '/tax/saft', icon: 'fa-shield-halved' },
    ],
  },
  {
    id: 'crm',
    label: 'CRM',
    icon: 'fa-handshake',
    route: '/crm',
    defaultRoute: '/crm/oportunidades',
    requiredPermission: 'CRM_READ',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/crm/dashboard', icon: 'fa-gauge-high' },
      { id: 'leads', label: 'Leads', route: '/crm/leads', icon: 'fa-user-plus' },
      { id: 'oportunidades', label: 'Oportunidades', route: '/crm/oportunidades', icon: 'fa-bullseye', badge: 3 },
      { id: 'interacoes', label: 'Interacções', route: '/crm/interacoes', icon: 'fa-comments' },
      { id: 'campanhas', label: 'Campanhas', route: '/crm/campanhas', icon: 'fa-bullhorn' },
      { id: 'prescritores', label: 'Prescritores', route: '/crm/prescritores', icon: 'fa-user-check' },
      { id: 'comissoes', label: 'Comissões', route: '/crm/comissoes', icon: 'fa-sack-dollar', badge: 2 },
      { id: 'whatsapp', label: 'WhatsApp', route: '/crm/whatsapp', icon: 'fa-whatsapp' },
    ],
  },
  {
    id: 'reporting',
    label: 'Reporting',
    icon: 'fa-chart-column',
    route: '/reporting',
    defaultRoute: '/reporting/dashboards',
    requiredPermission: 'REPORTING_READ',
    sidebar: [
      { id: 'dashboards', label: 'Dashboards', route: '/reporting/dashboards', icon: 'fa-chart-pie' },
      { id: 'financeiro', label: 'Financeiro', route: '/reporting/financeiro', icon: 'fa-coins' },
      { id: 'vendas', label: 'Vendas', route: '/reporting/vendas', icon: 'fa-cart-shopping' },
      { id: 'tesouraria', label: 'Tesouraria', route: '/reporting/tesouraria', icon: 'fa-vault' },
      { id: 'crm-report', label: 'CRM', route: '/reporting/crm-report', icon: 'fa-handshake' },
      { id: 'activos', label: 'Activos', route: '/reporting/activos', icon: 'fa-industry' },
      { id: 'agendados', label: 'Agendados', route: '/reporting/agendados', icon: 'fa-clock' },
      { id: 'exportacoes', label: 'Exportações', route: '/reporting/exportacoes', icon: 'fa-download' },
    ],
  },
  {
    id: 'documents',
    label: 'Documentos',
    icon: 'fa-folder-open',
    route: '/documents',
    defaultRoute: '/documents/lista',
    requiredPermission: 'DOCUMENT_READ',
    sidebar: [
      { id: 'lista', label: 'Todos', route: '/documents/lista', icon: 'fa-folder' },
      { id: 'recentes', label: 'Recentes', route: '/documents/recentes', icon: 'fa-clock' },
      { id: 'por-tipo', label: 'Por Tipo', route: '/documents/por-tipo', icon: 'fa-tags' },
      { id: 'versoes', label: 'Versões', route: '/documents/versoes', icon: 'fa-code-branch' },
      { id: 'partilhados', label: 'Partilhados', route: '/documents/partilhados', icon: 'fa-share-nodes' },
    ],
  },
  {
    id: 'integration',
    label: 'Integração',
    icon: 'fa-link',
    route: '/integration',
    defaultRoute: '/integration/rastreio',
    requiredPermission: 'INTEGRATION_READ',
    sidebar: [
      { id: 'rastreio', label: 'Rastreabilidade', route: '/integration/rastreio', icon: 'fa-diagram-project' },
      { id: 'links', label: 'Links', route: '/integration/links', icon: 'fa-link' },
      { id: 'eventos', label: 'Eventos', route: '/integration/eventos', icon: 'fa-bolt', badge: 1 },
      { id: 'timeline', label: 'Timeline', route: '/integration/timeline', icon: 'fa-timeline' },
    ],
  },
  {
    id: 'administration',
    label: 'Administração',
    icon: 'fa-gear',
    route: '/administration',
    defaultRoute: '/administration/empresas',
    requiredPermission: 'ADMIN_READ',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/administration/dashboard', icon: 'fa-gauge-high' },
      { id: 'empresas', label: 'Empresas', route: '/administration/empresas', icon: 'fa-building' },
      { id: 'utilizadores', label: 'Utilizadores', route: '/administration/utilizadores', icon: 'fa-users' },
      { id: 'roles', label: 'Roles', route: '/administration/roles', icon: 'fa-user-shield' },
      { id: 'permissoes', label: 'Permissões', route: '/administration/permissoes', icon: 'fa-key' },
      { id: 'sessoes', label: 'Sessões', route: '/administration/sessoes', icon: 'fa-desktop' },
      { id: 'auditoria', label: 'Auditoria', route: '/administration/auditoria', icon: 'fa-clipboard-list' },
      { id: 'definicoes', label: 'Definições', route: '/administration/definicoes', icon: 'fa-sliders' },
    ],
  },
];

export function findModuleByRoute(path: string): ModuleNavigation | undefined {
  return MODULE_NAVIGATION.find((m) => path.startsWith(m.route));
}

export function findModuleById(id: ModuleId): ModuleNavigation | undefined {
  return MODULE_NAVIGATION.find((m) => m.id === id);
}
