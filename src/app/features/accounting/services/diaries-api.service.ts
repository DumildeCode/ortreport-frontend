import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, throwError } from 'rxjs';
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

export interface CreateDiaryAccountRequest {
  readonly idDiary: number;
  readonly idAccount: number;
}

@Injectable({ providedIn: 'root' })
export class DiariesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/diaries`; }
  private get diaryAccountsBase(): string { return `${this.config.baseUrl}/diary-accounts`; }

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

  /** Contas associadas a um diário (filtra a lista de /diary-accounts pelo diário). */
  listAccounts(diaryId: number): Observable<readonly DiaryAccount[]> {
    if (USE_MOCKS) return of([] as readonly DiaryAccount[]).pipe(delay(MOCK_NETWORK_DELAY_MS));
    return this.http.get<readonly DiaryAccount[]>(this.diaryAccountsBase).pipe(
      map((rows) => rows.filter((row) => row.idDiary === diaryId)),
    );
  }

  addAccount(payload: CreateDiaryAccountRequest): Observable<DiaryAccount> {
    if (USE_MOCKS) return throwError(() => new Error('Associação de contas a diários não disponível em modo mock'));
    return this.http.post<DiaryAccount>(this.diaryAccountsBase, payload);
  }

  removeAccount(id: number): Observable<unknown> {
    if (USE_MOCKS) return throwError(() => new Error('Remoção de conta de diário não disponível em modo mock'));
    return this.http.delete(`${this.diaryAccountsBase}/${id}`);
  }
}
