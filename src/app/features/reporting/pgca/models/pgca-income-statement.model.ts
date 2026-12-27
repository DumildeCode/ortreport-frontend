export interface PgcaIncomeLine {
  readonly order: number;
  readonly name: string;
  readonly noteNumber?: number | null;
  readonly value: number;
  readonly comparativeValue?: number | null;
  readonly isResult?: boolean;
}

export interface PgcaIncomeStatementNature {
  readonly entity: string;
  readonly period: string;
  readonly currency: string;
  readonly unit: string;
  readonly exercise: number;
  readonly comparativeExercise: number;
  readonly vendas: PgcaIncomeLine;
  readonly prestacoesServicos: PgcaIncomeLine;
  readonly outrosProveitosOperacionais: PgcaIncomeLine;
  readonly variacaoProdutos: PgcaIncomeLine;
  readonly trabalhosPropriaEmpresa: PgcaIncomeLine;
  readonly custoMercadorias: PgcaIncomeLine;
  readonly custosPessoal: PgcaIncomeLine;
  readonly amortizacoes: PgcaIncomeLine;
  readonly outrosCustosOperacionais: PgcaIncomeLine;
  readonly resultadosOperacionais: PgcaIncomeLine;
  readonly resultadosFinanceiros: PgcaIncomeLine;
  readonly resultadosFiliais: PgcaIncomeLine;
  readonly resultadosNaoOperacionais: PgcaIncomeLine;
  readonly resultadosAntesImpostos: PgcaIncomeLine;
  readonly impostoRendimento: PgcaIncomeLine;
  readonly resultadosActividadesCorrentes: PgcaIncomeLine;
  readonly resultadosExtraordinarios: PgcaIncomeLine;
  readonly impostoExtraordinarios: PgcaIncomeLine;
  readonly resultadosLiquidos: PgcaIncomeLine;
}
