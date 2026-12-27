// SOURCE OF TRUTH: backend DTOs (ortreport-backend) + AI engine (ortreport-ai-engine)
// Nunca inventar tipos que o backend não suporta.

export type ReleaseStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED' | 'ANNULLED';
export type ReleaseStatusCode = 0 | 1 | 2 | 3;

export type BlanceteState = 'PROVISIONAL' | 'DEFINITIVE';
export type ExerciseStatus = 'OPEN' | 'CLOSED' | 'DELETED' | 'DRAFT';

export type LaunchTypeKind = 'NORMAL' | 'OPENING' | 'CLOSING' | 'ADJUSTMENT' | 'RECTIFICATION' | 'EXTRA_ORDER';
export type DocumentTypeKind =
  | 'FACTURA'
  | 'FACTURA-RECIBO'
  | 'NOTA DE DÉBITO'
  | 'NOTA DE CRÉDITO'
  | 'RECIBO'
  | 'CHEQUE'
  | 'TRANSFERÊNCIA'
  | 'FOLHA DE SALÁRIO'
  | 'NOTA DE LANÇAMENTO'
  | 'OUTRO';

export type AccountLevel = 'CLASS' | 'GROUP' | 'ACCOUNT' | 'SUBACCOUNT';
export type NormalBalance = 'DEBIT' | 'CREDIT';
export type AccountType = 'ACTIVO' | 'PASSIVO' | 'CAPITAL' | 'RECEITA' | 'DESPESA' | 'RESULTADOS';

export type JobStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export const RELEASE_STATUS_LABEL: Record<ReleaseStatusCode, ReleaseStatus> = {
  0: 'DRAFT',
  1: 'CONFIRMED',
  2: 'CANCELLED',
  3: 'ANNULLED',
};

export function mapReleaseStatus(code: number): ReleaseStatus {
  if (code === 0) return 'DRAFT';
  if (code === 1) return 'CONFIRMED';
  if (code === 2) return 'CANCELLED';
  if (code === 3) return 'ANNULLED';
  return 'DRAFT';
}

export function releaseStatusBadge(status: ReleaseStatus): 'green' | 'amber' | 'red' | 'gray' | 'blue' {
  switch (status) {
    case 'CONFIRMED': return 'green';
    case 'DRAFT': return 'amber';
    case 'ANNULLED': return 'red';
    case 'CANCELLED': return 'gray';
    default: return 'gray';
  }
}

export type ExerciseAllowsReleases = 0 | 1;

export interface PagedRequest {
  readonly page: number;
  readonly pageSize: number;
}

export interface PagedResponse<T> {
  readonly content: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export interface BalanceCheck {
  readonly balanced: boolean;
  readonly totalDebit: number;
  readonly totalCredit: number;
  readonly difference: number;
  readonly lineCount: number;
}

export interface BlanceteEquilibriumCheck {
  readonly balanced: boolean;
  readonly totalAccumulatedDebit: number;
  readonly totalAccumulatedCredit: number;
  readonly difference: number;
  readonly lineCount: number;
}

export interface ApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
}
