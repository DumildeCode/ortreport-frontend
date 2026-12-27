import type { Observable } from 'rxjs';
import type {
  ReportPeriod,
  TrialBalanceReport,
  BalanceSheetReport,
  IncomeStatementReport,
  CashFlowReport,
  NotesReport,
  JournalReport,
  LedgerReport,
  AccountMovementReport,
  ComparativeReport,
  AccountingIndicator,
} from '../models/reporting-accounting.model';

export interface AccountingReportingDataProvider {
  getTrialBalance(period: ReportPeriod): Observable<TrialBalanceReport>;
  getBalanceSheet(period: ReportPeriod, comparative?: ReportPeriod | null): Observable<BalanceSheetReport>;
  getIncomeStatement(period: ReportPeriod, comparative?: ReportPeriod | null): Observable<IncomeStatementReport>;
  getCashFlow(period: ReportPeriod): Observable<CashFlowReport>;
  getNotes(period: ReportPeriod): Observable<NotesReport>;
  getJournal(period: ReportPeriod): Observable<JournalReport>;
  getLedger(accountCode: string, period: ReportPeriod): Observable<LedgerReport>;
  getAccountMovements(accountCode: string, period: ReportPeriod): Observable<AccountMovementReport>;
  getComparative(current: ReportPeriod, comparative: ReportPeriod): Observable<ComparativeReport>;
  getIndicators(period: ReportPeriod): Observable<readonly AccountingIndicator[]>;
}
