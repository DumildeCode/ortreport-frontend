import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { BackendAccount, CreateAccountRequest, UpdateAccountRequest } from '../models/account-backend.model';
import {
  USE_MOCKS,
  mockCreateAccount,
  mockDeleteAccount,
  mockGetAccountById,
  mockListAccounts,
  mockSearchAccounts,
  mockUpdateAccount,
} from '../mocks/mock-accounting.service';

@Injectable({ providedIn: 'root' })
export class AccountsApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  private get base(): string {
    return `${this.config.baseUrl}/accounts`;
  }

  list(): Observable<readonly BackendAccount[]> {
    if (USE_MOCKS) return mockListAccounts();
    return this.http.get<readonly BackendAccount[]>(this.base);
  }

  getById(id: number): Observable<BackendAccount> {
    if (USE_MOCKS) return mockGetAccountById(id);
    return this.http.get<BackendAccount>(`${this.base}/${id}`);
  }

  create(payload: CreateAccountRequest): Observable<BackendAccount> {
    if (USE_MOCKS) return mockCreateAccount(payload);
    return this.http.post<BackendAccount>(this.base, payload);
  }

  update(id: number, payload: UpdateAccountRequest): Observable<BackendAccount> {
    if (USE_MOCKS) return mockUpdateAccount(id, payload);
    return this.http.put<BackendAccount>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteAccount(id);
    return this.http.delete(`${this.base}/${id}`);
  }

  search(query: string): Observable<readonly BackendAccount[]> {
    if (USE_MOCKS) return mockSearchAccounts(query);
    const params = new HttpParams().set('q', query);
    return this.http.get<readonly BackendAccount[]>(`${this.base}/search`, { params });
  }
}
