import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_43_49: readonly PgcaNote[] = [
  { number: 43, title: 'Políticas adoptadas para a DFC', category: 'CASH_FLOW', applicable: true, content: 'Método directo vs indirecto, definição de caixa e equivalentes.' },
  { number: 44, title: 'Alterações nas políticas para a DFC', category: 'CASH_FLOW', applicable: false, content: 'Sem alterações em 2025.' },
  { number: 45, title: 'Alienações de filiais e associadas', category: 'CASH_FLOW', applicable: true, content: 'Detalhe de alienações com impacto nos fluxos de investimento.' },
  { number: 46, title: 'Aquisições de filiais e associadas', category: 'CASH_FLOW', applicable: true, content: 'Detalhe de aquisições com impacto nos fluxos de investimento.' },
  { number: 47, title: 'Caixa e equivalentes de caixa', category: 'CASH_FLOW', applicable: true, content: 'Composição: Caixa, Depósitos à ordem, Outros equivalentes — Nota 10 cross-reference.' },
  { number: 48, title: 'Operações não efectuadas por caixa e seus equivalentes', category: 'CASH_FLOW', applicable: true, content: 'Transacções sem movimento de caixa (ex: compensações, conversões).' },
  { number: 49, title: 'Outras informações necessárias à compreensão da DFC', category: 'CASH_FLOW', applicable: true, content: 'Informações complementares para compreensão dos fluxos de caixa.' },
] as const;
