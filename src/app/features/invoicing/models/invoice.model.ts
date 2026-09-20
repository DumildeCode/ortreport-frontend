
export interface InvoiceDocument {
  readonly id: string;
  readonly type: 'FT'|'NC'|'ND'|'FS'|'FR'|'SC';
  readonly client: string;
  readonly date: string;
  readonly subtotal: number;
  readonly iva: number;
  readonly total: number;
  readonly hash: string;
  readonly status: 'EMITIDO'|'PAGO'|'ANULADO'|'RASCUNHO';
}
export interface Client {
  readonly name: string;
  readonly nif: string;
  readonly province: string;
  readonly email: string;
  readonly phone: string;
  readonly prazo: string;
  readonly creditLimit: number;
}
