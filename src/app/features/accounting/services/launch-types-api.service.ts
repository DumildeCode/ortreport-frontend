import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { CreateLaunchTypeRequest, LaunchType, UpdateLaunchTypeRequest } from '../models/launch-type.model';
import {
  USE_MOCKS,
  mockCreateLaunchType,
  mockDeleteLaunchType,
  mockGetLaunchTypeById,
  mockListLaunchTypes,
  mockUpdateLaunchType,
} from '../mocks/mock-accounting.service';

@Injectable({ providedIn: 'root' })
export class LaunchTypesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/launch-type`; }

  list(): Observable<readonly LaunchType[]> {
    if (USE_MOCKS) return mockListLaunchTypes();
    return this.http.get<readonly LaunchType[]>(this.base);
  }

  getById(id: number): Observable<LaunchType> {
    if (USE_MOCKS) return mockGetLaunchTypeById(id);
    return this.http.get<LaunchType>(`${this.base}/${id}`);
  }

  create(payload: CreateLaunchTypeRequest): Observable<LaunchType> {
    if (USE_MOCKS) return mockCreateLaunchType(payload);
    return this.http.post<LaunchType>(this.base, payload);
  }

  update(id: number, payload: UpdateLaunchTypeRequest): Observable<LaunchType> {
    if (USE_MOCKS) return mockUpdateLaunchType(id, payload);
    return this.http.put<LaunchType>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteLaunchType(id);
    return this.http.delete(`${this.base}/${id}`);
  }
}
