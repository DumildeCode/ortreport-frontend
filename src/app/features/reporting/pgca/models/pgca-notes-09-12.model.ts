import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_09_12: readonly PgcaNote[] = [
  { number: 9, title: 'Outros activos não correntes / Contas a receber', category: 'BALANCE_SHEET', applicable: true, content: '9.1 Composição — 9.2 Movimentos nas provisões.' },
  { number: 10, title: 'Disponibilidades', category: 'BALANCE_SHEET', applicable: true, content: '10.1 Composição (Caixa, Depósitos à ordem) — 10.2 Movimentos nas provisões — 10.3 Restrições.' },
  { number: 11, title: 'Outros activos correntes', category: 'BALANCE_SHEET', applicable: true, content: '11.1 Composição (Acréscimos, Diferimentos).' },
  { number: 12, title: 'Capital', category: 'BALANCE_SHEET', applicable: true, content: '12.1 Composição e movimentos — 12.2 Capital (subscrito/realizado) — 12.3 Prestações suplementares.' },
] as const;
