import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { CreateDiaryRequest, Diary, DiaryAccount, UpdateDiaryRequest } from '../models/diary.model';
import {
  MOCK_NETWORK_DELAY_MS,
  USE_MOCKS,
  mockCreateDiary,
  mockDeleteDiary,
  mockGetDiaryById,
  mockListDiaries,
  mockUpdateDiary,
} from '../mocks/mock-accounting.service';

@Injectable({ providedIn: 'root' })
export class DiariesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/diaries`; }

  list(): Observable<readonly Diary[]> {
    if (USE_MOCKS) return mockListDiaries();
    return this.http.get<readonly Diary[]>(this.base);
  }

  getById(id: number): Observable<Diary> {
    if (USE_MOCKS) return mockGetDiaryById(id);
    return this.http.get<Diary>(`${this.base}/${id}`);
  }

  create(payload: CreateDiaryRequest): Observable<Diary> {
    if (USE_MOCKS) return mockCreateDiary(payload);
    return this.http.post<Diary>(this.base, payload);
  }

  update(id: number, payload: UpdateDiaryRequest): Observable<Diary> {
    if (USE_MOCKS) return mockUpdateDiary(id, payload);
    return this.http.put<Diary>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteDiary(id);
    return this.http.delete(`${this.base}/${id}`);
  }

  // DiaryAccounts sub-resource — quando backend expõe
  listAccounts(diaryId: number): Observable<readonly DiaryAccount[]> {
    if (USE_MOCKS) return of([] as readonly DiaryAccount[]).pipe(delay(MOCK_NETWORK_DELAY_MS));
    return this.http.get<readonly DiaryAccount[]>(`${this.config.baseUrl}/diary-accounts`, { params: { idDiary: diaryId } as unknown as Record<string, string> });
  }
}
