import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_21_28: readonly PgcaNote[] = [
  { number: 21, title: 'Outros passivos correntes', category: 'BALANCE_SHEET', applicable: true, content: '21.1 Composição (Fornecedores, Estado, Pessoal, Outros).' },
  { number: 22, title: 'Vendas', category: 'INCOME_STATEMENT', applicable: true, content: '22.1 Por mercados (interno/externo) — 22.2 Por actividades.' },
  { number: 23, title: 'Prestações de serviços', category: 'INCOME_STATEMENT', applicable: true, content: '23.1 Por mercados — 23.2 Por actividades.' },
  { number: 24, title: 'Outros proveitos operacionais', category: 'INCOME_STATEMENT', applicable: true, content: 'Serviços suplementares, Royalties, Subsídios à exploração, Outros.' },
  { number: 25, title: 'Variações nos produtos acabados e em vias de fabrico', category: 'INCOME_STATEMENT', applicable: true, content: 'Existências iniciais, Ofertas/perdas, Existências finais, Variação do ano.' },
  { number: 26, title: 'Trabalhos para a própria empresa', category: 'INCOME_STATEMENT', applicable: true, content: 'Imobilizado corpóreo, Incorpóreo, Investimentos financeiros, Existências.' },
  { number: 27, title: 'Custo das mercadorias vendidas', category: 'INCOME_STATEMENT', applicable: true, content: 'Existências iniciais, Compras, Existências finais, Custo do ano.' },
  { number: 28, title: 'Custos com o pessoal', category: 'INCOME_STATEMENT', applicable: true, content: 'Remunerações corpos sociais, Pensões, Outras remunerações, Nº empregados.' },
] as const;
