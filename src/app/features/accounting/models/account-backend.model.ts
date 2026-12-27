import type { AccountLevel, NormalBalance } from './accounting.types';

export interface BackendAccount {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly status: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly classNumber: string | null;
  readonly type: string | null;
  readonly normalBalance: string | null;
  readonly creditRule: string | null;
  readonly debitRule: string | null;
  readonly whenToDebit: string | null;
  readonly whenToCredit: string | null;
  readonly typicalCounterpartsDebit: string | null;
  readonly typicalCounterpartsCredit: string | null;
  readonly mainExamples: string | null;
  readonly idChartOfAccount: number | null;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
}

export interface CreateAccountRequest {
  readonly name: string;
  readonly code: string;
  readonly classNumber?: string;
  readonly type?: string;
  readonly normalBalance?: string;
  readonly creditRule?: string;
  readonly debitRule?: string;
  readonly whenToDebit?: string;
  readonly whenToCredit?: string;
  readonly typicalCounterpartsDebit?: string;
  readonly typicalCounterpartsCredit?: string;
  readonly mainExamples?: string;
  readonly idChartOfAccount?: number;
}

export interface UpdateAccountRequest {
  readonly name?: string;
  readonly code?: string;
  readonly classNumber?: string;
  readonly type?: string;
  readonly normalBalance?: string;
  readonly creditRule?: string;
  readonly debitRule?: string;
  readonly whenToDebit?: string;
  readonly whenToCredit?: string;
  readonly typicalCounterpartsDebit?: string;
  readonly typicalCounterpartsCredit?: string;
  readonly mainExamples?: string;
}

// Para UI tree: derivado do backend
export interface AccountTreeNode {
  readonly account: BackendAccount;
  readonly level: AccountLevel;
  readonly children: readonly AccountTreeNode[];
  readonly hasChildren: boolean;
}

export function deriveAccountLevel(code: string, explicitLevel: string | null): AccountLevel {
  if (explicitLevel === 'CLASS' || explicitLevel === 'GROUP' || explicitLevel === 'ACCOUNT' || explicitLevel === 'SUBACCOUNT') {
    return explicitLevel;
  }
  // fallback por comprimento do código quando backend não fornece accountLevel
  const len = code.replace('.', '').replace('-', '').length;
  if (len <= 1) return 'CLASS';
  if (len <= 2) return 'GROUP';
  if (len <= 4) return 'ACCOUNT';
  return 'SUBACCOUNT';
}
