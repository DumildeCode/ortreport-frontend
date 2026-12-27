import { Injectable, inject } from '@angular/core';
import { MockAccountingReportingProvider } from './mock-accounting-reporting.provider';
import { HttpAccountingReportingProvider } from './http-accounting-reporting.provider';
import { ACCOUNTING_DATA_MODE } from '../../../accounting/providers/accounting-data-mode';
import type { AccountingReportingDataProvider } from './accounting-reporting-data-provider';

@Injectable({ providedIn: 'root' })
export class AccountingReportingFacade implements AccountingReportingDataProvider {
  private readonly mock = inject(MockAccountingReportingProvider);
  private readonly http = inject(HttpAccountingReportingProvider);
  private get provider(): AccountingReportingDataProvider {
    return ACCOUNTING_DATA_MODE === 'MOCK' ? this.mock : this.http;
  }
  getTrialBalance = (p: Parameters<AccountingReportingDataProvider['getTrialBalance']>[0]): ReturnType<AccountingReportingDataProvider['getTrialBalance']> => this.provider.getTrialBalance(p);
  getBalanceSheet = (p: Parameters<AccountingReportingDataProvider['getBalanceSheet']>[0], c?: Parameters<AccountingReportingDataProvider['getBalanceSheet']>[1]): ReturnType<AccountingReportingDataProvider['getBalanceSheet']> => this.provider.getBalanceSheet(p, c);
  getIncomeStatement = (p: Parameters<AccountingReportingDataProvider['getIncomeStatement']>[0], c?: Parameters<AccountingReportingDataProvider['getIncomeStatement']>[1]): ReturnType<AccountingReportingDataProvider['getIncomeStatement']> => this.provider.getIncomeStatement(p, c);
  getCashFlow = (p: Parameters<AccountingReportingDataProvider['getCashFlow']>[0]): ReturnType<AccountingReportingDataProvider['getCashFlow']> => this.provider.getCashFlow(p);
  getNotes = (p: Parameters<AccountingReportingDataProvider['getNotes']>[0]): ReturnType<AccountingReportingDataProvider['getNotes']> => this.provider.getNotes(p);
  getJournal = (p: Parameters<AccountingReportingDataProvider['getJournal']>[0]): ReturnType<AccountingReportingDataProvider['getJournal']> => this.provider.getJournal(p);
  getLedger = (a: string, p: Parameters<AccountingReportingDataProvider['getLedger']>[1]): ReturnType<AccountingReportingDataProvider['getLedger']> => this.provider.getLedger(a, p);
  getAccountMovements = (a: string, p: Parameters<AccountingReportingDataProvider['getAccountMovements']>[1]): ReturnType<AccountingReportingDataProvider['getAccountMovements']> => this.provider.getAccountMovements(a, p);
  getComparative = (c: Parameters<AccountingReportingDataProvider['getComparative']>[0], co: Parameters<AccountingReportingDataProvider['getComparative']>[1]): ReturnType<AccountingReportingDataProvider['getComparative']> => this.provider.getComparative(c, co);
  getIndicators = (p: Parameters<AccountingReportingDataProvider['getIndicators']>[0]): ReturnType<AccountingReportingDataProvider['getIndicators']> => this.provider.getIndicators(p);
}
