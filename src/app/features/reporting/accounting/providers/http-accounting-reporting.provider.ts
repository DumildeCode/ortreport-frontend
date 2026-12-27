import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { throwError } from 'rxjs';
import { ApiConfigService } from '../../../../core/services/api-config.service';
import type { ReportPeriod } from '../models/reporting-accounting.model';
import type { AccountingReportingDataProvider } from './accounting-reporting-data-provider';

@Injectable({ providedIn: 'root' })
export class HttpAccountingReportingProvider implements AccountingReportingDataProvider {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  private paramsFromPeriod(p: ReportPeriod): HttpParams {
    return new HttpParams().set('startDate', p.startDate).set('endDate', p.endDate).set('exercise', String(p.exercise)).set('currency', p.currency);
  }

  getTrialBalance(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').TrialBalanceReport> {
    return this.http.get<import('../models/reporting-accounting.model').TrialBalanceReport>(`${this.config.baseUrl}/reports/accounting/trialBalance`, { params: this.paramsFromPeriod(period) });
  }
  getBalanceSheet(period: ReportPeriod, comparative?: ReportPeriod | null): Observable<import('../models/reporting-accounting.model').BalanceSheetReport> {
    let params = this.paramsFromPeriod(period);
    if (comparative) params = params.set('comparativeStart', comparative.startDate).set('comparativeEnd', comparative.endDate);
    return this.http.get<import('../models/reporting-accounting.model').BalanceSheetReport>(`${this.config.baseUrl}/reports/accounting/balanceSheet`, { params });
  }
  getIncomeStatement(period: ReportPeriod, comparative?: ReportPeriod | null): Observable<import('../models/reporting-accounting.model').IncomeStatementReport> {
    let params = this.paramsFromPeriod(period);
    if (comparative) params = params.set('comparativeStart', comparative.startDate);
    return this.http.get<import('../models/reporting-accounting.model').IncomeStatementReport>(`${this.config.baseUrl}/reports/accounting/incomeStatement`, { params });
  }
  getCashFlow(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').CashFlowReport> {
    // Se backend não tiver DFC completa, retorna GAP controlado
    return this.http.get<import('../models/reporting-accounting.model').CashFlowReport>(`${this.config.baseUrl}/reports/accounting/cashFlow`, { params: this.paramsFromPeriod(period) });
  }
  getNotes(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').NotesReport> {
    const err = () => throwError(() => new Error('Notas às Contas indisponíveis de momento. Tente novamente.'));
    return err();
  }
  getJournal(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').JournalReport> {
    return this.http.get<import('../models/reporting-accounting.model').JournalReport>(`${this.config.baseUrl}/reports/accounting/journal`, { params: this.paramsFromPeriod(period) });
  }
  getLedger(accountCode: string, period: ReportPeriod): Observable<import('../models/reporting-accounting.model').LedgerReport> {
    return this.http.get<import('../models/reporting-accounting.model').LedgerReport>(`${this.config.baseUrl}/reports/accounting/ledger/${accountCode}`, { params: this.paramsFromPeriod(period) });
  }
  getAccountMovements(accountCode: string, period: ReportPeriod): Observable<import('../models/reporting-accounting.model').AccountMovementReport> {
    return this.http.get<import('../models/reporting-accounting.model').AccountMovementReport>(`${this.config.baseUrl}/reports/accounting/accountMovements/${accountCode}`, { params: this.paramsFromPeriod(period) });
  }
  getComparative(current: ReportPeriod, comparative: ReportPeriod): Observable<import('../models/reporting-accounting.model').ComparativeReport> {
    let params = this.paramsFromPeriod(current);
    params = params.set('comparativeStart', comparative.startDate).set('comparativeEnd', comparative.endDate);
    return this.http.get<import('../models/reporting-accounting.model').ComparativeReport>(`${this.config.baseUrl}/reports/accounting/comparative`, { params });
  }
  getIndicators(period: ReportPeriod): Observable<readonly import('../models/reporting-accounting.model').AccountingIndicator[]> {
    return this.http.get<readonly import('../models/reporting-accounting.model').AccountingIndicator[]>(`${this.config.baseUrl}/reports/accounting/indicators`, { params: this.paramsFromPeriod(period) });
  }
}
