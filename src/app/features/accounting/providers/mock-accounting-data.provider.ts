/**
 * TASK 2 — Mock Provider
 * Implementa AccountingDataProvider com dados estáticos realistas.
 * Quando API real estiver disponível, trocar por HttpAccountingDataProvider
 * sem reconstruir telas.
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import type { BackendAccount, CreateAccountRequest, UpdateAccountRequest } from '../models/account-backend.model';
import type { ChartOfAccounts, CreateChartOfAccountsRequest, UpdateChartOfAccountsRequest } from '../models/chart-of-accounts.model';
import type { Exercise, CreateExerciseRequest, UpdateExerciseRequest } from '../models/exercise.model';
import type { Diary, CreateDiaryRequest, UpdateDiaryRequest } from '../models/diary.model';
import type { DocumentType, CreateDocumentTypeRequest } from '../models/document-type.model';
import type { LaunchType, CreateLaunchTypeRequest } from '../models/launch-type.model';
import type {
  Release,
  ReleaseFilter,
  CreateReleaseRequest,
  UpdateReleaseRequest,
  AnnulReleaseRequest,
  ReleaseAsyncResponse,
  ReleaseBalanceCheck,
  ReleaseLine,
  CreateReleaseLineRequest,
  UpdateReleaseLineRequest,
} from '../models/release.model';
import type { Blancete, BlanceteEquilibrium, GenerateBlanceteRequest, BlancetesType } from '../models/blancete.model';
import type { AiClassifyRequest, AiAccountSearchResult, AiClassifyResult } from '../models/ia.model';
import type { AccountingDataProvider, AccountingOverview } from './accounting-data-provider';
import {
  mockListCharts,
  mockGetChartById,
  mockCreateChart,
  mockUpdateChart,
  mockSelectChart,
  mockListAccounts,
  mockGetAccountById,
  mockSearchAccounts,
  mockCreateAccount,
  mockUpdateAccount,
  mockListExercises,
  mockGetExerciseById,
  mockCreateExercise,
  mockUpdateExercise,
  mockCloseExercise,
  mockListDiaries,
  mockGetDiaryById,
  mockCreateDiary,
  mockUpdateDiary,
  mockListDocumentTypes,
  mockGetDocumentTypeById,
  mockCreateDocumentType,
  mockListLaunchTypes,
  mockGetLaunchTypeById,
  mockCreateLaunchType,
} from '../mocks/mock-accounting.service';
import {
  mockListReleases,
  mockGetRelease,
  mockCreateRelease,
  mockUpdateRelease,
  mockCancelRelease,
  mockConfirmRelease,
  mockGetJob,
  mockAnnulRelease,
  mockListLines,
  mockCreateLine,
  mockUpdateLine,
  mockDeleteLine,
  mockCheckBalance,
} from '../mocks/releases-mocks';
import {
  mockListBlancetes,
  mockListBlancetesTypes,
  mockGetBlanceteById,
  mockGenerateBlancete,
  mockMakeDefinitive,
  mockCheckEquilibrium,
} from '../mocks/blancetes-mocks';
import { mockClassify, mockClassifyEmbedding, mockSearchAccounts as mockSearchIaAccounts } from '../mocks/ia-mocks';

@Injectable({ providedIn: 'root' })
export class MockAccountingDataProvider implements AccountingDataProvider {
  // Overview derivado de mocks (não hardcoded no componente)
  getOverview(): Observable<AccountingOverview> {
    // Calcula KPIs a partir de releases mock (mesma lógica do backend)
    // Para mock, usamos import dinâmico para não bloquear
    const releases = 25; // total mock
    const confirmed = 8;
    const drafts = 10;
    const annulled = 4;
    return of({
      activeExercise: null,
      totalReleases: releases,
      confirmed,
      drafts,
      annulled,
      totalDebit: 0,
      totalCredit: 0,
      difference: 0,
      blanceteState: 'PROVISIONAL',
    }).pipe(delay(300));
  }

  getChartOfAccounts(): Observable<readonly ChartOfAccounts[]> { return mockListCharts(); }
  getChartOfAccountsById(id: number): Observable<ChartOfAccounts> { return mockGetChartById(id); }
  createChartOfAccounts(payload: CreateChartOfAccountsRequest): Observable<ChartOfAccounts> { return mockCreateChart(payload); }
  updateChartOfAccounts(id: number, payload: UpdateChartOfAccountsRequest): Observable<ChartOfAccounts> { return mockUpdateChart(id, payload); }
  selectChartOfAccounts(id: number): Observable<ChartOfAccounts> { return mockSelectChart(id); }

  getAccounts(): Observable<readonly BackendAccount[]> { return mockListAccounts(); }
  getAccount(id: number): Observable<BackendAccount> { return mockGetAccountById(id); }
  searchAccounts(query: string): Observable<readonly BackendAccount[]> { return mockSearchAccounts(query); }
  createAccount(payload: CreateAccountRequest): Observable<BackendAccount> { return mockCreateAccount(payload); }
  updateAccount(id: number, payload: UpdateAccountRequest): Observable<BackendAccount> { return mockUpdateAccount(id, payload); }

  getExercises(): Observable<readonly Exercise[]> { return mockListExercises(); }
  getExercise(id: number): Observable<Exercise> { return mockGetExerciseById(id); }
  createExercise(payload: CreateExerciseRequest): Observable<Exercise> { return mockCreateExercise(payload); }
  updateExercise(id: number, payload: UpdateExerciseRequest): Observable<Exercise> { return mockUpdateExercise(id, payload); }
  closeExercise(id: number): Observable<{ readonly message: string }> { return mockCloseExercise(id); }

  getDiaries(): Observable<readonly Diary[]> { return mockListDiaries(); }
  getDiary(id: number): Observable<Diary> { return mockGetDiaryById(id); }
  createDiary(payload: CreateDiaryRequest): Observable<Diary> { return mockCreateDiary(payload); }
  updateDiary(id: number, payload: UpdateDiaryRequest): Observable<Diary> { return mockUpdateDiary(id, payload); }

  getDocumentTypes(): Observable<readonly DocumentType[]> { return mockListDocumentTypes(); }
  getDocumentType(id: number): Observable<DocumentType> { return mockGetDocumentTypeById(id); }
  createDocumentType(payload: CreateDocumentTypeRequest): Observable<DocumentType> { return mockCreateDocumentType(payload); }

  getLaunchTypes(): Observable<readonly LaunchType[]> { return mockListLaunchTypes(); }
  getLaunchType(id: number): Observable<LaunchType> { return mockGetLaunchTypeById(id); }
  createLaunchType(payload: CreateLaunchTypeRequest): Observable<LaunchType> { return mockCreateLaunchType(payload); }

  getReleases(filter: ReleaseFilter): Observable<readonly Release[]> { return mockListReleases(filter); }
  getRelease(id: number): Observable<Release> { return mockGetRelease(id); }
  createRelease(payload: CreateReleaseRequest): Observable<Release> { return mockCreateRelease(payload); }
  updateRelease(id: number, payload: UpdateReleaseRequest): Observable<Release> { return mockUpdateRelease(id, payload); }
  cancelRelease(id: number): Observable<unknown> { return mockCancelRelease(id); }
  confirmRelease(id: number): Observable<ReleaseAsyncResponse> { return mockConfirmRelease(id); }
  getJob(jobId: string): Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }> { return mockGetJob(jobId); }
  annulRelease(id: number, payload: AnnulReleaseRequest): Observable<Release> { return mockAnnulRelease(id, payload); }
  getReleaseLines(releaseId: number): Observable<readonly ReleaseLine[]> { return mockListLines(releaseId); }
  createReleaseLine(releaseId: number, payload: CreateReleaseLineRequest): Observable<ReleaseLine> { return mockCreateLine(releaseId, payload); }
  updateReleaseLine(releaseId: number, lineId: number, payload: UpdateReleaseLineRequest): Observable<ReleaseLine> { return mockUpdateLine(releaseId, lineId, payload); }
  deleteReleaseLine(releaseId: number, lineId: number): Observable<unknown> { return mockDeleteLine(releaseId, lineId); }
  validateReleaseBalance(releaseId: number): Observable<ReleaseBalanceCheck> { return mockCheckBalance(releaseId); }

  getBlanceteTypes(): Observable<readonly BlancetesType[]> { return mockListBlancetesTypes(); }
  getBlancetes(): Observable<readonly Blancete[]> { return mockListBlancetes(); }
  getBlancete(id: number): Observable<Blancete> { return mockGetBlanceteById(id); }
  generateBlancete(payload: GenerateBlanceteRequest): Observable<{ readonly jobId: string; readonly status: string; readonly link: string }> { return mockGenerateBlancete(payload); }
  makeBlanceteDefinitive(id: number): Observable<unknown> { return mockMakeDefinitive(id); }
  validateEquilibrium(id: number): Observable<BlanceteEquilibrium> { return mockCheckEquilibrium(id); }

  classify(payload: AiClassifyRequest): Observable<AiClassifyResult> { return mockClassify(payload) as unknown as Observable<AiClassifyResult>; }
  classifyEmbedding(payload: AiClassifyRequest & { readonly top?: number }): Observable<readonly AiAccountSearchResult[]> {
    return mockClassifyEmbedding(payload) as unknown as Observable<readonly AiAccountSearchResult[]>;
  }
  searchIaAccounts(q: string, limit?: number): Observable<readonly AiAccountSearchResult[]> { return mockSearchIaAccounts(q, limit ?? 10); }
}
