export type PaymentMethodType = 'MULTICAIXA_EXPRESS' | 'REFERENCIA_EXPRESS' | 'BANK_TRANSFER';

export interface PaymentMethod {
  readonly type: PaymentMethodType;
  readonly displayName: string;
  readonly enabled: boolean;
  readonly requiresProof: boolean;
  readonly instructions: string;
}
