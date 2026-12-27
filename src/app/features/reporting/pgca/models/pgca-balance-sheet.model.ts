/**
 * PGCA — Balanço (Decreto 82/01) — estrutura 100% fiel ao documento
 * Rubricas com nº ordem + nota + comparativo 2XXX/2XXX-1
 */

export interface PgcaRubric {
  readonly order: number;
  readonly name: string;
  readonly noteNumber?: number | null;
  readonly value: number;
  readonly comparativeValue?: number | null;
  readonly isTotal?: boolean;
  readonly isSubtotal?: boolean;
}

export interface PgcaBalanceSheet {
  readonly entity: string;
  readonly period: string;
  readonly currency: string;
  readonly unit: string; // Kz / milhares Kz / milhões Kz
  readonly exercise: number;
  readonly comparativeExercise: number;
  readonly activo: {
    readonly naoCorrente: {
      readonly imobilizacoesCorporeas: PgcaRubric;
      readonly imobilizacoesIncorporeas: PgcaRubric;
      readonly investimentosSubsidiarias: PgcaRubric;
      readonly outrosActivosFinanceiros: PgcaRubric;
      readonly outrosActivosNaoCorrentes: PgcaRubric;
      readonly total: PgcaRubric;
    };
    readonly corrente: {
      readonly existencias: PgcaRubric;
      readonly contasAReceber: PgcaRubric;
      readonly disponibilidades: PgcaRubric;
      readonly outrosActivosCorrentes: PgcaRubric;
      readonly total: PgcaRubric;
    };
    readonly totalActivo: PgcaRubric;
  };
  readonly capitalProprio: {
    readonly capital: PgcaRubric;
    readonly reservas: PgcaRubric;
    readonly resultadosTransitados: PgcaRubric;
    readonly resultadoExercicio: PgcaRubric;
    readonly total: PgcaRubric;
  };
  readonly passivo: {
    readonly naoCorrente: {
      readonly emprestimosMedioLongo: PgcaRubric;
      readonly impostosDiferidos: PgcaRubric;
      readonly provisoesPensoes: PgcaRubric;
      readonly provisoesOutrosRiscos: PgcaRubric;
      readonly outrosPassivosNaoCorrentes: PgcaRubric;
      readonly total: PgcaRubric;
    };
    readonly corrente: {
      readonly contasAPagar: PgcaRubric;
      readonly emprestimosCurtoPrazo: PgcaRubric;
      readonly parteCorrenteEmprestimos: PgcaRubric;
      readonly outrosPassivosCorrentes: PgcaRubric;
      readonly total: PgcaRubric;
    };
    readonly totalPassivo: PgcaRubric;
  };
  readonly totalCapitalPassivo: PgcaRubric;
}
