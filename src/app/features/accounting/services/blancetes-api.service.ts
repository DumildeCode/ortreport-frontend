import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { Blancete, BlanceteEquilibrium, GenerateBlanceteRequest } from '../models/blancete.model';
import { USE_MOCKS } from '../mocks/mock-accounting.service';
import {
  mockCheckEquilibrium,
  mockGenerateBlancete,
  mockGetBlanceteById,
  mockListBlancetes,
  mockMakeDefinitive,
} from '../mocks/blancetes-mocks';

@Injectable({ providedIn: 'root' })
export class BlancetesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/blancetes`; }

  list(): Observable<readonly Blancete[]> {
    if (USE_MOCKS) return mockListBlancetes();
    return this.http.get<readonly Blancete[]>(this.base);
  }

  getById(id: number): Observable<Blancete> {
    if (USE_MOCKS) return mockGetBlanceteById(id);
    return this.http.get<Blancete>(`${this.base}/${id}`);
  }

  generate(payload: GenerateBlanceteRequest): Observable<{ readonly jobId: string; readonly status: string; readonly link: string }> {
    if (USE_MOCKS) return mockGenerateBlancete(payload);
    return this.http.post<{ readonly jobId: string; readonly status: string; readonly link: string }>(`${this.base}/generate`, payload);
  }

  makeDefinitive(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockMakeDefinitive(id);
    return this.http.post(`${this.base}/${id}/make-definitive`, {});
  }

  checkEquilibrium(id: number): Observable<BlanceteEquilibrium> {
    if (USE_MOCKS) return mockCheckEquilibrium(id);
    return this.http.get<BlanceteEquilibrium>(`${this.base}/${id}/equilibrium`);
  }
}
