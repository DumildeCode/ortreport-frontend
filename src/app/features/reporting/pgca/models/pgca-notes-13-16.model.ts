import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_13_16: readonly PgcaNote[] = [
  { number: 13, title: 'Reservas', category: 'BALANCE_SHEET', applicable: true, content: '13.1 Composição — Reserva legal, Reavaliação, Fins especiais, Livres.' },
  { number: 14, title: 'Resultados transitados', category: 'BALANCE_SHEET', applicable: true, content: '14.1 Composição — Movimentos, Aplicação de resultados, Erros fundamentais, Alterações de políticas, Efeitos fiscais.' },
  { number: 15, title: 'Empréstimos', category: 'BALANCE_SHEET', applicable: true, content: '15.1 Composição — 15.2 Movimentos — 15.3 Condições de financiamento — 15.4 Activos dados em garantia.' },
  { number: 16, title: 'Impostos diferidos', category: 'BALANCE_SHEET', applicable: false, content: 'Obrigatoriedade temporariamente suspensa no enquadramento PGCA apresentado — sem valores fabricados.' },
] as const;
