/**
 * Modelos Dashboard — separados por camada:
 *  - DashboardApiResponse : payload bruto do backend (BigDecimal pode vir como number|string)
 *  - Dashboard            : domínio tipado após mapper (numbers normalizados)
 *  - DashboardViewModel   : pronto para UI (strings formatadas)
 */

export interface FinancialDashboardApi {
  readonly totalRevenue: number | string | null;
  readonly totalExpenses: number | string | null;
  readonly netCashFlow: number | string | null;
  readonly accountsReceivable: number | string | null;
  readonly accountsPayable: number | string | null;
  readonly pendingInvoicesTotal: number | string | null;
  readonly totalInvoices: number | null;
}

export interface SalesDashboardApi {
  readonly totalSales: number | string | null;
  readonly emittedInvoices: number | null;
  readonly paidInvoices: number | null;
  readonly pendingInvoices: number | null;
  readonly cancelledInvoices: number | null;
  readonly creditNotesTotal: number | string | null;
  readonly taxTotal: number | string | null;
}

export interface CrmDashboardApi {
  readonly totalLeads: number | null;
  readonly openOpportunities: number | null;
  readonly pipelineValue: number | string | null;
  readonly wonCount: number | null;
  readonly lostCount: number | null;
  readonly conversionRate: number | string | null;
  readonly totalCommissions: number | string | null;
}

export interface AssetsDashboardApi {
  readonly totalAssets: number | null;
  readonly totalAcquisitionValue: number | string | null;
  readonly totalNetBookValue: number | string | null;
  readonly accumulatedDepreciation: number | string | null;
  readonly monthlyDepreciation: number | string | null;
  readonly inMaintenance: number | null;
  readonly disposed: number | null;
}

export interface MainDashboardApi {
  readonly financial: FinancialDashboardApi;
  readonly sales: SalesDashboardApi;
  readonly crm: CrmDashboardApi;
  readonly assets: AssetsDashboardApi;
}

// Domínio tipado (após normalização)
export interface FinancialDashboard {
  readonly totalRevenue: number;
  readonly totalExpenses: number;
  readonly netCashFlow: number;
  readonly accountsReceivable: number;
  readonly accountsPayable: number;
  readonly pendingInvoicesTotal: number;
  readonly totalInvoices: number;
}

export interface SalesDashboard {
  readonly totalSales: number;
  readonly emittedInvoices: number;
  readonly paidInvoices: number;
  readonly pendingInvoices: number;
  readonly cancelledInvoices: number;
  readonly creditNotesTotal: number;
  readonly taxTotal: number;
}

export interface CrmDashboard {
  readonly totalLeads: number;
  readonly openOpportunities: number;
  readonly pipelineValue: number;
  readonly wonCount: number;
  readonly lostCount: number;
  readonly conversionRate: number;
  readonly totalCommissions: number;
}

export interface AssetsDashboard {
  readonly totalAssets: number;
  readonly totalAcquisitionValue: number;
  readonly totalNetBookValue: number;
  readonly accumulatedDepreciation: number;
  readonly monthlyDepreciation: number;
  readonly inMaintenance: number;
  readonly disposed: number;
}

export interface MainDashboard {
  readonly financial: FinancialDashboard;
  readonly sales: SalesDashboard;
  readonly crm: CrmDashboard;
  readonly assets: AssetsDashboard;
}

// ViewModel — strings já formatadas para UI
export interface KpiViewModel {
  readonly label: string;
  readonly value: string;
  readonly delta?: string;
  readonly deltaUp?: boolean;
  readonly icon: string;
  readonly variant: '' | 'g' | 'a' | 'v' | 'r';
}

export interface ChartPoint {
  readonly label: string;
  readonly value: number;
}

export interface FinancialChartViewModel {
  readonly revenue: readonly ChartPoint[];
  readonly expenses: readonly ChartPoint[];
}

export interface DashboardViewModel {
  readonly financialKpis: readonly KpiViewModel[];
  readonly salesKpis: readonly KpiViewModel[];
  readonly crmKpis: readonly KpiViewModel[];
  readonly assetsKpis: readonly KpiViewModel[];
  readonly lastUpdated: string;
}

export type DashboardFilter = Record<string, never>; // sem from/to — backend main não aceita, ver DashboardService.main(companyId)

export function isMainDashboardApi(value: unknown): value is MainDashboardApi {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['financial'] === 'object' && obj['financial'] !== null &&
    typeof obj['sales'] === 'object' && obj['sales'] !== null &&
    typeof obj['crm'] === 'object' && obj['crm'] !== null &&
    typeof obj['assets'] === 'object' && obj['assets'] !== null
  );
}
