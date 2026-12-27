import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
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

const MOCK_DELAY = 450;

function withDelay<T>(data: T): Observable<T> { return of(data).pipe(delay(MOCK_DELAY)); }

function metadataFor(period: ReportPeriod, source: string): { company: string; exercise: number; period: ReportPeriod; currency: string; generatedAt: string; source: string } {
  return {
    company: 'Kamba Comércio, Lda.',
    exercise: period.exercise,
    period,
    currency: period.currency,
    generatedAt: new Date().toISOString(),
    source,
  };
}

// Mock simples consistente com Balancete (usa mesmas contas PGC)
export function mockTrialBalance(period: ReportPeriod): Observable<TrialBalanceReport> {
  const lines = [
    { accountCode: '11', accountName: 'Meios Fixos', initialDebit: 1200000, initialCredit: 0, periodDebit: 300000, periodCredit: 0, accumulatedDebit: 1500000, accumulatedCredit: 0, finalDebit: 1500000, finalCredit: 0 },
    { accountCode: '21', accountName: 'Clientes', initialDebit: 800000, initialCredit: 0, periodDebit: 500000, periodCredit: 400000, accumulatedDebit: 1300000, accumulatedCredit: 400000, finalDebit: 900000, finalCredit: 0 },
    { accountCode: '32', accountName: 'Fornecedores', initialDebit: 0, initialCredit: 600000, periodDebit: 200000, periodCredit: 400000, accumulatedDebit: 200000, accumulatedCredit: 1000000, finalDebit: 0, finalCredit: 800000 },
    { accountCode: '45', accountName: 'Estado', initialDebit: 0, initialCredit: 150000, periodDebit: 50000, periodCredit: 80000, accumulatedDebit: 50000, accumulatedCredit: 230000, finalDebit: 0, finalCredit: 180000 },
    { accountCode: '61', accountName: 'Vendas', initialDebit: 0, initialCredit: 0, periodDebit: 0, periodCredit: 1200000, accumulatedDebit: 0, accumulatedCredit: 1200000, finalDebit: 0, finalCredit: 1200000 },
    { accountCode: '71', accountName: 'CMV', initialDebit: 0, initialCredit: 0, periodDebit: 700000, periodCredit: 0, accumulatedDebit: 700000, accumulatedCredit: 0, finalDebit: 700000, finalCredit: 0 },
  ];
  const totalDebit = lines.reduce((s, l) => s + l.finalDebit, 0);
  const totalCredit = lines.reduce((s, l) => s + l.finalCredit, 0);
  return withDelay({
    metadata: metadataFor(period, 'Accounting') as unknown as TrialBalanceReport['metadata'],
    lines,
    total: { debit: totalDebit, credit: totalCredit, difference: Math.abs(totalDebit - totalCredit), balanced: totalDebit === totalCredit },
  });
}

export function mockBalanceSheet(period: ReportPeriod, comparative?: ReportPeriod | null): Observable<BalanceSheetReport> {
  const base: BalanceSheetReport = {
    metadata: metadataFor(period, 'Reporting') as unknown as BalanceSheetReport['metadata'],
    activo: {
      naoCorrente: { name: 'Activos Não Correntes', lines: [{ name: 'Imobilizado', value: 1500000, accountCodes: ['11'] }], total: 1500000 },
      corrente: { name: 'Activos Correntes', lines: [{ name: 'Clientes', value: 900000, accountCodes: ['21'] }, { name: 'Caixa/Bancos', value: 400000, accountCodes: ['12'] }], total: 1300000 },
      total: 2800000,
    },
    capitalProprio: { name: 'Capital Próprio', lines: [{ name: 'Capital', value: 1200000, accountCodes: ['51'] }, { name: 'Resultados', value: 500000, accountCodes: ['88'] }], total: 1700000 },
    passivo: {
      naoCorrente: { name: 'Passivo Não Corrente', lines: [{ name: 'Empréstimos', value: 300000, accountCodes: ['33'] }], total: 300000 },
      corrente: { name: 'Passivo Corrente', lines: [{ name: 'Fornecedores', value: 800000, accountCodes: ['32'] }], total: 800000 },
      total: 1100000,
    },
    totalCapitalPassivo: 2800000,
    balanced: true,
    comparative: null,
  };
  if (comparative) {
    // Gera comparativo com variação +10%
    const comp = { ...base, metadata: metadataFor(comparative, 'Reporting') as unknown as BalanceSheetReport['metadata'], activo: { ...base.activo, total: 2500000 }, totalCapitalPassivo: 2500000 } as unknown as BalanceSheetReport;
    return withDelay({ ...base, comparative: comp });
  }
  return withDelay(base);
}

export function mockIncomeStatement(period: ReportPeriod): Observable<IncomeStatementReport> {
  return withDelay({
    metadata: metadataFor(period, 'Reporting') as unknown as IncomeStatementReport['metadata'],
    lines: [
      { name: 'Vendas', current: 1200000, comparative: 1000000, variation: 200000, variationPercent: 20 },
      { name: 'CMV', current: -700000, comparative: -600000, variation: -100000, variationPercent: -16.6 },
      { name: 'Resultado Operacional', current: 500000, comparative: 400000, variation: 100000, variationPercent: 25 },
      { name: 'Resultado Líquido', current: 350000, comparative: 280000, variation: 70000, variationPercent: 25 },
    ],
  });
}

export function mockCashFlow(period: ReportPeriod): Observable<CashFlowReport> {
  return withDelay({
    metadata: metadataFor(period, 'Treasury+Accounting') as unknown as CashFlowReport['metadata'],
    method: 'DIRECT',
    operacional: { name: 'Operacional', lines: [{ name: 'Recebimentos', value: 1200000 }, { name: 'Pagamentos', value: -800000 }], total: 400000 },
    investimento: { name: 'Investimento', lines: [{ name: 'Compra Imobilizado', value: -150000 }], total: -150000 },
    financiamento: { name: 'Financiamento', lines: [{ name: 'Empréstimo', value: 200000 }], total: 200000 },
    variacaoLiquida: 450000,
    caixaInicial: 300000,
    caixaFinal: 750000,
    gap: null,
  });
}

export function mockNotes(period: ReportPeriod): Observable<NotesReport> {
  return withDelay({
    metadata: metadataFor(period, 'Reporting') as unknown as NotesReport['metadata'],
    notes: [
      { number: 1, title: 'Políticas Contabilísticas', description: 'Base PGC Angola, custo histórico', value: undefined },
      { number: 2, title: 'Caixa e Bancos', description: 'Saldos em Kz', value: 400000 },
      { number: 3, title: 'Clientes', description: 'Detalhe por cliente', value: 900000 },
    ],
  });
}

export function mockJournal(period: ReportPeriod): Observable<JournalReport> {
  return withDelay({
    metadata: metadataFor(period, 'Accounting') as unknown as JournalReport['metadata'],
    lines: [
      { date: period.startDate, number: 'LAN-2026-000001', diary: 'Vendas', document: 'FT 001', description: 'Venda Sonangol', debit: 140000, credit: 140000, lineId: 1 },
      { date: period.startDate, number: 'LAN-2026-000002', diary: 'Compras', document: 'FT 884', description: 'Compra Carrinho', debit: 96900, credit: 96900, lineId: 2 },
    ],
  });
}

export function mockLedger(accountCode: string, period: ReportPeriod): Observable<LedgerReport> {
  return withDelay({
    metadata: metadataFor(period, 'Accounting') as unknown as LedgerReport['metadata'],
    accountCode,
    accountName: `Conta ${accountCode}`,
    entries: [
      { date: period.startDate, description: 'Saldo inicial', debit: 0, credit: 0, balance: 800000, releaseNumber: '' },
      { date: period.startDate, description: 'Venda', debit: 140000, credit: 0, balance: 940000, releaseNumber: 'LAN-2026-000001' },
      { date: period.endDate, description: 'Recebimento', debit: 0, credit: 400000, balance: 540000, releaseNumber: 'LAN-2026-000005' },
    ],
    initialBalance: 800000,
    finalBalance: 540000,
  });
}

export function mockAccountMovements(accountCode: string, period: ReportPeriod): Observable<AccountMovementReport> {
  return withDelay({
    metadata: metadataFor(period, 'Accounting') as unknown as AccountMovementReport['metadata'],
    accountCode,
    accountName: `Conta ${accountCode}`,
    initialBalance: 800000,
    periodDebit: 140000,
    periodCredit: 400000,
    finalBalance: 540000,
    entries: [
      { date: period.startDate, description: 'Venda', debit: 140000, credit: 0, balance: 940000, releaseNumber: 'LAN-2026-000001' },
    ],
  });
}

export function mockComparative(current: ReportPeriod, comparative: ReportPeriod): Observable<ComparativeReport> {
  return withDelay({
    metadata: metadataFor(current, 'Reporting') as unknown as ComparativeReport['metadata'],
    comparativePeriod: comparative,
    rows: [
      { rubrica: 'Vendas', current: 1200000, comparative: 1000000, difference: 200000, variationPercent: 20 },
      { rubrica: 'CMV', current: 700000, comparative: 600000, difference: 100000, variationPercent: 16.6 },
      { rubrica: 'Resultado Líquido', current: 350000, comparative: 280000, difference: 70000, variationPercent: 25 },
    ],
  });
}

export function mockIndicators(period: ReportPeriod): Observable<readonly AccountingIndicator[]> {
  return withDelay([
    { name: 'Margem', value: '29%', description: 'Resultado / Vendas' },
    { name: 'Liquidez', value: 1.6, unit: 'x', description: 'Activo Corrente / Passivo Corrente' },
    { name: 'Autonomia', value: '60%', description: 'Capital Próprio / Activo' },
  ]);
}
