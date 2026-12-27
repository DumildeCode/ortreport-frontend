/**
 * TASK 106 — AccountingFacade
 * Coordena provider + state + cache para UI.
 * UI nunca chama HttpClient nem mocks directamente.
 * Switch centralizado via ACCOUNTING_DATA_MODE.
 */

import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { MockAccountingDataProvider } from './mock-accounting-data.provider';
import { HttpAccountingDataProvider } from './http-accounting-data.provider';
import { ACCOUNTING_DATA_MODE } from './accounting-data-mode';
import type { AccountingDataProvider } from './accounting-data-provider';

@Injectable({ providedIn: 'root' })
export class AccountingFacade implements AccountingDataProvider {
  private readonly mock = inject(MockAccountingDataProvider);
  private readonly http = inject(HttpAccountingDataProvider);

  private get provider(): AccountingDataProvider {
    return ACCOUNTING_DATA_MODE === 'MOCK' ? this.mock : this.http;
  }

  // Delegação total — preserva tipagem estrita, sem any
  getOverview = (): ReturnType<AccountingDataProvider['getOverview']> => this.provider.getOverview();
  getChartOfAccounts = (): ReturnType<AccountingDataProvider['getChartOfAccounts']> => this.provider.getChartOfAccounts();
  getChartOfAccountsById = (id: number): ReturnType<AccountingDataProvider['getChartOfAccountsById']> => this.provider.getChartOfAccountsById(id);
  createChartOfAccounts = (p: Parameters<AccountingDataProvider['createChartOfAccounts']>[0]): ReturnType<AccountingDataProvider['createChartOfAccounts']> => this.provider.createChartOfAccounts(p);
  updateChartOfAccounts = (id: number, p: Parameters<AccountingDataProvider['updateChartOfAccounts']>[1]): ReturnType<AccountingDataProvider['updateChartOfAccounts']> => this.provider.updateChartOfAccounts(id, p);
  selectChartOfAccounts = (id: number): ReturnType<AccountingDataProvider['selectChartOfAccounts']> => this.provider.selectChartOfAccounts(id);

  getAccounts = (): ReturnType<AccountingDataProvider['getAccounts']> => this.provider.getAccounts();
  getAccount = (id: number): ReturnType<AccountingDataProvider['getAccount']> => this.provider.getAccount(id);
  searchAccounts = (q: string): ReturnType<AccountingDataProvider['searchAccounts']> => this.provider.searchAccounts(q);
  createAccount = (p: Parameters<AccountingDataProvider['createAccount']>[0]): ReturnType<AccountingDataProvider['createAccount']> => this.provider.createAccount(p);
  updateAccount = (id: number, p: Parameters<AccountingDataProvider['updateAccount']>[1]): ReturnType<AccountingDataProvider['updateAccount']> => this.provider.updateAccount(id, p);

  getExercises = (): ReturnType<AccountingDataProvider['getExercises']> => this.provider.getExercises();
  getExercise = (id: number): ReturnType<AccountingDataProvider['getExercise']> => this.provider.getExercise(id);
  createExercise = (p: Parameters<AccountingDataProvider['createExercise']>[0]): ReturnType<AccountingDataProvider['createExercise']> => this.provider.createExercise(p);
  updateExercise = (id: number, p: Parameters<AccountingDataProvider['updateExercise']>[1]): ReturnType<AccountingDataProvider['updateExercise']> => this.provider.updateExercise(id, p);
  closeExercise = (id: number): ReturnType<AccountingDataProvider['closeExercise']> => this.provider.closeExercise(id);

  getDiaries = (): ReturnType<AccountingDataProvider['getDiaries']> => this.provider.getDiaries();
  getDiary = (id: number): ReturnType<AccountingDataProvider['getDiary']> => this.provider.getDiary(id);
  createDiary = (p: Parameters<AccountingDataProvider['createDiary']>[0]): ReturnType<AccountingDataProvider['createDiary']> => this.provider.createDiary(p);
  updateDiary = (id: number, p: Parameters<AccountingDataProvider['updateDiary']>[1]): ReturnType<AccountingDataProvider['updateDiary']> => this.provider.updateDiary(id, p);

  getDocumentTypes = (): ReturnType<AccountingDataProvider['getDocumentTypes']> => this.provider.getDocumentTypes();
  getDocumentType = (id: number): ReturnType<AccountingDataProvider['getDocumentType']> => this.provider.getDocumentType(id);
  createDocumentType = (p: Parameters<AccountingDataProvider['createDocumentType']>[0]): ReturnType<AccountingDataProvider['createDocumentType']> => this.provider.createDocumentType(p);

  getLaunchTypes = (): ReturnType<AccountingDataProvider['getLaunchTypes']> => this.provider.getLaunchTypes();
  getLaunchType = (id: number): ReturnType<AccountingDataProvider['getLaunchType']> => this.provider.getLaunchType(id);
  createLaunchType = (p: Parameters<AccountingDataProvider['createLaunchType']>[0]): ReturnType<AccountingDataProvider['createLaunchType']> => this.provider.createLaunchType(p);

  getReleases = (f: Parameters<AccountingDataProvider['getReleases']>[0]): ReturnType<AccountingDataProvider['getReleases']> => this.provider.getReleases(f);
  getRelease = (id: number): ReturnType<AccountingDataProvider['getRelease']> => this.provider.getRelease(id);
  createRelease = (p: Parameters<AccountingDataProvider['createRelease']>[0]): ReturnType<AccountingDataProvider['createRelease']> => this.provider.createRelease(p);
  updateRelease = (id: number, p: Parameters<AccountingDataProvider['updateRelease']>[1]): ReturnType<AccountingDataProvider['updateRelease']> => this.provider.updateRelease(id, p);
  cancelRelease = (id: number): ReturnType<AccountingDataProvider['cancelRelease']> => this.provider.cancelRelease(id);
  confirmRelease = (id: number): ReturnType<AccountingDataProvider['confirmRelease']> => this.provider.confirmRelease(id);
  getJob = (jobId: string): ReturnType<AccountingDataProvider['getJob']> => this.provider.getJob(jobId);
  annulRelease = (id: number, p: Parameters<AccountingDataProvider['annulRelease']>[1]): ReturnType<AccountingDataProvider['annulRelease']> => this.provider.annulRelease(id, p);
  getReleaseLines = (releaseId: number): ReturnType<AccountingDataProvider['getReleaseLines']> => this.provider.getReleaseLines(releaseId);
  createReleaseLine = (releaseId: number, p: Parameters<AccountingDataProvider['createReleaseLine']>[1]): ReturnType<AccountingDataProvider['createReleaseLine']> => this.provider.createReleaseLine(releaseId, p);
  updateReleaseLine = (releaseId: number, lineId: number, p: Parameters<AccountingDataProvider['updateReleaseLine']>[2]): ReturnType<AccountingDataProvider['updateReleaseLine']> => this.provider.updateReleaseLine(releaseId, lineId, p);
  deleteReleaseLine = (releaseId: number, lineId: number): ReturnType<AccountingDataProvider['deleteReleaseLine']> => this.provider.deleteReleaseLine(releaseId, lineId);
  validateReleaseBalance = (releaseId: number): ReturnType<AccountingDataProvider['validateReleaseBalance']> => this.provider.validateReleaseBalance(releaseId);

  getBlanceteTypes = (): ReturnType<AccountingDataProvider['getBlanceteTypes']> => this.provider.getBlanceteTypes();
  getBlancetes = (): ReturnType<AccountingDataProvider['getBlancetes']> => this.provider.getBlancetes();
  getBlancete = (id: number): ReturnType<AccountingDataProvider['getBlancete']> => this.provider.getBlancete(id);
  generateBlancete = (p: Parameters<AccountingDataProvider['generateBlancete']>[0]): ReturnType<AccountingDataProvider['generateBlancete']> => this.provider.generateBlancete(p);
  makeBlanceteDefinitive = (id: number): ReturnType<AccountingDataProvider['makeBlanceteDefinitive']> => this.provider.makeBlanceteDefinitive(id);
  validateEquilibrium = (id: number): ReturnType<AccountingDataProvider['validateEquilibrium']> => this.provider.validateEquilibrium(id);

  classify = (p: Parameters<AccountingDataProvider['classify']>[0]): ReturnType<AccountingDataProvider['classify']> => this.provider.classify(p);
  classifyEmbedding = (p: Parameters<AccountingDataProvider['classifyEmbedding']>[0]): ReturnType<AccountingDataProvider['classifyEmbedding']> => this.provider.classifyEmbedding(p);
  searchIaAccounts = (q: string, limit?: number): ReturnType<AccountingDataProvider['searchIaAccounts']> => this.provider.searchIaAccounts(q, limit);
}
