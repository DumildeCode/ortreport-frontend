import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { CreateExerciseRequest, Exercise, UpdateExerciseRequest } from '../models/exercise.model';
import {
  USE_MOCKS,
  mockCloseExercise,
  mockCreateExercise,
  mockDeleteExercise,
  mockGetExerciseById,
  mockListExercises,
  mockUpdateExercise,
} from '../mocks/mock-accounting.service';

@Injectable({ providedIn: 'root' })
export class ExercisesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/exercicies`; }

  list(): Observable<readonly Exercise[]> {
    if (USE_MOCKS) return mockListExercises();
    return this.http.get<readonly Exercise[]>(this.base);
  }

  getById(id: number): Observable<Exercise> {
    if (USE_MOCKS) return mockGetExerciseById(id);
    return this.http.get<Exercise>(`${this.base}/${id}`);
  }

  create(payload: CreateExerciseRequest): Observable<Exercise> {
    if (USE_MOCKS) return mockCreateExercise(payload);
    return this.http.post<Exercise>(this.base, payload);
  }

  update(id: number, payload: UpdateExerciseRequest): Observable<Exercise> {
    if (USE_MOCKS) return mockUpdateExercise(id, payload);
    return this.http.put<Exercise>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteExercise(id);
    return this.http.delete(`${this.base}/${id}`);
  }

  close(id: number): Observable<{ readonly message: string }> {
    if (USE_MOCKS) return mockCloseExercise(id);
    return this.http.post<{ readonly message: string }>(`${this.base}/${id}/close`, {});
  }
}
