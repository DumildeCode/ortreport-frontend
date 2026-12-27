import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { ReportPeriod } from '../models/reporting-accounting.model';
import type { AccountingReportingDataProvider } from './accounting-reporting-data-provider';
import * as mocks from '../mocks/mock-accounting-reporting';

@Injectable({ providedIn: 'root' })
export class MockAccountingReportingProvider implements AccountingReportingDataProvider {
  getTrialBalance(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').TrialBalanceReport> { return mocks.mockTrialBalance(period); }
  getBalanceSheet(period: ReportPeriod, comparative?: ReportPeriod | null): Observable<import('../models/reporting-accounting.model').BalanceSheetReport> { return mocks.mockBalanceSheet(period, comparative); }
  getIncomeStatement(period: ReportPeriod, comparative?: ReportPeriod | null): Observable<import('../models/reporting-accounting.model').IncomeStatementReport> { return mocks.mockIncomeStatement(period); }
  getCashFlow(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').CashFlowReport> { return mocks.mockCashFlow(period); }
  getNotes(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').NotesReport> { return mocks.mockNotes(period); }
  getJournal(period: ReportPeriod): Observable<import('../models/reporting-accounting.model').JournalReport> { return mocks.mockJournal(period); }
  getLedger(accountCode: string, period: ReportPeriod): Observable<import('../models/reporting-accounting.model').LedgerReport> { return mocks.mockLedger(accountCode, period); }
  getAccountMovements(accountCode: string, period: ReportPeriod): Observable<import('../models/reporting-accounting.model').AccountMovementReport> { return mocks.mockAccountMovements(accountCode, period); }
  getComparative(current: ReportPeriod, comparative: ReportPeriod): Observable<import('../models/reporting-accounting.model').ComparativeReport> { return mocks.mockComparative(current, comparative); }
  getIndicators(period: ReportPeriod): Observable<readonly import('../models/reporting-accounting.model').AccountingIndicator[]> { return mocks.mockIndicators(period); }
}
