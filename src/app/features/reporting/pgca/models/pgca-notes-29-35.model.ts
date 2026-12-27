import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_29_35: readonly PgcaNote[] = [
  { number: 29, title: 'Amortizações', category: 'INCOME_STATEMENT', applicable: true, content: '29.1 Imobilizações corpóreas — 29.2 Incorpóreas.' },
  { number: 30, title: 'Outros custos e perdas operacionais', category: 'INCOME_STATEMENT', applicable: true, content: 'Sub-contratos, FSE, Investigação, Conservação, Royalties, Impostos, Quotizações, Ofertas, Outros.' },
  { number: 31, title: 'Resultados financeiros', category: 'INCOME_STATEMENT', applicable: true, content: 'Proveitos (Juros, Ganhos alienação, Diferenças cambiais) / Custos (Juros, Perdas alienação, Diferenças desfavoráveis).' },
  { number: 32, title: 'Resultados de filiais e associadas', category: 'INCOME_STATEMENT', applicable: true, content: 'Subsidiárias (Dividendos/Lucros) — Associadas (Dividendos/Lucros).' },
  { number: 33, title: 'Resultados não operacionais', category: 'INCOME_STATEMENT', applicable: true, content: 'Subdivisões PGCA — alienações, sinistros, outros não operacionais.' },
  { number: 34, title: 'Resultados extraordinários', category: 'INCOME_STATEMENT', applicable: true, content: 'Ganhos/perdas extraordinárias — conforme modelo PGCA.' },
  { number: 35, title: 'Imposto sobre o rendimento', category: 'INCOME_STATEMENT', applicable: true, content: 'Composição e tratamento do imposto — Nota 35.' },
] as const;
