import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type {
  Blancete,
  BlanceteEquilibrium,
  BlancetesType,
  CreateBlancetesTypeRequest,
  GenerateBlanceteRequest,
  GenerateBlanceteResponse,
  UpdateBlancetesTypeRequest,
} from '../models/blancete.model';
import { USE_MOCKS } from '../mocks/mock-accounting.service';
import {
  mockCheckEquilibrium,
  mockGenerateBlancete,
  mockGetBlanceteById,
  mockListBlancetes,
  mockListBlancetesTypes,
  mockMakeDefinitive,
} from '../mocks/blancetes-mocks';

export interface BlanceteListFilter {
  readonly idCompany?: number;
  readonly idBlancetesType?: number;
}

@Injectable({ providedIn: 'root' })
export class BlancetesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/blancetes`; }
  private get typesBase(): string { return `${this.config.baseUrl}/blancetes-type`; }

  list(filter: BlanceteListFilter = {}): Observable<readonly Blancete[]> {
    if (USE_MOCKS) return mockListBlancetes();
    let params = new HttpParams();
    if (filter.idCompany !== undefined) params = params.set('idCompany', filter.idCompany);
    if (filter.idBlancetesType !== undefined) params = params.set('idBlancetesType', filter.idBlancetesType);
    return this.http.get<readonly Blancete[]>(this.base, { params });
  }

  getById(id: number): Observable<Blancete> {
    if (USE_MOCKS) return mockGetBlanceteById(id);
    return this.http.get<Blancete>(`${this.base}/${id}`);
  }

  generate(payload: GenerateBlanceteRequest): Observable<GenerateBlanceteResponse> {
    if (USE_MOCKS) return mockGenerateBlancete(payload);
    return this.http.post<GenerateBlanceteResponse>(`${this.base}/generate`, payload);
  }

  makeDefinitive(id: number): Observable<Blancete> {
    if (USE_MOCKS) return mockMakeDefinitive(id);
    return this.http.post<Blancete>(`${this.base}/${id}/make-definitive`, {});
  }

  checkEquilibrium(id: number): Observable<BlanceteEquilibrium> {
    if (USE_MOCKS) return mockCheckEquilibrium(id);
    return this.http.get<BlanceteEquilibrium>(`${this.base}/${id}/equilibrium`);
  }

  // ── Tipos de Balancete (/api/blancetes-type) ─────────────────────────────
  listTypes(): Observable<readonly BlancetesType[]> {
    if (USE_MOCKS) return mockListBlancetesTypes();
    return this.http.get<readonly BlancetesType[]>(this.typesBase);
  }

  createType(payload: CreateBlancetesTypeRequest): Observable<BlancetesType> {
    if (USE_MOCKS) return throwError(() => new Error('Criação de tipo de balancete não disponível em modo mock'));
    return this.http.post<BlancetesType>(this.typesBase, payload);
  }

  updateType(id: number, payload: UpdateBlancetesTypeRequest): Observable<BlancetesType> {
    if (USE_MOCKS) return throwError(() => new Error('Actualização de tipo de balancete não disponível em modo mock'));
    return this.http.put<BlancetesType>(`${this.typesBase}/${id}`, payload);
  }

  deleteType(id: number): Observable<unknown> {
    if (USE_MOCKS) return throwError(() => new Error('Remoção de tipo de balancete não disponível em modo mock'));
    return this.http.delete(`${this.typesBase}/${id}`);
  }
}
