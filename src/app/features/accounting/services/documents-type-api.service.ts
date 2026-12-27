import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { CreateDocumentTypeRequest, DocumentType, UpdateDocumentTypeRequest } from '../models/document-type.model';
import {
  USE_MOCKS,
  mockCreateDocumentType,
  mockDeleteDocumentType,
  mockGetDocumentTypeById,
  mockListDocumentTypes,
  mockUpdateDocumentType,
} from '../mocks/mock-accounting.service';

@Injectable({ providedIn: 'root' })
export class DocumentsTypeApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/documents-type`; }

  list(): Observable<readonly DocumentType[]> {
    if (USE_MOCKS) return mockListDocumentTypes();
    return this.http.get<readonly DocumentType[]>(this.base);
  }

  getById(id: number): Observable<DocumentType> {
    if (USE_MOCKS) return mockGetDocumentTypeById(id);
    return this.http.get<DocumentType>(`${this.base}/${id}`);
  }

  create(payload: CreateDocumentTypeRequest): Observable<DocumentType> {
    if (USE_MOCKS) return mockCreateDocumentType(payload);
    return this.http.post<DocumentType>(this.base, payload);
  }

  update(id: number, payload: UpdateDocumentTypeRequest): Observable<DocumentType> {
    if (USE_MOCKS) return mockUpdateDocumentType(id, payload);
    return this.http.put<DocumentType>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteDocumentType(id);
    return this.http.delete(`${this.base}/${id}`);
  }
}
