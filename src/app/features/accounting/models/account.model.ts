// LEGACY COMPAT — mantido apenas para não quebrar imports antigos.
// Fonte de verdade actual está em:
//   - account-backend.model.ts (BackendAccount)
//   - accounting.types.ts (enums/unions)
//   - exercise.model.ts, release.model.ts, etc.
// Não usar este ficheiro para código novo — importar dos modelos específicos.

import type { BackendAccount as RealBackendAccount } from './account-backend.model';
import type { Exercise as RealExercise } from './exercise.model';
import type { Release as RealRelease } from './release.model';

export type AccountType = 'ACTIVO' | 'PASSIVO' | 'CAPITAL' | 'RECEITA' | 'DESPESA';
export type NormalBalance = 'DEBIT' | 'CREDIT';

// Alias legado para compatibilidade — mapear para backend real quando possível
export interface Account {
  readonly code: string;
  readonly name: string;
  readonly classe: string;
  readonly type: AccountType;
  readonly normalBalance: NormalBalance;
  readonly balance: number;
}

export interface Release {
  readonly id: string;
  readonly date: string;
  readonly description: string;
  readonly type: 'NORMAL' | 'RECTIFICAÇÃO' | 'OPENING' | 'CLOSING';
  readonly debit: number;
  readonly credit: number;
  readonly status: 'CONFIRMADO' | 'RASCUNHO';
}

export interface Exercise {
  readonly year: string;
  readonly start: string;
  readonly end: string;
  readonly status: 'ABERTO' | 'FECHADO';
  readonly allowPosting: boolean;
}

// Helpers para migração: converter backend real → legado quando necessário em UI antiga
export function toLegacyAccount(a: RealBackendAccount): Account {
  return {
    code: a.code,
    name: a.name,
    classe: a.classNumber ?? a.code.charAt(0) ?? '0',
    type: (a.type as AccountType) ?? 'ACTIVO',
    normalBalance: (a.normalBalance as NormalBalance) ?? 'DEBIT',
    balance: 0,
  };
}

export function toLegacyExercise(e: RealExercise): Exercise {
  const s = e.status.toUpperCase();
  return {
    year: String(e.fiscalYear),
    start: e.startDate,
    end: e.endDate,
    status: s === 'CLOSED' || s === 'FECHADO' ? 'FECHADO' : 'ABERTO',
    allowPosting: e.allowsReleases === 1,
  };
}

export function toLegacyRelease(r: RealRelease): Release {
  return {
    id: r.number,
    date: r.documentDate,
    description: r.description ?? '',
    type: 'NORMAL',
    debit: Number(r.totalDebit),
    credit: Number(r.totalCredit),
    status: r.status === 1 ? 'CONFIRMADO' : 'RASCUNHO',
  };
}
