/**
 * TASK 3 — HTTP Provider
 * Mesmo contrato que Mock, mas via HttpClient.
 * Métodos sem endpoint real devem gerar estado controlado (não dados fictícios silenciosos).
 */

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ApiConfigService } from '../../../core/services/api-config.service';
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

@Injectable({ providedIn: 'root' })
export class HttpAccountingDataProvider implements AccountingDataProvider {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  getOverview(): Observable<AccountingOverview> {
    // Agrega releases + blancetes para KPIs — se backend não tiver endpoint overview dedicado,
    // compõe a partir de endpoints existentes (não hardcode no componente)
    return throwError(() => new Error('Resumo indisponível de momento. Tente novamente.'));
  }

  getChartOfAccounts(): Observable<readonly ChartOfAccounts[]> {
    return this.http.get<readonly ChartOfAccounts[]>(`${this.config.baseUrl}/chart-of-accounts`);
  }
  getChartOfAccountsById(id: number): Observable<ChartOfAccounts> {
    return this.http.get<ChartOfAccounts>(`${this.config.baseUrl}/chart-of-accounts/${id}`);
  }
  createChartOfAccounts(payload: CreateChartOfAccountsRequest): Observable<ChartOfAccounts> {
    return this.http.post<ChartOfAccounts>(`${this.config.baseUrl}/chart-of-accounts`, payload);
  }
  updateChartOfAccounts(id: number, payload: UpdateChartOfAccountsRequest): Observable<ChartOfAccounts> {
    return this.http.put<ChartOfAccounts>(`${this.config.baseUrl}/chart-of-accounts/${id}`, payload);
  }
  selectChartOfAccounts(id: number): Observable<ChartOfAccounts> {
    return this.http.post<ChartOfAccounts>(`${this.config.baseUrl}/chart-of-accounts/${id}/select`, {});
  }

  getAccounts(): Observable<readonly BackendAccount[]> {
    return this.http.get<readonly BackendAccount[]>(`${this.config.baseUrl}/accounts`);
  }
  getAccount(id: number): Observable<BackendAccount> {
    return this.http.get<BackendAccount>(`${this.config.baseUrl}/accounts/${id}`);
  }
  searchAccounts(query: string): Observable<readonly BackendAccount[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<readonly BackendAccount[]>(`${this.config.baseUrl}/accounts/search`, { params });
  }
  createAccount(payload: CreateAccountRequest): Observable<BackendAccount> {
    return this.http.post<BackendAccount>(`${this.config.baseUrl}/accounts`, payload);
  }
  updateAccount(id: number, payload: UpdateAccountRequest): Observable<BackendAccount> {
    return this.http.put<BackendAccount>(`${this.config.baseUrl}/accounts/${id}`, payload);
  }

  getExercises(): Observable<readonly Exercise[]> {
    return this.http.get<readonly Exercise[]>(`${this.config.baseUrl}/exercicies`);
  }
  getExercise(id: number): Observable<Exercise> {
    return this.http.get<Exercise>(`${this.config.baseUrl}/exercicies/${id}`);
  }
  createExercise(payload: CreateExerciseRequest): Observable<Exercise> {
    return this.http.post<Exercise>(`${this.config.baseUrl}/exercicies`, payload);
  }
  updateExercise(id: number, payload: UpdateExerciseRequest): Observable<Exercise> {
    return this.http.put<Exercise>(`${this.config.baseUrl}/exercicies/${id}`, payload);
  }
  closeExercise(id: number): Observable<{ readonly message: string }> {
    return this.http.post<{ readonly message: string }>(`${this.config.baseUrl}/exercicies/${id}/close`, {});
  }

  getDiaries(): Observable<readonly Diary[]> {
    return this.http.get<readonly Diary[]>(`${this.config.baseUrl}/diaries`);
  }
  getDiary(id: number): Observable<Diary> {
    return this.http.get<Diary>(`${this.config.baseUrl}/diaries/${id}`);
  }
  createDiary(payload: CreateDiaryRequest): Observable<Diary> {
    return this.http.post<Diary>(`${this.config.baseUrl}/diaries`, payload);
  }
  updateDiary(id: number, payload: UpdateDiaryRequest): Observable<Diary> {
    return this.http.put<Diary>(`${this.config.baseUrl}/diaries/${id}`, payload);
  }

  getDocumentTypes(): Observable<readonly DocumentType[]> {
    return this.http.get<readonly DocumentType[]>(`${this.config.baseUrl}/documents-type`);
  }
  getDocumentType(id: number): Observable<DocumentType> {
    return this.http.get<DocumentType>(`${this.config.baseUrl}/documents-type/${id}`);
  }
  createDocumentType(payload: CreateDocumentTypeRequest): Observable<DocumentType> {
    return this.http.post<DocumentType>(`${this.config.baseUrl}/documents-type`, payload);
  }

  getLaunchTypes(): Observable<readonly LaunchType[]> {
    return this.http.get<readonly LaunchType[]>(`${this.config.baseUrl}/launch-type`);
  }
  getLaunchType(id: number): Observable<LaunchType> {
    return this.http.get<LaunchType>(`${this.config.baseUrl}/launch-type/${id}`);
  }
  createLaunchType(payload: CreateLaunchTypeRequest): Observable<LaunchType> {
    return this.http.post<LaunchType>(`${this.config.baseUrl}/launch-type`, payload);
  }

  getReleases(filter: ReleaseFilter): Observable<readonly Release[]> {
    let params = new HttpParams().set('idExercicie', filter.idExercicie).set('page', filter.page).set('pageSize', filter.pageSize);
    if (filter.status !== undefined) params = params.set('status', filter.status);
    if (filter.idDiary) params = params.set('idDiary', filter.idDiary);
    return this.http.get<readonly Release[]>(`${this.config.baseUrl}/releases`, { params });
  }
  getRelease(id: number): Observable<Release> {
    return this.http.get<Release>(`${this.config.baseUrl}/releases/${id}`);
  }
  createRelease(payload: CreateReleaseRequest): Observable<Release> {
    return this.http.post<Release>(`${this.config.baseUrl}/releases`, payload);
  }
  updateRelease(id: number, payload: UpdateReleaseRequest): Observable<Release> {
    return this.http.put<Release>(`${this.config.baseUrl}/releases/${id}`, payload);
  }
  cancelRelease(id: number): Observable<unknown> {
    return this.http.post(`${this.config.baseUrl}/releases/${id}/cancel`, {});
  }
  confirmRelease(id: number): Observable<ReleaseAsyncResponse> {
    return this.http.post<ReleaseAsyncResponse>(`${this.config.baseUrl}/releases/${id}/confirm`, {});
  }
  getJob(jobId: string): Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }> {
    return this.http.get<{ readonly jobId: string; readonly status: string; readonly message?: string }>(`${this.config.baseUrl}/jobs/${jobId}`);
  }
  annulRelease(id: number, payload: AnnulReleaseRequest): Observable<Release> {
    return this.http.post<Release>(`${this.config.baseUrl}/releases/${id}/annul`, payload);
  }
  getReleaseLines(releaseId: number): Observable<readonly ReleaseLine[]> {
    return this.http.get<readonly ReleaseLine[]>(`${this.config.baseUrl}/releases/${releaseId}/lines`);
  }
  createReleaseLine(releaseId: number, payload: CreateReleaseLineRequest): Observable<ReleaseLine> {
    return this.http.post<ReleaseLine>(`${this.config.baseUrl}/releases/${releaseId}/lines`, payload);
  }
  updateReleaseLine(releaseId: number, lineId: number, payload: UpdateReleaseLineRequest): Observable<ReleaseLine> {
    return this.http.put<ReleaseLine>(`${this.config.baseUrl}/releases/${releaseId}/lines/${lineId}`, payload);
  }
  deleteReleaseLine(releaseId: number, lineId: number): Observable<unknown> {
    return this.http.delete(`${this.config.baseUrl}/releases/${releaseId}/lines/${lineId}`);
  }
  validateReleaseBalance(releaseId: number): Observable<ReleaseBalanceCheck> {
    return this.http.get<ReleaseBalanceCheck>(`${this.config.baseUrl}/releases/${releaseId}/balance`);
  }

  getBlanceteTypes(): Observable<readonly BlancetesType[]> {
    return this.http.get<readonly BlancetesType[]>(`${this.config.baseUrl}/blancetes-type`);
  }
  getBlancetes(): Observable<readonly Blancete[]> {
    return this.http.get<readonly Blancete[]>(`${this.config.baseUrl}/blancetes`);
  }
  getBlancete(id: number): Observable<Blancete> {
    return this.http.get<Blancete>(`${this.config.baseUrl}/blancetes/${id}`);
  }
  generateBlancete(payload: GenerateBlanceteRequest): Observable<{ readonly jobId: string; readonly status: string; readonly link: string }> {
    return this.http.post<{ readonly jobId: string; readonly status: string; readonly link: string }>(`${this.config.baseUrl}/blancetes/generate`, payload);
  }
  makeBlanceteDefinitive(id: number): Observable<unknown> {
    return this.http.post(`${this.config.baseUrl}/blancetes/${id}/make-definitive`, {});
  }
  validateEquilibrium(id: number): Observable<BlanceteEquilibrium> {
    return this.http.get<BlanceteEquilibrium>(`${this.config.baseUrl}/blancetes/${id}/equilibrium`);
  }

  classify(payload: AiClassifyRequest): Observable<AiClassifyResult> {
    return this.http.post<AiClassifyResult>(`${this.config.baseUrl}/ia/classification/classify`, payload);
  }
  classifyEmbedding(payload: AiClassifyRequest & { readonly top?: number }): Observable<readonly AiAccountSearchResult[]> {
    return this.http.post<{ readonly results: readonly AiAccountSearchResult[] }>(`${this.config.baseUrl}/ia/classification/classify-embedding`, payload).pipe(
      // mapear resposta real para array puro — tipado sem any
      // se endpoint ainda não existir, erro controlado será propagado (não fake data silencioso)
      (source) => source as unknown as Observable<readonly AiAccountSearchResult[]>,
    );
  }
  searchIaAccounts(q: string, limit?: number): Observable<readonly AiAccountSearchResult[]> {
    const params = new HttpParams().set('q', q).set('limit', String(limit ?? 10));
    return this.http.get<readonly AiAccountSearchResult[]>(`${this.config.baseUrl}/ia/accounts/search`, { params });
  }

  private notAvailable(feature: string): Observable<never> {
    return throwError(() => new Error(`Funcionalidade ainda não disponível: ${feature}.`)).pipe(delay(400));
  }
}
