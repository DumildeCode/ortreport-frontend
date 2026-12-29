import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { ChartOfAccounts, CreateChartOfAccountsRequest, UpdateChartOfAccountsRequest } from '../models/chart-of-accounts.model';
import {
  USE_MOCKS,
  mockCreateChart,
  mockDeleteChart,
  mockGetChartById,
  mockListCharts,
  mockSelectChart,
  mockUpdateChart,
} from '../mocks/mock-accounting.service';

@Injectable({ providedIn: 'root' })
export class ChartOfAccountsApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/chart-of-accounts`; }

  list(): Observable<readonly ChartOfAccounts[]> {
    if (USE_MOCKS) return mockListCharts();
    return this.http.get<readonly ChartOfAccounts[]>(this.base);
  }

  getById(id: number): Observable<ChartOfAccounts> {
    if (USE_MOCKS) return mockGetChartById(id);
    return this.http.get<ChartOfAccounts>(`${this.base}/${id}`);
  }

  create(payload: CreateChartOfAccountsRequest): Observable<ChartOfAccounts> {
    if (USE_MOCKS) return mockCreateChart(payload);
    return this.http.post<ChartOfAccounts>(this.base, payload);
  }

  update(id: number, payload: UpdateChartOfAccountsRequest): Observable<ChartOfAccounts> {
    if (USE_MOCKS) return mockUpdateChart(id, payload);
    return this.http.put<ChartOfAccounts>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteChart(id);
    return this.http.delete(`${this.base}/${id}`);
  }

  select(id: number): Observable<ChartOfAccounts> {
    if (USE_MOCKS) return mockSelectChart(id);
    // O backend não expõe /select; a selecção persiste-se via PUT com selected=1.
    return this.http.put<ChartOfAccounts>(`${this.base}/${id}`, { selected: 1 });
  }
}
