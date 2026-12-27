import {
  MainDashboardApi,
  MainDashboard,
  FinancialDashboard,
  SalesDashboard,
  CrmDashboard,
  AssetsDashboard,
} from '../models/dashboard.model';

function toNumber(value: number | string | null | undefined): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function toCount(value: number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return Math.max(0, Math.trunc(value));
}

export function mapFinancialApi(src: MainDashboardApi['financial']): FinancialDashboard {
  return {
    totalRevenue: toNumber(src.totalRevenue),
    totalExpenses: toNumber(src.totalExpenses),
    netCashFlow: toNumber(src.netCashFlow),
    accountsReceivable: toNumber(src.accountsReceivable),
    accountsPayable: toNumber(src.accountsPayable),
    pendingInvoicesTotal: toNumber(src.pendingInvoicesTotal),
    totalInvoices: toCount(src.totalInvoices),
  };
}

export function mapSalesApi(src: MainDashboardApi['sales']): SalesDashboard {
  return {
    totalSales: toNumber(src.totalSales),
    emittedInvoices: toCount(src.emittedInvoices),
    paidInvoices: toCount(src.paidInvoices),
    pendingInvoices: toCount(src.pendingInvoices),
    cancelledInvoices: toCount(src.cancelledInvoices),
    creditNotesTotal: toNumber(src.creditNotesTotal),
    taxTotal: toNumber(src.taxTotal),
  };
}

export function mapCrmApi(src: MainDashboardApi['crm']): CrmDashboard {
  return {
    totalLeads: toCount(src.totalLeads),
    openOpportunities: toCount(src.openOpportunities),
    pipelineValue: toNumber(src.pipelineValue),
    wonCount: toCount(src.wonCount),
    lostCount: toCount(src.lostCount),
    conversionRate: toNumber(src.conversionRate),
    totalCommissions: toNumber(src.totalCommissions),
  };
}

export function mapAssetsApi(src: MainDashboardApi['assets']): AssetsDashboard {
  return {
    totalAssets: toCount(src.totalAssets),
    totalAcquisitionValue: toNumber(src.totalAcquisitionValue),
    totalNetBookValue: toNumber(src.totalNetBookValue),
    accumulatedDepreciation: toNumber(src.accumulatedDepreciation),
    monthlyDepreciation: toNumber(src.monthlyDepreciation),
    inMaintenance: toCount(src.inMaintenance),
    disposed: toCount(src.disposed),
  };
}

export function mapMainDashboardApi(src: MainDashboardApi): MainDashboard {
  return {
    financial: mapFinancialApi(src.financial),
    sales: mapSalesApi(src.sales),
    crm: mapCrmApi(src.crm),
    assets: mapAssetsApi(src.assets),
  };
}
