import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type {
  AnnulReleaseRequest,
  CreateReleaseLineRequest,
  CreateReleaseRequest,
  Release,
  ReleaseAsyncResponse,
  ReleaseBalanceCheck,
  ReleaseFilter,
  ReleaseLine,
  UpdateReleaseLineRequest,
  UpdateReleaseRequest,
} from '../models/release.model';
import { USE_MOCKS } from '../mocks/mock-accounting.service';
import {
  mockAnnulRelease,
  mockCancelRelease,
  mockCheckBalance,
  mockConfirmRelease,
  mockCreateLine,
  mockCreateRelease,
  mockDeleteLine,
  mockDeleteRelease,
  mockGetJob,
  mockGetRelease,
  mockListLines,
  mockListReleases,
  mockUpdateLine,
  mockUpdateRelease,
} from '../mocks/releases-mocks';

@Injectable({ providedIn: 'root' })
export class ReleasesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/releases`; }

  list(filter: ReleaseFilter): Observable<readonly Release[]> {
    if (USE_MOCKS) return mockListReleases(filter);
    let params = new HttpParams().set('idExercicie', filter.idExercicie);
    if (filter.status !== undefined) params = params.set('status', filter.status);
    params = params.set('page', filter.page).set('pageSize', filter.pageSize);
    if (filter.idDiary) params = params.set('idDiary', filter.idDiary);
    if (filter.number) params = params.set('number', filter.number);
    if (filter.documentNumber) params = params.set('documentNumber', filter.documentNumber);
    return this.http.get<readonly Release[]>(this.base, { params });
  }

  getById(id: number): Observable<Release> {
    if (USE_MOCKS) return mockGetRelease(id);
    return this.http.get<Release>(`${this.base}/${id}`);
  }

  create(payload: CreateReleaseRequest): Observable<Release> {
    if (USE_MOCKS) return mockCreateRelease(payload);
    return this.http.post<Release>(this.base, payload);
  }

  update(id: number, payload: UpdateReleaseRequest): Observable<Release> {
    if (USE_MOCKS) return mockUpdateRelease(id, payload);
    return this.http.put<Release>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteRelease(id);
    return this.http.delete(`${this.base}/${id}`);
  }

  cancel(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockCancelRelease(id);
    return this.http.post(`${this.base}/${id}/cancel`, {});
  }

  confirm(id: number): Observable<ReleaseAsyncResponse> {
    if (USE_MOCKS) return mockConfirmRelease(id);
    return this.http.post<ReleaseAsyncResponse>(`${this.base}/${id}/confirm`, {});
  }

  annul(id: number, payload: AnnulReleaseRequest): Observable<Release> {
    if (USE_MOCKS) return mockAnnulRelease(id, payload);
    return this.http.post<Release>(`${this.base}/${id}/annul`, payload);
  }

  // Lines
  listLines(releaseId: number): Observable<readonly ReleaseLine[]> {
    if (USE_MOCKS) return mockListLines(releaseId);
    return this.http.get<readonly ReleaseLine[]>(`${this.base}/${releaseId}/lines`);
  }

  createLine(releaseId: number, payload: CreateReleaseLineRequest): Observable<ReleaseLine> {
    if (USE_MOCKS) return mockCreateLine(releaseId, payload);
    return this.http.post<ReleaseLine>(`${this.base}/${releaseId}/lines`, payload);
  }

  updateLine(releaseId: number, lineId: number, payload: UpdateReleaseLineRequest): Observable<ReleaseLine> {
    if (USE_MOCKS) return mockUpdateLine(releaseId, lineId, payload);
    return this.http.put<ReleaseLine>(`${this.base}/${releaseId}/lines/${lineId}`, payload);
  }

  deleteLine(releaseId: number, lineId: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteLine(releaseId, lineId);
    return this.http.delete(`${this.base}/${releaseId}/lines/${lineId}`);
  }

  checkBalance(releaseId: number): Observable<ReleaseBalanceCheck> {
    if (USE_MOCKS) return mockCheckBalance(releaseId);
    return this.http.get<ReleaseBalanceCheck>(`${this.base}/${releaseId}/balance`);
  }

  // Job polling for async confirm
  getJob(jobId: string): Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }> {
    if (USE_MOCKS) return mockGetJob(jobId);
    return this.http.get<{ readonly jobId: string; readonly status: string; readonly message?: string }>(`${this.config.baseUrl}/jobs/${jobId}`);
  }
}
