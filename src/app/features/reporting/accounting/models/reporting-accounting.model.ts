/**
 * Reporting → Contabilidade — Models canónicos
 * Fonte: Accounting (lançamentos), Reporting (read model), Treasury, Fixed Assets
 * Cada relatório indica Fonte e não duplica motor contabilístico
 */

export type ReportPeriodType = 'MONTHLY' | 'QUARTERLY' | 'SEMIANNUAL' | 'ANNUAL' | 'CUSTOM';

export interface ReportPeriod {
  readonly type: ReportPeriodType;
  readonly label: string; // ex: "Março 2026", "Q1 2026", "2026"
  readonly startDate: string; // ISO YYYY-MM-DD
  readonly endDate: string;
  readonly exercise: number; // fiscalYear
  readonly currency: string; // ex: "Kz"
}

export interface ReportMetadata {
  readonly company: string;
  readonly nif?: string;
  readonly exercise: number;
  readonly period: ReportPeriod;
  readonly currency: string;
  readonly generatedAt: string; // ISO
  readonly source: string; // Accounting | Reporting | Treasury
  readonly fromCache?: boolean;
}

export interface TrialBalanceLine {
  readonly accountCode: string;
  readonly accountName: string;
  readonly initialDebit: number;
  readonly initialCredit: number;
  readonly periodDebit: number;
  readonly periodCredit: number;
  readonly accumulatedDebit: number;
  readonly accumulatedCredit: number;
  readonly finalDebit: number;
  readonly finalCredit: number;
}

export interface TrialBalanceReport {
  readonly metadata: ReportMetadata;
  readonly lines: readonly TrialBalanceLine[];
  readonly total: { readonly debit: number; readonly credit: number; readonly difference: number; readonly balanced: boolean };
}

export interface BalanceSheetSection {
  readonly name: string;
  readonly lines: readonly { readonly name: string; readonly value: number; readonly accountCodes: readonly string[] }[];
  readonly total: number;
}

export interface BalanceSheetReport {
  readonly metadata: ReportMetadata;
  readonly activo: { readonly naoCorrente: BalanceSheetSection; readonly corrente: BalanceSheetSection; readonly total: number };
  readonly capitalProprio: BalanceSheetSection;
  readonly passivo: { readonly naoCorrente: BalanceSheetSection; readonly corrente: BalanceSheetSection; readonly total: number };
  readonly totalCapitalPassivo: number;
  readonly balanced: boolean;
  readonly comparative?: BalanceSheetReport | null;
}

export interface IncomeStatementLine {
  readonly name: string;
  readonly current: number;
  readonly comparative?: number;
  readonly variation?: number;
  readonly variationPercent?: number | null;
}

export interface IncomeStatementReport {
  readonly metadata: ReportMetadata;
  readonly lines: readonly IncomeStatementLine[];
  readonly comparative?: { readonly period: ReportPeriod; readonly lines: readonly IncomeStatementLine[] } | null;
}

export interface CashFlowSection {
  readonly name: string;
  readonly lines: readonly { readonly name: string; readonly value: number }[];
  readonly total: number;
}

export interface CashFlowReport {
  readonly metadata: ReportMetadata;
  readonly method: 'DIRECT' | 'INDIRECT';
  readonly operacional: CashFlowSection;
  readonly investimento: CashFlowSection;
  readonly financiamento: CashFlowSection;
  readonly variacaoLiquida: number;
  readonly caixaInicial: number;
  readonly caixaFinal: number;
  readonly gap?: string | null; // se DFC incompleta
}

export interface NotesReport {
  readonly metadata: ReportMetadata;
  readonly notes: readonly { readonly number: number; readonly title: string; readonly description: string; readonly value?: number; readonly reference?: string }[];
}

export interface JournalLine {
  readonly date: string;
  readonly number: string;
  readonly diary: string;
  readonly document: string;
  readonly description: string;
  readonly debit: number;
  readonly credit: number;
  readonly lineId: number;
}

export interface JournalReport {
  readonly metadata: ReportMetadata;
  readonly lines: readonly JournalLine[];
}

export interface LedgerEntry {
  readonly date: string;
  readonly description: string;
  readonly debit: number;
  readonly credit: number;
  readonly balance: number;
  readonly releaseNumber: string;
}

export interface LedgerReport {
  readonly metadata: ReportMetadata;
  readonly accountCode: string;
  readonly accountName: string;
  readonly entries: readonly LedgerEntry[];
  readonly initialBalance: number;
  readonly finalBalance: number;
}

export interface AccountMovementReport {
  readonly metadata: ReportMetadata;
  readonly accountCode: string;
  readonly accountName: string;
  readonly initialBalance: number;
  readonly periodDebit: number;
  readonly periodCredit: number;
  readonly finalBalance: number;
  readonly entries: readonly LedgerEntry[];
}

export interface ComparativeRow {
  readonly rubrica: string;
  readonly current: number;
  readonly comparative: number;
  readonly difference: number;
  readonly variationPercent: number | null;
}

export interface ComparativeReport {
  readonly metadata: ReportMetadata;
  readonly comparativePeriod: ReportPeriod;
  readonly rows: readonly ComparativeRow[];
}

export interface AccountingIndicator {
  readonly name: string;
  readonly value: number | string;
  readonly unit?: string;
  readonly description: string;
}

export interface ReportExportOptions {
  readonly format: 'PDF' | 'EXCEL' | 'CSV' | 'JSON';
}

export type ReportType =
  | 'TRIAL_BALANCE'
  | 'BALANCE_SHEET'
  | 'INCOME_STATEMENT'
  | 'CASH_FLOW'
  | 'NOTES'
  | 'JOURNAL'
  | 'LEDGER'
  | 'ACCOUNT_MOVEMENTS'
  | 'COMPARATIVE'
  | 'INDICATORS';
