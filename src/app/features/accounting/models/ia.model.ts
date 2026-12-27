// Modelos para IA engine — mapeia exatamente o contrato de /api/ia/classification/classify
// Ver ortreport-ai-engine AGENTS.md §5.8

export type IvaTaxa = '0%' | '14%';

export interface AiLinhaContabil {
  readonly conta: string;
  readonly nome: string;
  readonly valor_kz: number;
  readonly classe: string;
  readonly tipo_conta: string;
}

export type AiAlertaNivel = 'info' | 'aviso' | 'erro';

export interface AiAlerta {
  readonly nivel: AiAlertaNivel;
  readonly mensagem: string;
  readonly conta?: string;
}

export interface AiValidacao {
  readonly equilibrado: boolean;
  readonly total_debito_kz: number;
  readonly total_credito_kz: number;
  readonly diferenca_kz: number;
}

export interface AiAnalise {
  readonly valor_base_kz: number;
  readonly iva_taxa: IvaTaxa;
  readonly iva_valor_kz: number;
  readonly total_fatura_kz: number;
}

export interface AiLancamento {
  readonly id: number;
  readonly tipo: string;
  readonly analise: AiAnalise;
  readonly debitos: readonly AiLinhaContabil[];
  readonly creditos: readonly AiLinhaContabil[];
  readonly validacao: AiValidacao;
  readonly alertas: readonly AiAlerta[];
  readonly justificacao: string;
}

export interface AiClassifyRequest {
  readonly descricao: string;
  readonly valor_base_kz?: number;
  readonly iva_taxa?: number;
  readonly contexto_adicional?: string;
}

export interface AiClassifySuccess {
  readonly query: string;
  readonly lancamentos: readonly AiLancamento[];
  readonly responseTime: string;
  readonly fromCache?: boolean;
}

export type AiClassifyErrorCode =
  | 'parse_error'
  | 'schema_error'
  | 'resposta_invalida'
  | 'conta_nao_encontrada'
  | 'valores_em_falta'
  | 'timeout'
  | 'modelo_indisponivel';

export interface AiClassifyError {
  readonly query: string;
  readonly erro: AiClassifyErrorCode;
  readonly mensagem: string;
  readonly responseTime: string;
  readonly raw?: string;
}

export type AiClassifyResult =
  | ({ readonly kind: 'success' } & AiClassifySuccess)
  | ({ readonly kind: 'error' } & AiClassifyError);

export interface AiAccountSearchResult {
  readonly similarity: number;
  readonly account: {
    readonly accountCode: string;
    readonly accountName: string;
    readonly classNumber: string;
    readonly className: string;
    readonly accountType: string | null;
    readonly normalBalance: string | null;
    readonly vatRate: string | null;
    readonly pageRef: string | null;
  };
}

export interface AiAccountDetail {
  readonly accountCode: string;
  readonly accountName: string;
  readonly classNumber: string;
  readonly className: string;
  readonly accountType: string | null;
  readonly normalBalance: string | null;
  readonly whenToDebit: string | null;
  readonly whenToCredit: string | null;
  readonly vatRule: string | null;
  readonly vatAccount: string | null;
  readonly requiresVat: string | null;
  readonly vatDeductible: string | null;
  readonly journalEntryPattern: string | null;
  readonly commonErrors: string | null;
  readonly validationRules: string | null;
}
