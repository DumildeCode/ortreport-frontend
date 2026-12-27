import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { AiAccountSearchResult, AiClassifyError, AiClassifyRequest, AiClassifySuccess } from '../models/ia.model';
import { USE_MOCKS } from '../mocks/mock-accounting.service';
import { mockClassify, mockClassifyEmbedding, mockSearchAccounts } from '../mocks/ia-mocks';

type ClassifyResponse = AiClassifySuccess | AiClassifyError;

@Injectable({ providedIn: 'root' })
export class AccountingIaService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  classify(payload: AiClassifyRequest): Observable<ClassifyResponse> {
    if (USE_MOCKS) return mockClassify(payload) as unknown as Observable<ClassifyResponse>;
    return this.http.post<ClassifyResponse>(`${this.config.baseUrl}/ia/classification/classify`, payload).pipe(
      catchError((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Falha na classificação';
        const fallback: AiClassifyError = {
          query: payload.descricao,
          erro: 'modelo_indisponivel',
          mensagem: message,
          responseTime: '0.00s',
        };
        return of(fallback);
      }),
    );
  }

  classifyEmbedding(payload: AiClassifyRequest & { readonly top?: number }): Observable<readonly AiAccountSearchResult[]> {
    if (USE_MOCKS) return mockClassifyEmbedding(payload) as unknown as Observable<readonly AiAccountSearchResult[]>;
    return this.http
      .post<{ readonly results: readonly AiAccountSearchResult[] }>(`${this.config.baseUrl}/ia/classification/classify-embedding`, payload)
      .pipe(map((res) => res.results ?? []));
  }

  searchAccounts(q: string, limit = 10): Observable<readonly AiAccountSearchResult[]> {
    if (USE_MOCKS) return mockSearchAccounts(q, limit);
    return this.http.get<{ readonly results: readonly AiAccountSearchResult[] }>(`${this.config.baseUrl}/ia/accounts/search`, {
      params: { q, limit } as unknown as Record<string, string>,
    }).pipe(map((res) => (res as unknown as { readonly results: readonly AiAccountSearchResult[] }).results ?? []));
  }

  getAccountDetail(code: string): Observable<unknown> {
    return this.http.get(`${this.config.baseUrl}/ia/accounts/${encodeURIComponent(code)}`);
  }
}
