export interface PgcaCashFlowDirect {
  readonly entity: string;
  readonly period: string;
  readonly currency: string;
  readonly unit: string;
  readonly operacional: {
    readonly recebimentosClientes: number;
    readonly pagamentosFornecedores: number;
    readonly caixaGerada: number;
    readonly jurosPagos: number;
    readonly impostosPagos: number;
    readonly antesExtraordinaria: number;
    readonly caixaLiquidaOperacional: number;
  };
  readonly investimento: {
    readonly recebimentosCorporeas: number;
    readonly recebimentosIncorporeas: number;
    readonly recebimentosFinanceiros: number;
    readonly pagamentosCorporeas: number;
    readonly pagamentosIncorporeas: number;
    readonly pagamentosFinanceiros: number;
    readonly caixaLiquidaInvestimento: number;
  };
  readonly financiamento: {
    readonly recebimentosCapital: number;
    readonly recebimentosEmprestimos: number;
    readonly pagamentosDividendos: number;
    readonly pagamentosEmprestimos: number;
    readonly caixaLiquidaFinanciamento: number;
  };
  readonly aumentoLiquido: number;
  readonly caixaInicio: number;
  readonly caixaFim: number;
}
