/**
 * MockAccountingService — simula a API de Contabilidade em memória.
 *
 * - Todos os métodos retornam Observable com delay artificial (simula rede).
 * - Respeita exactamente os tipos backend (sem campos inventados).
 * - Pode ser usado pelos services existentes quando USE_MOCKS=true,
 *   ou directamente em testes/storybook.
 *
 * Uso nos services reais (exemplo):
 *   list(): Observable<readonly ChartOfAccounts[]> {
 *     if (USE_MOCKS) return mockListCharts();
 *     return this.http.get<readonly ChartOfAccounts[]>(this.base);
 *   }
 */

import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import type { BackendAccount, CreateAccountRequest, UpdateAccountRequest } from '../models/account-backend.model';
import type { ChartOfAccounts, CreateChartOfAccountsRequest, UpdateChartOfAccountsRequest } from '../models/chart-of-accounts.model';
import type { CreateDiaryRequest, Diary, UpdateDiaryRequest } from '../models/diary.model';
import type { CreateDocumentTypeRequest, DocumentType, UpdateDocumentTypeRequest } from '../models/document-type.model';
import type { CreateExerciseRequest, Exercise, UpdateExerciseRequest } from '../models/exercise.model';
import type { CreateLaunchTypeRequest, LaunchType, UpdateLaunchTypeRequest } from '../models/launch-type.model';
import {
  MOCK_ACCOUNTS,
  MOCK_CHARTS,
  MOCK_DIARIES,
  MOCK_DOCUMENT_TYPES,
  MOCK_EXERCISES,
  MOCK_LAUNCH_TYPES,
} from './accounting-mocks';

// ---------------------------------------------------------------------------
// Flag global — activar/desactivar mocks
// ---------------------------------------------------------------------------

/** Quando true, os services devem delegar para as funções mock em vez de HttpClient. */
export const USE_MOCKS = false;

/** Delay artificial em ms para simular latência de rede. Ajuste livre. */
export const MOCK_NETWORK_DELAY_MS = 450;

// ---------------------------------------------------------------------------
// Helpers genéricos (tipados, sem any)
// ---------------------------------------------------------------------------

function withDelay<T>(data: T, ms: number = MOCK_NETWORK_DELAY_MS): Observable<T> {
  return of(data).pipe(delay(ms));
}

function notFoundError(entity: string, id: number): Observable<never> {
  return throwError(() => new Error(`${entity} com id=${id} não encontrado (mock)`)).pipe(
    delay(MOCK_NETWORK_DELAY_MS),
  );
}

function nowIso(): string {
  return new Date().toISOString();
}

function nextId<T extends { readonly id: number }>(items: readonly T[]): number {
  if (items.length === 0) return 1;
  return Math.max(...items.map((i) => i.id)) + 1;
}

// ---------------------------------------------------------------------------
// Plano de Contas
// ---------------------------------------------------------------------------

export function mockListCharts(): Observable<readonly ChartOfAccounts[]> {
  return withDelay(MOCK_CHARTS);
}

export function mockGetChartById(id: number): Observable<ChartOfAccounts> {
  const found = MOCK_CHARTS.find((c) => c.id === id);
  if (!found) return notFoundError('Plano de Contas', id);
  return withDelay(found);
}

export function mockCreateChart(payload: CreateChartOfAccountsRequest): Observable<ChartOfAccounts> {
  const created: ChartOfAccounts = {
    id: nextId(MOCK_CHARTS),
    name: payload.name,
    description: payload.description ?? null,
    status: 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    idCompany: payload.idCompany ?? 1,
    createdBy: 'mock@ort.local',
    updatedBy: null,
    selected: 0,
  };
  return withDelay(created);
}

export function mockUpdateChart(id: number, payload: UpdateChartOfAccountsRequest): Observable<ChartOfAccounts> {
  const existing = MOCK_CHARTS.find((c) => c.id === id);
  if (!existing) return notFoundError('Plano de Contas', id);
  const updated: ChartOfAccounts = {
    ...existing,
    name: payload.name ?? existing.name,
    description: payload.description !== undefined ? (payload.description ?? null) : existing.description,
    selected: payload.selected ?? existing.selected,
    updatedAt: nowIso(),
    updatedBy: 'mock@ort.local',
  };
  return withDelay(updated);
}

export function mockDeleteChart(id: number): Observable<unknown> {
  const exists = MOCK_CHARTS.some((c) => c.id === id);
  if (!exists) return notFoundError('Plano de Contas', id);
  return withDelay({ success: true });
}

export function mockSelectChart(id: number): Observable<ChartOfAccounts> {
  const found = MOCK_CHARTS.find((c) => c.id === id);
  if (!found) return notFoundError('Plano de Contas', id);
  return withDelay({ ...found, selected: 1, updatedAt: nowIso(), updatedBy: 'mock@ort.local' });
}

// ---------------------------------------------------------------------------
// Contas (BackendAccount)
// ---------------------------------------------------------------------------

export function mockListAccounts(): Observable<readonly BackendAccount[]> {
  return withDelay(MOCK_ACCOUNTS);
}

export function mockGetAccountById(id: number): Observable<BackendAccount> {
  const found = MOCK_ACCOUNTS.find((a) => a.id === id);
  if (!found) return notFoundError('Conta', id);
  return withDelay(found);
}

export function mockCreateAccount(payload: CreateAccountRequest): Observable<BackendAccount> {
  const created: BackendAccount = {
    id: nextId(MOCK_ACCOUNTS),
    code: payload.code,
    name: payload.name,
    status: 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    classNumber: payload.classNumber ?? payload.code.charAt(0) ?? null,
    type: payload.type ?? null,
    normalBalance: payload.normalBalance ?? null,
    creditRule: payload.creditRule ?? null,
    debitRule: payload.debitRule ?? null,
    whenToDebit: payload.whenToDebit ?? null,
    whenToCredit: payload.whenToCredit ?? null,
    typicalCounterpartsDebit: payload.typicalCounterpartsDebit ?? null,
    typicalCounterpartsCredit: payload.typicalCounterpartsCredit ?? null,
    mainExamples: payload.mainExamples ?? null,
    idChartOfAccount: payload.idChartOfAccount ?? 1,
    createdBy: 'mock@ort.local',
    updatedBy: null,
  };
  return withDelay(created);
}

export function mockUpdateAccount(id: number, payload: UpdateAccountRequest): Observable<BackendAccount> {
  const existing = MOCK_ACCOUNTS.find((a) => a.id === id);
  if (!existing) return notFoundError('Conta', id);
  const updated: BackendAccount = {
    ...existing,
    code: payload.code ?? existing.code,
    name: payload.name ?? existing.name,
    classNumber: payload.classNumber ?? existing.classNumber,
    type: payload.type ?? existing.type,
    normalBalance: payload.normalBalance ?? existing.normalBalance,
    creditRule: payload.creditRule ?? existing.creditRule,
    debitRule: payload.debitRule ?? existing.debitRule,
    whenToDebit: payload.whenToDebit ?? existing.whenToDebit,
    whenToCredit: payload.whenToCredit ?? existing.whenToCredit,
    typicalCounterpartsDebit: payload.typicalCounterpartsDebit ?? existing.typicalCounterpartsDebit,
    typicalCounterpartsCredit: payload.typicalCounterpartsCredit ?? existing.typicalCounterpartsCredit,
    mainExamples: payload.mainExamples ?? existing.mainExamples,
    updatedAt: nowIso(),
    updatedBy: 'mock@ort.local',
  };
  return withDelay(updated);
}

export function mockDeleteAccount(id: number): Observable<unknown> {
  const exists = MOCK_ACCOUNTS.some((a) => a.id === id);
  if (!exists) return notFoundError('Conta', id);
  return withDelay({ success: true });
}

export function mockSearchAccounts(query: string): Observable<readonly BackendAccount[]> {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return withDelay(MOCK_ACCOUNTS);
  const filtered = MOCK_ACCOUNTS.filter(
    (a) => a.code.toLowerCase().includes(q) || a.name.toLowerCase().includes(q),
  );
  return withDelay(filtered);
}

// ---------------------------------------------------------------------------
// Exercícios
// ---------------------------------------------------------------------------

export function mockListExercises(): Observable<readonly Exercise[]> {
  return withDelay(MOCK_EXERCISES);
}

export function mockGetExerciseById(id: number): Observable<Exercise> {
  const found = MOCK_EXERCISES.find((e) => e.id === id);
  if (!found) return notFoundError('Exercício', id);
  return withDelay(found);
}

export function mockCreateExercise(payload: CreateExerciseRequest): Observable<Exercise> {
  const created: Exercise = {
    id: nextId(MOCK_EXERCISES),
    name: payload.name,
    description: payload.description ?? null,
    status: 'OPEN',
    createdAt: nowIso(),
    updatedAt: nowIso(),
    idCompany: 1,
    code: payload.code ?? `EX-${String(payload.fiscalYear)}`,
    startDate: payload.startDate,
    endDate: payload.endDate,
    closingDate: null,
    createdBy: 'mock@ort.local',
    updatedBy: null,
    fiscalYear: payload.fiscalYear,
    selected: 0,
    allowsReleases: 1,
    isActive: 1,
    idUser: 1,
  };
  return withDelay(created);
}

export function mockUpdateExercise(id: number, payload: UpdateExerciseRequest): Observable<Exercise> {
  const existing = MOCK_EXERCISES.find((e) => e.id === id);
  if (!existing) return notFoundError('Exercício', id);
  const updated: Exercise = {
    ...existing,
    name: payload.name ?? existing.name,
    description: payload.description !== undefined ? (payload.description ?? null) : existing.description,
    code: payload.code ?? existing.code,
    startDate: payload.startDate ?? existing.startDate,
    endDate: payload.endDate ?? existing.endDate,
    fiscalYear: payload.fiscalYear ?? existing.fiscalYear,
    allowsReleases: payload.allowsReleases ?? existing.allowsReleases,
    isActive: payload.isActive ?? existing.isActive,
    updatedAt: nowIso(),
    updatedBy: 'mock@ort.local',
  };
  return withDelay(updated);
}

export function mockDeleteExercise(id: number): Observable<unknown> {
  const exists = MOCK_EXERCISES.some((e) => e.id === id);
  if (!exists) return notFoundError('Exercício', id);
  return withDelay({ success: true });
}

export function mockCloseExercise(id: number): Observable<{ readonly message: string }> {
  const found = MOCK_EXERCISES.find((e) => e.id === id);
  if (!found) return notFoundError('Exercício', id) as unknown as Observable<{ readonly message: string }>;
  if (found.status === 'CLOSED') {
    return throwError(() => new Error(`Exercício ${found.fiscalYear} já se encontra fechado`)).pipe(
      delay(MOCK_NETWORK_DELAY_MS),
    );
  }
  return withDelay({ message: `Exercício ${found.fiscalYear} encerrado com sucesso (mock)` });
}

// ---------------------------------------------------------------------------
// Diários
// ---------------------------------------------------------------------------

export function mockListDiaries(): Observable<readonly Diary[]> {
  return withDelay(MOCK_DIARIES);
}

export function mockGetDiaryById(id: number): Observable<Diary> {
  const found = MOCK_DIARIES.find((d) => d.id === id);
  if (!found) return notFoundError('Diário', id);
  return withDelay(found);
}

export function mockCreateDiary(payload: CreateDiaryRequest): Observable<Diary> {
  const created: Diary = {
    id: nextId(MOCK_DIARIES),
    name: payload.name,
    description: payload.description ?? null,
    status: 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    createdBy: 'mock@ort.local',
    updatedBy: null,
    idUser: payload.idUser ?? 1,
  };
  return withDelay(created);
}

export function mockUpdateDiary(id: number, payload: UpdateDiaryRequest): Observable<Diary> {
  const existing = MOCK_DIARIES.find((d) => d.id === id);
  if (!existing) return notFoundError('Diário', id);
  const updated: Diary = {
    ...existing,
    name: payload.name ?? existing.name,
    description: payload.description !== undefined ? (payload.description ?? null) : existing.description,
    updatedAt: nowIso(),
    updatedBy: 'mock@ort.local',
  };
  return withDelay(updated);
}

export function mockDeleteDiary(id: number): Observable<unknown> {
  const exists = MOCK_DIARIES.some((d) => d.id === id);
  if (!exists) return notFoundError('Diário', id);
  return withDelay({ success: true });
}

// ---------------------------------------------------------------------------
// Tipos de Documento
// ---------------------------------------------------------------------------

export function mockListDocumentTypes(): Observable<readonly DocumentType[]> {
  return withDelay(MOCK_DOCUMENT_TYPES);
}

export function mockGetDocumentTypeById(id: number): Observable<DocumentType> {
  const found = MOCK_DOCUMENT_TYPES.find((d) => d.id === id);
  if (!found) return notFoundError('Tipo de Documento', id);
  return withDelay(found);
}

export function mockCreateDocumentType(payload: CreateDocumentTypeRequest): Observable<DocumentType> {
  const created: DocumentType = {
    id: nextId(MOCK_DOCUMENT_TYPES),
    name: payload.name,
    description: payload.description ?? null,
    status: 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    createdBy: 'mock@ort.local',
    updatedBy: null,
    idUser: payload.idUser ?? 1,
  };
  return withDelay(created);
}

export function mockUpdateDocumentType(id: number, payload: UpdateDocumentTypeRequest): Observable<DocumentType> {
  const existing = MOCK_DOCUMENT_TYPES.find((d) => d.id === id);
  if (!existing) return notFoundError('Tipo de Documento', id);
  const updated: DocumentType = {
    ...existing,
    name: payload.name ?? existing.name,
    description: payload.description !== undefined ? (payload.description ?? null) : existing.description,
    updatedAt: nowIso(),
    updatedBy: 'mock@ort.local',
  };
  return withDelay(updated);
}

export function mockDeleteDocumentType(id: number): Observable<unknown> {
  const exists = MOCK_DOCUMENT_TYPES.some((d) => d.id === id);
  if (!exists) return notFoundError('Tipo de Documento', id);
  return withDelay({ success: true });
}

// ---------------------------------------------------------------------------
// Tipos de Movimento
// ---------------------------------------------------------------------------

export function mockListLaunchTypes(): Observable<readonly LaunchType[]> {
  return withDelay(MOCK_LAUNCH_TYPES);
}

export function mockGetLaunchTypeById(id: number): Observable<LaunchType> {
  const found = MOCK_LAUNCH_TYPES.find((l) => l.id === id);
  if (!found) return notFoundError('Tipo de Movimento', id);
  return withDelay(found);
}

export function mockCreateLaunchType(payload: CreateLaunchTypeRequest): Observable<LaunchType> {
  const created: LaunchType = {
    id: nextId(MOCK_LAUNCH_TYPES),
    name: payload.name,
    description: payload.description ?? null,
    status: 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    createdBy: 'mock@ort.local',
    updatedBy: null,
    idUser: payload.idUser ?? 1,
  };
  return withDelay(created);
}

export function mockUpdateLaunchType(id: number, payload: UpdateLaunchTypeRequest): Observable<LaunchType> {
  const existing = MOCK_LAUNCH_TYPES.find((l) => l.id === id);
  if (!existing) return notFoundError('Tipo de Movimento', id);
  const updated: LaunchType = {
    ...existing,
    name: payload.name ?? existing.name,
    description: payload.description !== undefined ? (payload.description ?? null) : existing.description,
    updatedAt: nowIso(),
    updatedBy: 'mock@ort.local',
  };
  return withDelay(updated);
}

export function mockDeleteLaunchType(id: number): Observable<unknown> {
  // Regra backend: tipos sistema (id 2 OPENING, 3 CLOSING) não podem ser eliminados
  if (id === 2 || id === 3) {
    return throwError(() => new Error('Tipos de sistema OPENING/CLOSING não podem ser eliminados (mock)')).pipe(
      delay(MOCK_NETWORK_DELAY_MS),
    );
  }
  const exists = MOCK_LAUNCH_TYPES.some((l) => l.id === id);
  if (!exists) return notFoundError('Tipo de Movimento', id);
  return withDelay({ success: true });
}

// ---------------------------------------------------------------------------
// Service agregador (injecável) — alternativa às funções livres acima
// ---------------------------------------------------------------------------

@Injectable({ providedIn: 'root' })
export class MockAccountingService {
  // Plano de Contas
  readonly listCharts = mockListCharts;
  readonly getChartById = mockGetChartById;
  readonly createChart = mockCreateChart;
  readonly updateChart = mockUpdateChart;
  readonly deleteChart = mockDeleteChart;
  readonly selectChart = mockSelectChart;

  // Contas
  readonly listAccounts = mockListAccounts;
  readonly getAccountById = mockGetAccountById;
  readonly createAccount = mockCreateAccount;
  readonly updateAccount = mockUpdateAccount;
  readonly deleteAccount = mockDeleteAccount;
  readonly searchAccounts = mockSearchAccounts;

  // Exercícios
  readonly listExercises = mockListExercises;
  readonly getExerciseById = mockGetExerciseById;
  readonly createExercise = mockCreateExercise;
  readonly updateExercise = mockUpdateExercise;
  readonly deleteExercise = mockDeleteExercise;
  readonly closeExercise = mockCloseExercise;

  // Diários
  readonly listDiaries = mockListDiaries;
  readonly getDiaryById = mockGetDiaryById;
  readonly createDiary = mockCreateDiary;
  readonly updateDiary = mockUpdateDiary;
  readonly deleteDiary = mockDeleteDiary;

  // Tipos de Documento
  readonly listDocumentTypes = mockListDocumentTypes;
  readonly getDocumentTypeById = mockGetDocumentTypeById;
  readonly createDocumentType = mockCreateDocumentType;
  readonly updateDocumentType = mockUpdateDocumentType;
  readonly deleteDocumentType = mockDeleteDocumentType;

  // Tipos de Movimento
  readonly listLaunchTypes = mockListLaunchTypes;
  readonly getLaunchTypeById = mockGetLaunchTypeById;
  readonly createLaunchType = mockCreateLaunchType;
  readonly updateLaunchType = mockUpdateLaunchType;
  readonly deleteLaunchType = mockDeleteLaunchType;
}
