export type AccountType = 'ACTIVO' | 'PASSIVO' | 'CAPITAL' | 'RECEITA' | 'DESPESA';
export type NormalBalance = 'DEBIT' | 'CREDIT';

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
