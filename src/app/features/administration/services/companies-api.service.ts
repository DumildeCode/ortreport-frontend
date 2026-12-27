import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import { AdminCompany, parseCompanyList } from '../models/admin.model';

export interface CreateCompanyRequest {
  readonly name: string;
  readonly socialName?: string;
  readonly nif?: string;
  readonly email?: string;
  readonly telephone?: string;
  readonly province?: string;
  readonly municipality?: string;
  readonly companyStatus?: string;
}

@Injectable({ providedIn: 'root' })
export class CompaniesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/companies`; }

  list(): Observable<readonly AdminCompany[]> {
    return this.http.get<unknown>(this.base).pipe(map((b) => parseCompanyList(b)));
  }

  getById(id: number): Observable<AdminCompany> {
    return this.http.get<AdminCompany>(`${this.base}/${id}`);
  }

  create(payload: CreateCompanyRequest): Observable<unknown> {
    return this.http.post<unknown>(this.base, payload);
  }

  update(id: number, payload: Partial<CreateCompanyRequest>): Observable<unknown> {
    return this.http.put<unknown>(`${this.base}/${id}`, payload);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${this.base}/${id}`);
  }
}
