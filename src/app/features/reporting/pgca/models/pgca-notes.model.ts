export interface PgcaNote {
  readonly number: number;
  readonly title: string;
  readonly category: 'INTRODUCTION' | 'BALANCE_SHEET' | 'INCOME_STATEMENT' | 'OTHER_INFORMATION' | 'CASH_FLOW';
  readonly applicable: boolean;
  readonly content: string;
}

export const PGCA_NOTES_1_4: readonly PgcaNote[] = [
  { number: 1, title: 'Actividade', category: 'INTRODUCTION', applicable: true, content: 'Kamba Comércio, Lda. — Comércio geral, importação e distribuição em Luanda. NIF 5417896320. Exercício 2025.' },
  { number: 2, title: 'Bases de preparação e políticas contabilísticas', category: 'INTRODUCTION', applicable: true, content: 'Continuidade, acréscimo, consistência, materialidade, não compensação, comparabilidade. Custo histórico. Derrogações: nenhuma.' },
  { number: 3, title: 'Alterações nas políticas contabilísticas', category: 'INTRODUCTION', applicable: false, content: 'Sem alterações em 2025.' },
  { number: 4, title: 'Imobilizações corpóreas', category: 'BALANCE_SHEET', applicable: true, content: 'Quadros 4.1 Composição (Terrenos, Edifícios, Equipamento) — 4.3 Movimentos no valor bruto — 4.4 Amortizações acumuladas.' },
] as const;
