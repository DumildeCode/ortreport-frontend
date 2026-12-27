import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { DashboardDataProvider } from './dashboard-data-provider';
import { MainDashboardApi } from '../models/dashboard.model';

/**
 * Mock apenas para testes/preview offline explícito.
 * Nunca usado como fallback silencioso em runtime normal (§25).
 */
const MOCK_DELAY_MS = 350;

const MOCK_MAIN: MainDashboardApi = {
  financial: {
    totalRevenue: 48250000,
    totalExpenses: 29870000,
    netCashFlow: 18380000,
    accountsReceivable: 12460000,
    accountsPayable: 8760000,
    pendingInvoicesTotal: 3420000,
    totalInvoices: 312,
  },
  sales: {
    totalSales: 48250000,
    emittedInvoices: 198,
    paidInvoices: 142,
    pendingInvoices: 45,
    cancelledInvoices: 11,
    creditNotesTotal: 1240000,
    taxTotal: 6750000,
  },
  crm: {
    totalLeads: 87,
    openOpportunities: 23,
    pipelineValue: 18500000,
    wonCount: 34,
    lostCount: 12,
    conversionRate: 27.4,
    totalCommissions: 892000,
  },
  assets: {
    totalAssets: 124,
    totalAcquisitionValue: 45200000,
    totalNetBookValue: 32100000,
    accumulatedDepreciation: 13100000,
    monthlyDepreciation: 425000,
    inMaintenance: 3,
    disposed: 7,
  },
};

@Injectable({ providedIn: 'root' })
export class MockDashboardDataProvider extends DashboardDataProvider {
  override getMainDashboard(): Observable<MainDashboardApi> {
    return of(MOCK_MAIN).pipe(delay(MOCK_DELAY_MS));
  }
  override getFinancialDashboard(): Observable<MainDashboardApi['financial']> {
    return of(MOCK_MAIN.financial).pipe(delay(MOCK_DELAY_MS));
  }
  override getSalesDashboard(): Observable<MainDashboardApi['sales']> {
    return of(MOCK_MAIN.sales).pipe(delay(MOCK_DELAY_MS));
  }
  override getCrmDashboard(): Observable<MainDashboardApi['crm']> {
    return of(MOCK_MAIN.crm).pipe(delay(MOCK_DELAY_MS));
  }
  override getAssetsDashboard(): Observable<MainDashboardApi['assets']> {
    return of(MOCK_MAIN.assets).pipe(delay(MOCK_DELAY_MS));
  }
}
