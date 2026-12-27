import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_17_20: readonly PgcaNote[] = [
  { number: 17, title: 'Provisões para pensões', category: 'BALANCE_SHEET', applicable: true, content: '17.1 Movimentos — 17.2 Activos afectos.' },
  { number: 18, title: 'Outros riscos e encargos', category: 'BALANCE_SHEET', applicable: true, content: '18.1 Movimentos — Processos judiciais, Acidentes de trabalho, Garantias a clientes.' },
  { number: 19, title: 'Outros passivos não correntes e contas a pagar', category: 'BALANCE_SHEET', applicable: true, content: '19.1 Composição — 19.2 Activos afectos a garantia.' },
  { number: 20, title: 'Empréstimos de curto prazo', category: 'BALANCE_SHEET', applicable: true, content: '20.1 Composição e movimentos — 20.2 Condições de financiamento — 20.3 Activos dados em garantia.' },
] as const;
