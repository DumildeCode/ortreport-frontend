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

export type PermissionMode = 'ANY' | 'ALL';

export interface SidebarItem {
  readonly id: string;
  readonly label: string;
  readonly route: string;
  readonly icon: string;
  readonly requiredPermission?: Permission;
  readonly requiredPermissions?: readonly Permission[];
  readonly permissionMode?: PermissionMode;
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
  readonly requiredPermissions?: readonly Permission[];
  readonly permissionMode?: PermissionMode;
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
      { id: 'alertas', label: 'Alertas', route: '/dashboard/alertas', icon: 'fa-bell' },
    ],
  },
  {
    id: 'accounting',
    label: 'Contabilidade',
    icon: 'fa-book',
    route: '/accounting',
    defaultRoute: '/accounting/overview',
    requiredPermission: 'ACCOUNTING_READ',
    sidebar: [
      { id: 'overview', label: 'Visão Geral', route: '/accounting/overview', icon: 'fa-chart-pie', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'movimentos', label: 'Movimentos', route: '/accounting/movimentos', icon: 'fa-right-left', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'plano', label: 'Plano de Contas', route: '/accounting/plano', icon: 'fa-sitemap', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'contas', label: 'Contas', route: '/accounting/contas', icon: 'fa-list', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'exercicios', label: 'Exercícios', route: '/accounting/exercicios', icon: 'fa-calendar', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'diarios', label: 'Diários', route: '/accounting/diarios', icon: 'fa-book-open', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'tipos-documento', label: 'Tipos de Documento', route: '/accounting/tipos-documento', icon: 'fa-file-lines', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'tipos-lancamento', label: 'Tipos de Lançamento', route: '/accounting/tipos-lancamento', icon: 'fa-tags', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'moedas', label: 'Moedas', route: '/accounting/moedas', icon: 'fa-coins', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'balancetes', label: 'Balancetes', route: '/accounting/balancetes', icon: 'fa-scale-balanced', requiredPermission: 'ACCOUNTING_READ' },
      { id: 'analise', label: 'Análise / Equilíbrio', route: '/accounting/analise', icon: 'fa-chart-line', requiredPermission: 'ACCOUNTING_READ' },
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
      { id: 'dashboard', label: 'Dashboard', route: '/invoicing/dashboard', icon: 'fa-gauge-high', requiredPermission: 'INVOICING_READ' },
      { id: 'clientes', label: 'Clientes', route: '/invoicing/clientes', icon: 'fa-user-tie', requiredPermission: 'INVOICING_READ' },
      { id: 'produtos', label: 'Produtos', route: '/invoicing/produtos', icon: 'fa-box', requiredPermission: 'INVOICING_READ' },
      { id: 'documentos', label: 'Documentos', route: '/invoicing/documentos', icon: 'fa-file-lines', requiredPermission: 'INVOICING_READ' },
      { id: 'pagamentos', label: 'Pagamentos', route: '/invoicing/pagamentos', icon: 'fa-money-bill-transfer', requiredPermission: 'INVOICING_READ' },
      { id: 'series', label: 'Séries', route: '/invoicing/series', icon: 'fa-list-ol', requiredPermission: 'INVOICING_READ' },
      { id: 'saft', label: 'SAF-T', route: '/invoicing/saft', icon: 'fa-shield-halved', requiredPermission: 'INVOICING_READ' },
      { id: 'auditoria', label: 'Auditoria', route: '/invoicing/auditoria', icon: 'fa-clipboard-list', requiredPermission: 'INVOICING_READ' },
    ],
  },
  {
    id: 'stock',
    label: 'Stock',
    icon: 'fa-boxes-stacked',
    route: '/stock',
    // Stock não possui permissão dedicada no backend actual — acessível a autenticados.
    // Quando backend introduzir STOCK_* migrar para requiredPermission: 'STOCK_READ' com fallback.
    defaultRoute: '/stock/saldos',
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
      { id: 'dashboard', label: 'Dashboard', route: '/treasury/dashboard', icon: 'fa-gauge-high', requiredPermission: 'TREASURY_READ' },
      { id: 'bancos', label: 'Contas Bancárias', route: '/treasury/bancos', icon: 'fa-building-columns', requiredPermission: 'TREASURY_READ' },
      { id: 'movimentos', label: 'Movimentos', route: '/treasury/movimentos', icon: 'fa-arrow-right-arrow-left', requiredPermission: 'TREASURY_READ' },
      { id: 'conciliacao', label: 'Conciliação', route: '/treasury/conciliacao', icon: 'fa-check-double', badge: 1, requiredPermission: 'TREASURY_READ' },
      { id: 'encargos', label: 'Encargos', route: '/treasury/encargos', icon: 'fa-file-invoice-dollar', badge: 3, requiredPermission: 'TREASURY_READ' },
      { id: 'cambios', label: 'Taxas de Câmbio', route: '/treasury/cambios', icon: 'fa-money-bill-transfer', requiredPermission: 'TREASURY_READ' },
      { id: 'cashflow', label: 'Cash Flow', route: '/treasury/cashflow', icon: 'fa-chart-area', requiredPermission: 'TREASURY_READ' },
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
      { id: 'dashboard', label: 'Dashboard', route: '/fixed-assets/dashboard', icon: 'fa-gauge-high', requiredPermission: 'FIXED_ASSETS_READ' },
      { id: 'categorias', label: 'Categorias', route: '/fixed-assets/categorias', icon: 'fa-tags', requiredPermission: 'FIXED_ASSETS_READ' },
      { id: 'lista', label: 'Activos', route: '/fixed-assets/lista', icon: 'fa-list', requiredPermission: 'FIXED_ASSETS_READ' },
      { id: 'depreciacoes', label: 'Depreciações', route: '/fixed-assets/depreciacoes', icon: 'fa-chart-line', requiredPermission: 'FIXED_ASSETS_READ' },
      { id: 'transferencias', label: 'Transferências', route: '/fixed-assets/transferencias', icon: 'fa-shuffle', requiredPermission: 'FIXED_ASSETS_READ' },
      { id: 'manutencoes', label: 'Manutenções', route: '/fixed-assets/manutencoes', icon: 'fa-wrench', badge: 1, requiredPermission: 'FIXED_ASSETS_READ' },
      { id: 'alienacoes', label: 'Alienações', route: '/fixed-assets/alienacoes', icon: 'fa-right-from-bracket', requiredPermission: 'FIXED_ASSETS_READ' },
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
      { id: 'dashboard', label: 'Dashboard', route: '/tax/dashboard', icon: 'fa-gauge-high', requiredPermission: 'TAX_READ' },
      { id: 'config', label: 'Configuração', route: '/tax/config', icon: 'fa-gear', requiredPermission: 'TAX_READ' },
      { id: 'taxas', label: 'Códigos & Taxas', route: '/tax/taxas', icon: 'fa-percent', requiredPermission: 'TAX_READ' },
      { id: 'periodos', label: 'Períodos', route: '/tax/periodos', icon: 'fa-calendar-days', requiredPermission: 'TAX_READ' },
      { id: 'obrigacoes', label: 'Obrigações', route: '/tax/obrigacoes', icon: 'fa-file-shield', badge: 1, requiredPermission: 'TAX_READ' },
      { id: 'compliance', label: 'Compliance', route: '/tax/compliance', icon: 'fa-clipboard-check', requiredPermission: 'TAX_READ' },
      { id: 'saft', label: 'SAF-T', route: '/tax/saft', icon: 'fa-shield-halved', requiredPermission: 'TAX_READ' },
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
      { id: 'dashboard', label: 'Dashboard', route: '/crm/dashboard', icon: 'fa-gauge-high', requiredPermission: 'CRM_READ' },
      { id: 'leads', label: 'Leads', route: '/crm/leads', icon: 'fa-user-plus', requiredPermission: 'CRM_READ' },
      { id: 'oportunidades', label: 'Oportunidades', route: '/crm/oportunidades', icon: 'fa-bullseye', badge: 3, requiredPermission: 'CRM_READ' },
      { id: 'interacoes', label: 'Interacções', route: '/crm/interacoes', icon: 'fa-comments', requiredPermission: 'CRM_READ' },
      { id: 'campanhas', label: 'Campanhas', route: '/crm/campanhas', icon: 'fa-bullhorn', requiredPermission: 'CRM_READ' },
      { id: 'prescritores', label: 'Prescritores', route: '/crm/prescritores', icon: 'fa-user-check', requiredPermission: 'CRM_READ' },
      { id: 'comissoes', label: 'Comissões', route: '/crm/comissoes', icon: 'fa-sack-dollar', badge: 2, requiredPermission: 'CRM_READ' },
      { id: 'whatsapp', label: 'WhatsApp', route: '/crm/whatsapp', icon: 'fa-whatsapp', requiredPermission: 'CRM_READ' },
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
      { id: 'dashboards', label: 'Dashboards', route: '/reporting/dashboards', icon: 'fa-chart-pie', requiredPermission: 'REPORTING_READ' },
      { id: 'accounting', label: 'Contabilidade', route: '/reporting/accounting', icon: 'fa-book', requiredPermission: 'REPORTING_READ', children: [
        { id: 'acc-overview', label: 'Visão Geral', route: '/reporting/accounting', icon: 'fa-chart-pie', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-geral', label: 'Relatório Geral', route: '/reporting/accounting/general', icon: 'fa-file-lines', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-balancete', label: 'Balancete', route: '/reporting/accounting/trial-balance', icon: 'fa-table', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-balanco', label: 'Balanço', route: '/reporting/accounting/balance-sheet', icon: 'fa-scale-balanced', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-dre', label: 'DRE', route: '/reporting/accounting/income-statement', icon: 'fa-chart-line', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-dfc', label: 'Fluxos de Caixa', route: '/reporting/accounting/cash-flow', icon: 'fa-money-bill-transfer', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-notas', label: 'Notas às Contas', route: '/reporting/accounting/notes', icon: 'fa-note-sticky', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-diario', label: 'Livro Diário', route: '/reporting/accounting/journal', icon: 'fa-book', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-razao', label: 'Livro Razão', route: '/reporting/accounting/ledger', icon: 'fa-book-open', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-movimentos', label: 'Movimentos por Conta', route: '/reporting/accounting/account-movements', icon: 'fa-list', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-comparativo', label: 'Comparativos', route: '/reporting/accounting/comparative', icon: 'fa-code-compare', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-indicadores', label: 'Indicadores', route: '/reporting/accounting/indicators', icon: 'fa-chart-column', requiredPermission: 'REPORTING_READ' },
        { id: 'acc-agendados', label: 'Agendados', route: '/reporting/accounting/scheduled', icon: 'fa-clock', requiredPermission: 'REPORTING_READ' },
      ]},
      { id: 'financeiro', label: 'Financeiro', route: '/reporting/financeiro', icon: 'fa-coins', requiredPermission: 'REPORTING_READ' },
      { id: 'vendas', label: 'Vendas', route: '/reporting/vendas', icon: 'fa-cart-shopping', requiredPermission: 'REPORTING_READ' },
      { id: 'tesouraria', label: 'Tesouraria', route: '/reporting/tesouraria', icon: 'fa-vault', requiredPermission: 'REPORTING_READ' },
      { id: 'crm-report', label: 'CRM', route: '/reporting/crm-report', icon: 'fa-handshake', requiredPermission: 'REPORTING_READ' },
      { id: 'activos', label: 'Activos', route: '/reporting/activos', icon: 'fa-industry', requiredPermission: 'REPORTING_READ' },
      { id: 'agendados', label: 'Agendados', route: '/reporting/agendados', icon: 'fa-clock', requiredPermission: 'REPORTING_READ' },
      { id: 'exportacoes', label: 'Exportações', route: '/reporting/exportacoes', icon: 'fa-download', requiredPermissions: ['REPORTING_READ', 'REPORTING_EXPORT'], permissionMode: 'ANY' },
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
      { id: 'lista', label: 'Todos', route: '/documents/lista', icon: 'fa-folder', requiredPermission: 'DOCUMENT_READ' },
      { id: 'recentes', label: 'Recentes', route: '/documents/recentes', icon: 'fa-clock', requiredPermission: 'DOCUMENT_READ' },
      { id: 'por-tipo', label: 'Por Tipo', route: '/documents/por-tipo', icon: 'fa-tags', requiredPermission: 'DOCUMENT_READ' },
      { id: 'versoes', label: 'Versões', route: '/documents/versoes', icon: 'fa-code-branch', requiredPermission: 'DOCUMENT_READ' },
      { id: 'partilhados', label: 'Partilhados', route: '/documents/partilhados', icon: 'fa-share-nodes', requiredPermission: 'DOCUMENT_READ' },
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
      { id: 'rastreio', label: 'Rastreabilidade', route: '/integration/rastreio', icon: 'fa-diagram-project', requiredPermission: 'INTEGRATION_READ' },
      { id: 'links', label: 'Links', route: '/integration/links', icon: 'fa-link', requiredPermission: 'INTEGRATION_READ' },
      { id: 'eventos', label: 'Eventos', route: '/integration/eventos', icon: 'fa-bolt', badge: 1, requiredPermission: 'INTEGRATION_READ' },
      { id: 'timeline', label: 'Timeline', route: '/integration/timeline', icon: 'fa-timeline', requiredPermission: 'INTEGRATION_READ' },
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
      { id: 'workspace', label: 'Workspace', route: '/ai/workspace', icon: 'fa-comments', requiredPermission: 'AI_USE' },
      { id: 'conhecimento', label: 'Conhecimento', route: '/ai/conhecimento', icon: 'fa-book-open', requiredPermissions: ['AI_USE', 'AI_KNOWLEDGE_READ'], permissionMode: 'ANY' },
      { id: 'tools', label: 'Ferramentas', route: '/ai/tools', icon: 'fa-screwdriver-wrench', requiredPermission: 'AI_USE' },
      { id: 'providers', label: 'Providers', route: '/ai/providers', icon: 'fa-server', requiredPermission: 'AI_USE' },
      { id: 'usage', label: 'Uso & Métricas', route: '/ai/usage', icon: 'fa-chart-simple', requiredPermission: 'AI_USE' },
      { id: 'health', label: 'Saúde', route: '/ai/health', icon: 'fa-heart-pulse', requiredPermission: 'AI_USE' },
    ],
  },
  {
    id: 'administration',
    label: 'Administração',
    icon: 'fa-gear',
    route: '/administration',
    defaultRoute: '/administration/empresas',
    requiredPermissions: ['USER_MANAGE', 'ROLE_MANAGE'],
    permissionMode: 'ANY',
    sidebar: [
      { id: 'dashboard', label: 'Dashboard', route: '/administration/dashboard', icon: 'fa-gauge-high', requiredPermissions: ['USER_MANAGE', 'ROLE_MANAGE'], permissionMode: 'ANY' },
      { id: 'empresas', label: 'Empresas', route: '/administration/empresas', icon: 'fa-building', requiredPermission: 'USER_MANAGE' },
      { id: 'utilizadores', label: 'Utilizadores', route: '/administration/utilizadores', icon: 'fa-users', requiredPermission: 'USER_MANAGE' },
      { id: 'roles', label: 'Roles', route: '/administration/roles', icon: 'fa-user-shield', requiredPermission: 'ROLE_MANAGE' },
      { id: 'permissoes', label: 'Permissões', route: '/administration/permissoes', icon: 'fa-key', requiredPermission: 'ROLE_MANAGE' },
      { id: 'sessoes', label: 'Sessões', route: '/administration/sessoes', icon: 'fa-desktop', requiredPermission: 'USER_MANAGE' },
      { id: 'auditoria', label: 'Auditoria', route: '/administration/auditoria', icon: 'fa-clipboard-list', requiredPermissions: ['USER_MANAGE', 'ROLE_MANAGE'], permissionMode: 'ANY' },
      { id: 'definicoes', label: 'Definições', route: '/administration/definicoes', icon: 'fa-sliders', requiredPermission: 'USER_MANAGE' },
    ],
  },
];

export function findModuleByRoute(path: string): ModuleNavigation | undefined {
  return MODULE_NAVIGATION.find((m) => path.startsWith(m.route));
}

export function findModuleById(id: ModuleId): ModuleNavigation | undefined {
  return MODULE_NAVIGATION.find((m) => m.id === id);
}

export function isModuleVisible(module: ModuleNavigation, hasPermission: (perm: Permission) => boolean, hasAny: (perms: readonly Permission[]) => boolean, hasAll: (perms: readonly Permission[]) => boolean): boolean {
  if (module.requiredPermission) return hasPermission(module.requiredPermission);
  if (module.requiredPermissions && module.requiredPermissions.length > 0) {
    return module.permissionMode === 'ALL' ? hasAll(module.requiredPermissions) : hasAny(module.requiredPermissions);
  }
  return true;
}

export function isSidebarItemVisible(item: SidebarItem, hasPermission: (perm: Permission) => boolean, hasAny: (perms: readonly Permission[]) => boolean, hasAll: (perms: readonly Permission[]) => boolean): boolean {
  if (item.requiredPermission) return hasPermission(item.requiredPermission);
  if (item.requiredPermissions && item.requiredPermissions.length > 0) {
    return item.permissionMode === 'ALL' ? hasAll(item.requiredPermissions) : hasAny(item.requiredPermissions);
  }
  return true;
}
