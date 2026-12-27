/**
 * TASK 1 — API Abstraction
 * Interface que separa UI do provider (Mock vs HTTP).
 * Todos os métodos tipados — NUNCA Observable<any> nem Promise<any>.
 * A UI consome apenas esta interface via AccountingFacade.
 */

import type { Observable } from 'rxjs';
import type { BackendAccount, CreateAccountRequest, UpdateAccountRequest } from '../models/account-backend.model';
import type { ChartOfAccounts, CreateChartOfAccountsRequest, UpdateChartOfAccountsRequest } from '../models/chart-of-accounts.model';
import type { Exercise, CreateExerciseRequest, UpdateExerciseRequest } from '../models/exercise.model';
import type { Diary, CreateDiaryRequest, UpdateDiaryRequest } from '../models/diary.model';
import type { DocumentType, CreateDocumentTypeRequest, UpdateDocumentTypeRequest } from '../models/document-type.model';
import type { LaunchType, CreateLaunchTypeRequest, UpdateLaunchTypeRequest } from '../models/launch-type.model';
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
import type { AiClassifyRequest, AiAccountSearchResult } from '../models/ia.model';
import type { AiClassifyResult } from '../models/ia.model';

// Overview agregado (derivado de provider, não hardcoded no componente)
export interface AccountingOverview {
  readonly activeExercise: Exercise | null;
  readonly totalReleases: number;
  readonly confirmed: number;
  readonly drafts: number;
  readonly annulled: number;
  readonly totalDebit: number;
  readonly totalCredit: number;
  readonly difference: number;
  readonly blanceteState: string;
}

export interface AccountingDataProvider {
  // Overview
  getOverview(): Observable<AccountingOverview>;

  // Chart of Accounts
  getChartOfAccounts(): Observable<readonly ChartOfAccounts[]>;
  getChartOfAccountsById(id: number): Observable<ChartOfAccounts>;
  createChartOfAccounts(payload: CreateChartOfAccountsRequest): Observable<ChartOfAccounts>;
  updateChartOfAccounts(id: number, payload: UpdateChartOfAccountsRequest): Observable<ChartOfAccounts>;
  selectChartOfAccounts(id: number): Observable<ChartOfAccounts>;

  // Accounts
  getAccounts(): Observable<readonly BackendAccount[]>;
  getAccount(id: number): Observable<BackendAccount>;
  searchAccounts(query: string): Observable<readonly BackendAccount[]>;
  createAccount(payload: CreateAccountRequest): Observable<BackendAccount>;
  updateAccount(id: number, payload: UpdateAccountRequest): Observable<BackendAccount>;

  // Exercises
  getExercises(): Observable<readonly Exercise[]>;
  getExercise(id: number): Observable<Exercise>;
  createExercise(payload: CreateExerciseRequest): Observable<Exercise>;
  updateExercise(id: number, payload: UpdateExerciseRequest): Observable<Exercise>;
  closeExercise(id: number): Observable<{ readonly message: string }>;

  // Diaries
  getDiaries(): Observable<readonly Diary[]>;
  getDiary(id: number): Observable<Diary>;
  createDiary(payload: CreateDiaryRequest): Observable<Diary>;
  updateDiary(id: number, payload: UpdateDiaryRequest): Observable<Diary>;

  // Document Types
  getDocumentTypes(): Observable<readonly DocumentType[]>;
  getDocumentType(id: number): Observable<DocumentType>;
  createDocumentType(payload: CreateDocumentTypeRequest): Observable<DocumentType>;

  // Launch Types
  getLaunchTypes(): Observable<readonly LaunchType[]>;
  getLaunchType(id: number): Observable<LaunchType>;
  createLaunchType(payload: CreateLaunchTypeRequest): Observable<LaunchType>;

  // Releases
  getReleases(filter: ReleaseFilter): Observable<readonly Release[]>;
  getRelease(id: number): Observable<Release>;
  createRelease(payload: CreateReleaseRequest): Observable<Release>;
  updateRelease(id: number, payload: UpdateReleaseRequest): Observable<Release>;
  cancelRelease(id: number): Observable<unknown>;
  confirmRelease(id: number): Observable<ReleaseAsyncResponse>;
  getJob(jobId: string): Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }>;
  annulRelease(id: number, payload: AnnulReleaseRequest): Observable<Release>;
  getReleaseLines(releaseId: number): Observable<readonly ReleaseLine[]>;
  createReleaseLine(releaseId: number, payload: CreateReleaseLineRequest): Observable<ReleaseLine>;
  updateReleaseLine(releaseId: number, lineId: number, payload: UpdateReleaseLineRequest): Observable<ReleaseLine>;
  deleteReleaseLine(releaseId: number, lineId: number): Observable<unknown>;
  validateReleaseBalance(releaseId: number): Observable<ReleaseBalanceCheck>;

  // Blancetes
  getBlanceteTypes(): Observable<readonly BlancetesType[]>;
  getBlancetes(): Observable<readonly Blancete[]>;
  getBlancete(id: number): Observable<Blancete>;
  generateBlancete(payload: GenerateBlanceteRequest): Observable<{ readonly jobId: string; readonly status: string; readonly link: string }>;
  makeBlanceteDefinitive(id: number): Observable<unknown>;
  validateEquilibrium(id: number): Observable<BlanceteEquilibrium>;

  // IA
  classify(payload: AiClassifyRequest): Observable<AiClassifyResult>;
  classifyEmbedding(payload: AiClassifyRequest & { readonly top?: number }): Observable<readonly AiAccountSearchResult[]>;
  searchIaAccounts(q: string, limit?: number): Observable<readonly AiAccountSearchResult[]>;
}
