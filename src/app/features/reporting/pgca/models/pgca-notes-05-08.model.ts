import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_05_08: readonly PgcaNote[] = [
  { number: 5, title: 'Imobilizações incorpóreas', category: 'BALANCE_SHEET', applicable: true, content: '5.1 Composição (Software, Marcas) — 5.2 Movimentos no valor bruto — 5.3 Amortizações acumuladas.' },
  { number: 6, title: 'Investimentos em subsidiárias e associadas', category: 'BALANCE_SHEET', applicable: true, content: '6.1 Composição — 6.2 Movimentos nas provisões — 6.3 Restrições — 6.4 Contingências.' },
  { number: 7, title: 'Outros activos financeiros', category: 'BALANCE_SHEET', applicable: true, content: '7.1 Composição — 7.2 Movimentos em imóveis — 7.3 Provisões — 7.4 Restrições.' },
  { number: 8, title: 'Existências', category: 'BALANCE_SHEET', applicable: true, content: '8.1 Composição (Mercadorias, Matérias-primas) — 8.2 Movimentos nas provisões — 8.3 Restrições — 8.4 Contratos plurianuais.' },
] as const;
