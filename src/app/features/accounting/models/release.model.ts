import type { ReleaseStatus } from './accounting.types';

export interface Release {
  readonly id: number;
  readonly number: string;
  readonly description: string | null;
  readonly status: number;
  readonly statusLabel: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly documentDate: string;
  readonly idLaunchType: number;
  readonly idExercicie: number;
  readonly idUser: number;
  readonly idDocumentsType: number;
  readonly documentNumber: string | null;
  readonly idDiary: number;
  readonly createdBy: string | null;
  readonly confirmedBy: string | null;
  readonly confirmedAt: string | null;
  readonly annulledBy: string | null;
  readonly annulledAt: string | null;
  readonly totalDebit: number;
  readonly totalCredit: number;
  readonly lines: readonly ReleaseLine[];
}

export interface ReleaseLine {
  readonly id: number;
  readonly idRelease: number;
  readonly idAccount: number;
  readonly accountCode: string;
  readonly accountName: string;
  readonly description: string | null;
  readonly status: number;
  readonly debit: number;
  readonly credit: number;
  readonly coin: string | null;
  readonly exchangeRate: number | null;
  readonly originalCurrencyValue: number | null;
  readonly createdBy: string | null;
  readonly createdAt: string;
}

export interface CreateReleaseRequest {
  readonly description?: string;
  readonly documentDate: string;
  readonly idLaunchType: number;
  readonly idExercicie: number;
  readonly idDocumentsType: number;
  readonly documentNumber?: string;
  readonly idDiary: number;
}

export interface UpdateReleaseRequest {
  readonly description?: string;
  readonly documentDate?: string;
  readonly idLaunchType?: number;
  readonly idDocumentsType?: number;
  readonly documentNumber?: string;
  readonly idDiary?: number;
}

export interface AnnulReleaseRequest {
  readonly reason: string;
}

export interface CreateReleaseLineRequest {
  readonly idRelease: number;
  readonly idAccount: number;
  readonly description?: string;
  readonly debit?: number;
  readonly credit?: number;
  readonly coin?: string;
  readonly exchangeRate?: number;
  readonly originalCurrencyValue?: number;
}

export interface UpdateReleaseLineRequest {
  readonly idAccount?: number;
  readonly description?: string;
  readonly debit?: number;
  readonly credit?: number;
  readonly coin?: string;
  readonly exchangeRate?: number;
  readonly originalCurrencyValue?: number;
}

export interface ReleaseBalanceCheck {
  readonly balanced: boolean;
  readonly totalDebit: number;
  readonly totalCredit: number;
  readonly difference: number;
  readonly lineCount: number;
}

export interface ReleaseAsyncResponse {
  readonly jobId: string;
  readonly status: string;
  readonly message: string;
  readonly statusLink: string;
}

export interface ReleaseFilter {
  readonly idExercicie: number;
  readonly status?: number;
  readonly idDiary?: number;
  readonly idDocumentsType?: number;
  readonly idLaunchType?: number;
  readonly dateFrom?: string;
  readonly dateTo?: string;
  readonly idUser?: number;
  readonly documentNumber?: string;
  readonly number?: string;
  readonly page: number;
  readonly pageSize: number;
}

export function releaseStatusFromCode(code: number): ReleaseStatus {
  if (code === 1) return 'CONFIRMED';
  if (code === 2) return 'CANCELLED';
  if (code === 3) return 'ANNULLED';
  return 'DRAFT';
}
