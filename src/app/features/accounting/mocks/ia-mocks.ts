/**
 * Mocks de IA — Classificação contabilística
 *
 * Fonte de verdade dos tipos:
 * - src/app/features/accounting/models/ia.model.ts
 * - src/app/features/accounting/services/accounting-ia.service.ts
 * - ortreport-ai-engine AGENTS.md §5.8 — contrato POST /api/ia/classification/classify
 *
 * ----------------------------------------------------------------------------------
 * GAP — Classe 9 (PGC vs IA)
 * ----------------------------------------------------------------------------------
 * PGC angolano oficial = classes 1..8:
 *   1 Meios fixos e investimentos | 2 Existências | 3 Terceiros |
 *   4 Meios monetários             | 5 Capital     | 6 Proveitos |
 *   7 Custos                       | 8 Resultados
 * Não existe classe 9 no PGC oficial.
 *
 * O schema da IA (ortreport-ai-engine) aceita classe "1".."9". A classe 9 é
 * extensão interna do motor IA para "Contabilidade analítica / centros de custo"
 * (ex: 91, 92) — útil para rateios internos, mas SEM correspondência no plano
 * de contas do backend (jOOQ `accounts`). Consequências:
 *   - Se a IA sugerir conta classe 9, o frontend deve exibir alerta nível `aviso`
 *     ou `erro` e NÃO permitir movimento directo sem confirmação do contabilista.
 *   - O erro `conta_nao_encontrada` pode ser retornado quando a conta classe 9
 *     não existe no `chart_of_accounts` activo.
 *   - Documentado em ACCOUNTING_FRONTEND_GAPS.md #15. Frontend nunca deve mapear
 *     classe 9 como PGC nativo.
 *
 * Este ficheiro inclui:
 *   - 4 casos de sucesso (lancamentos equilibrados, alertas, justificativa)
 *   - 1 caso limite com classe 9 (aviso explícito)
 *   - 4 casos de erro cobrindo os códigos exigidos (parse_error, modelo_indisponivel,
 *     conta_nao_encontrada) + valores_em_falta
 *   - Funções Observable com delay artificial (sem executar projeto)
 */

import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import type {
  AiAccountSearchResult,
  AiClassifyError,
  AiClassifyErrorCode,
  AiClassifyRequest,
  AiClassifyResult,
  AiClassifySuccess,
} from '../models/ia.model';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export const IA_MOCK_DELAY_MS = 600;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function withDelay<T>(data: T, ms: number = IA_MOCK_DELAY_MS): Observable<T> {
  return of(data).pipe(delay(ms));
}

// ---------------------------------------------------------------------------
// 1) SUCESSOS — 4 + 1 (classe 9)
// ---------------------------------------------------------------------------

/**
 * Caso 1 — Compra de mercadoria nacional com IVA 14% dedutível
 * Query: "Compra de mercadoria a fornecedor nacional no valor base 1.000.000 Kz com IVA 14%"
 */
export const MOCK_IA_COMPRA_MERCADORIA: AiClassifySuccess & { readonly kind: 'success' } = {
  kind: 'success',
  query: 'Compra de mercadoria a fornecedor nacional no valor base 1000000 Kz com IVA 14%',
  lancamentos: [
    {
      id: 1,
      tipo: 'Compra nacional com IVA dedutível',
      analise: {
        valor_base_kz: 1_000_000,
        iva_taxa: '14%',
        iva_valor_kz: 140_000,
        total_fatura_kz: 1_140_000,
      },
      debitos: [
        {
          conta: '26.1',
          nome: 'Mercadorias — Armazém Central',
          valor_kz: 1_000_000,
          classe: '2',
          tipo_conta: 'ACTIVO',
        },
        {
          conta: '45.1.2',
          nome: 'Estado — IVA Dedutível (Compras)',
          valor_kz: 140_000,
          classe: '4',
          tipo_conta: 'ACTIVO',
        },
      ],
      creditos: [
        {
          conta: '32.1.1.01',
          nome: 'Fornecedores — Carrinho Supermercado',
          valor_kz: 1_140_000,
          classe: '3',
          tipo_conta: 'PASSIVO',
        },
      ],
      validacao: {
        equilibrado: true,
        total_debito_kz: 1_140_000,
        total_credito_kz: 1_140_000,
        diferenca_kz: 0,
      },
      alertas: [
        {
          nivel: 'info',
          mensagem: 'IVA dedutível apenas se factura válida e fornecedor com NIF activo na AGT.',
          conta: '45.1.2',
        },
      ],
      justificacao:
        'Compra de mercadoria para stock (classe 2) — débito em 26.1. IVA suportado dedutível (14%) em 45.1.2 conforme PGC e Código do IVA angolano. Crédito em 32.1.1.01 reflecte obrigação para com fornecedor até pagamento.',
    },
  ],
  responseTime: '0.42s',
  fromCache: false,
} as const;

/**
 * Caso 2 — Venda de mercadoria com IVA 14% liquidado
 * Query: "Venda de mercadoria a cliente Sonangol valor base 2.500.000 Kz IVA 14%"
 */
export const MOCK_IA_VENDA_MERCADORIA: AiClassifySuccess & { readonly kind: 'success' } = {
  kind: 'success',
  query: 'Venda de mercadoria a cliente Sonangol valor base 2500000 Kz IVA 14%',
  lancamentos: [
    {
      id: 2,
      tipo: 'Venda nacional com IVA liquidado',
      analise: {
        valor_base_kz: 2_500_000,
        iva_taxa: '14%',
        iva_valor_kz: 350_000,
        total_fatura_kz: 2_850_000,
      },
      debitos: [
        {
          conta: '21.1.1.01',
          nome: 'Clientes — Sonangol E.P.',
          valor_kz: 2_850_000,
          classe: '2',
          tipo_conta: 'ACTIVO',
        },
      ],
      creditos: [
        {
          conta: '61.3.1',
          nome: 'Vendas — Mercadorias (Território Nacional)',
          valor_kz: 2_500_000,
          classe: '6',
          tipo_conta: 'RECEITA',
        },
        {
          conta: '45.1.1',
          nome: 'Estado — IVA a Pagar (14%)',
          valor_kz: 350_000,
          classe: '4',
          tipo_conta: 'PASSIVO',
        },
      ],
      validacao: {
        equilibrado: true,
        total_debito_kz: 2_850_000,
        total_credito_kz: 2_850_000,
        diferenca_kz: 0,
      },
      alertas: [
        {
          nivel: 'aviso',
          mensagem: 'Factura com retenção na fonte 6,5% não aplicada — validar se cliente é agente de retenção.',
          conta: '45.3.1',
        },
        {
          nivel: 'info',
          mensagem: 'CMV deve ser lançado em 71 por contrapartida de 26 no fecho do período.',
          conta: '71.1',
        },
      ],
      justificacao:
        'Venda a crédito: débito em 21.1.1.01 (direito sobre cliente). Proveito em 61.3.1 (classe 6) pelo valor base e IVA liquidado em 45.1.1 (passivo para com o Estado). Movimento equilibrado — necessário lançar CMV em momento subsequente.',
    },
  ],
  responseTime: '0.38s',
  fromCache: false,
} as const;

/**
 * Caso 3 — Processamento salarial
 * Query: "Salários do mês 800000 Kz pago por banco"
 */
export const MOCK_IA_SALARIOS: AiClassifySuccess & { readonly kind: 'success' } = {
  kind: 'success',
  query: 'Salários do mês 800000 Kz pago por banco',
  lancamentos: [
    {
      id: 3,
      tipo: 'Processamento e pagamento de salários',
      analise: {
        valor_base_kz: 800_000,
        iva_taxa: '0%',
        iva_valor_kz: 0,
        total_fatura_kz: 800_000,
      },
      debitos: [
        {
          conta: '72.2.1',
          nome: 'Custos com Pessoal — Remunerações Base',
          valor_kz: 800_000,
          classe: '7',
          tipo_conta: 'DESPESA',
        },
      ],
      creditos: [
        {
          conta: '12.1.1',
          nome: 'Depósitos à Ordem — BAI AOA',
          valor_kz: 800_000,
          classe: '1',
          tipo_conta: 'ACTIVO',
        },
      ],
      validacao: {
        equilibrado: true,
        total_debito_kz: 800_000,
        total_credito_kz: 800_000,
        diferenca_kz: 0,
      },
      alertas: [
        {
          nivel: 'aviso',
          mensagem: 'INSS 8% trabalhador + 8% entidade e retenção IRT não discriminados — usar contas 36 e 45.3 se aplicável.',
          conta: '36.1',
        },
      ],
      justificacao:
        'Custo com pessoal (classe 7) por contrapartida de meios monetários (classe 1). Em cenário completo, o crédito seria repartido entre 36 Pessoal — remunerações a pagar, 34 INSS e 45 IRT antes do pagamento líquido via 12.',
    },
  ],
  responseTime: '0.51s',
  fromCache: true,
} as const;

/**
 * Caso 4 — Aquisição de viatura (imobilizado)
 * Query: "Compra de viatura Toyota Hilux 12.000.000 Kz fornecedor nacional"
 */
export const MOCK_IA_VIATURA: AiClassifySuccess & { readonly kind: 'success' } = {
  kind: 'success',
  query: 'Compra de viatura Toyota Hilux 12000000 Kz fornecedor nacional',
  lancamentos: [
    {
      id: 4,
      tipo: 'Aquisição de imobilizado corpóreo',
      analise: {
        valor_base_kz: 12_000_000,
        iva_taxa: '0%',
        iva_valor_kz: 0,
        total_fatura_kz: 12_000_000,
      },
      debitos: [
        {
          conta: '11.3.2',
          nome: 'Imobilizado — Viaturas Ligeiras',
          valor_kz: 12_000_000,
          classe: '1',
          tipo_conta: 'ACTIVO',
        },
      ],
      creditos: [
        {
          conta: '32.1.1.02',
          nome: 'Fornecedores — Imobilizado (Viaturas)',
          valor_kz: 12_000_000,
          classe: '3',
          tipo_conta: 'PASSIVO',
        },
      ],
      validacao: {
        equilibrado: true,
        total_debito_kz: 12_000_000,
        total_credito_kz: 12_000_000,
        diferenca_kz: 0,
      },
      alertas: [
        {
          nivel: 'aviso',
          mensagem: 'IVA em viaturas ligeiras de passageiros não é dedutível (art. 32.º CIVA) — IVA inclui no custo se facturado.',
          conta: '11.3.2',
        },
        {
          nivel: 'info',
          mensagem: 'Registar amortização mensal em 73/18 após entrada em funcionamento.',
          conta: '18.3.2',
        },
      ],
      justificacao:
        'Aquisição de meio fixo tangível (classe 1) — débito em 11.3.2. Crédito em fornecedor de imobilizado até liquidação. IVA não dedutível foi integrado no custo conforme alerta.',
    },
  ],
  responseTime: '0.47s',
  fromCache: false,
} as const;

/**
 * Caso 5 — Caso limite Classe 9 (gap PGC vs IA)
 * Query: "Rateio de custo de electricidade por centro de custo Luanda 400000 Kz"
 * A IA sugere conta 91.x (classe 9) que NÃO existe no PGC oficial 1..8.
 * Deve disparar alerta nível `aviso` e o utilizador deve confirmar antes de lançar.
 */
export const MOCK_IA_CLASSE_9_RATEIO: AiClassifySuccess & { readonly kind: 'success' } = {
  kind: 'success',
  query: 'Rateio de custo de electricidade por centro de custo Luanda 400000 Kz',
  lancamentos: [
    {
      id: 5,
      tipo: 'FSE Electricidade com rateio analítico',
      analise: {
        valor_base_kz: 400_000,
        iva_taxa: '14%',
        iva_valor_kz: 56_000,
        total_fatura_kz: 456_000,
      },
      debitos: [
        {
          conta: '75.2.12',
          nome: 'FSE — Electricidade (ENDE)',
          valor_kz: 400_000,
          classe: '7',
          tipo_conta: 'DESPESA',
        },
        {
          conta: '45.1.2',
          nome: 'Estado — IVA Dedutível',
          valor_kz: 56_000,
          classe: '4',
          tipo_conta: 'ACTIVO',
        },
        {
          conta: '91.1.01',
          nome: 'Analítica — Centro de Custo Luanda (rateio)',
          valor_kz: 400_000,
          classe: '9',
          tipo_conta: 'ANALITICA',
        },
      ],
      creditos: [
        {
          conta: '32.1.1.01',
          nome: 'Fornecedores — ENDE',
          valor_kz: 456_000,
          classe: '3',
          tipo_conta: 'PASSIVO',
        },
        {
          conta: '91.1.01',
          nome: 'Analítica — Centro de Custo Luanda (contrapartida)',
          valor_kz: 400_000,
          classe: '9',
          tipo_conta: 'ANALITICA',
        },
      ],
      validacao: {
        equilibrado: true,
        total_debito_kz: 856_000,
        total_credito_kz: 856_000,
        diferenca_kz: 0,
      },
      alertas: [
        {
          nivel: 'aviso',
          mensagem:
            'Conta classe 9 (91.1.01) — extensão IA para contabilidade analítica. Não existe no PGC oficial (1..8). Validar com plano analítico interno antes de contabilizar.',
          conta: '91.1.01',
        },
        {
          nivel: 'info',
          mensagem: 'Este movimento analítico exige contrapartida interna classe 9 — não integra balancete oficial.',
          conta: '91.1.01',
        },
      ],
      justificacao:
        'Despesa de electricidade (75.2.12, classe 7) + IVA dedutível (45.1.2) por contrapartida de fornecedor (32). Movimento analítico em 91.1.01 (classe 9) é SUGESTÃO da IA para controlo por centro de custo — fora do PGC oficial 1..8. Só contabilizar se a empresa adopta classe 9 internamente; caso contrário, ignorar linhas classe 9 e manter apenas movimento oficial 75/45/32 (ainda equilibrado: 456 000 Kz). Ver GAP classe 9 acima.',
    },
  ],
  responseTime: '0.55s',
  fromCache: false,
} as const;

// Colecção de sucessos
export const MOCK_IA_CLASSIFY_SUCCESSES: readonly (AiClassifySuccess & { readonly kind: 'success' })[] = [
  MOCK_IA_COMPRA_MERCADORIA,
  MOCK_IA_VENDA_MERCADORIA,
  MOCK_IA_SALARIOS,
  MOCK_IA_VIATURA,
  MOCK_IA_CLASSE_9_RATEIO,
] as const;

// ---------------------------------------------------------------------------
// 2) ERROS — 4 casos cobrindo códigos exigidos
// ---------------------------------------------------------------------------

export const MOCK_IA_ERROR_PARSE: AiClassifyError & { readonly kind: 'error' } = {
  kind: 'error',
  query: 'xyz asdf qwerty 123 $$$',
  erro: 'parse_error',
  mensagem:
    'Não foi possível interpretar a descrição. Verifique se indicou tipo de operação, valor em Kz e contraparte (ex: "Compra de mercadoria 1000000 Kz a fornecedor nacional").',
  responseTime: '0.18s',
  raw: '{"error":"LLM output is not valid JSON","raw":"```json {\\"conta\\": ??? }```"}',
} as const;

export const MOCK_IA_ERROR_MODELO_INDISPONIVEL: AiClassifyError & { readonly kind: 'error' } = {
  kind: 'error',
  query: 'Venda de mercadoria 500000 Kz',
  erro: 'modelo_indisponivel',
  mensagem:
    'Motor IA temporariamente indisponível (Ollama timeout após 30s). Tente novamente ou utilize classificação por embeddings como alternativa.',
  responseTime: '30.02s',
} as const;

export const MOCK_IA_ERROR_CONTA_NAO_ENCONTRADA: AiClassifyError & { readonly kind: 'error' } = {
  kind: 'error',
  query: 'Compra de licença de software 200000 Kz conta 99.99',
  erro: 'conta_nao_encontrada',
  mensagem:
    'Conta 99.99 não existe no plano de contas activo. A IA sugeriu classe 9 (analítica) que não tem correspondência no PGC 1..8. Seleccione conta PGC válida ou crie conta analítica antes de lançar.',
  responseTime: '0.62s',
  raw: '{"suggested_account":"99.99","class":"9","reason":"account not in pgvector index"}',
} as const;

export const MOCK_IA_ERROR_VALORES_EM_FALTA: AiClassifyError & { readonly kind: 'error' } = {
  kind: 'error',
  query: 'Pagamento a fornecedor sem valor',
  erro: 'valores_em_falta',
  mensagem:
    'Valor em Kz não informado ou não reconhecido. Indique o montante (ex: "Pagamento a fornecedor 150000 Kz via banco").',
  responseTime: '0.22s',
} as const;

export const MOCK_IA_CLASSIFY_ERRORS: readonly (AiClassifyError & { readonly kind: 'error' })[] = [
  MOCK_IA_ERROR_PARSE,
  MOCK_IA_ERROR_MODELO_INDISPONIVEL,
  MOCK_IA_ERROR_CONTA_NAO_ENCONTRADA,
  MOCK_IA_ERROR_VALORES_EM_FALTA,
] as const;

// União pronta para componentes que discriminam por `kind`
export const MOCK_IA_CLASSIFY_RESULTS: readonly AiClassifyResult[] = [
  ...MOCK_IA_CLASSIFY_SUCCESSES,
  ...MOCK_IA_CLASSIFY_ERRORS,
] as const;

// ---------------------------------------------------------------------------
// 3) Search / embeddings — para AccountingIaService.searchAccounts / classifyEmbedding
// ---------------------------------------------------------------------------

export const MOCK_IA_SEARCH_RESULTS: readonly AiAccountSearchResult[] = [
  {
    similarity: 0.92,
    account: {
      accountCode: '26.1',
      accountName: 'Mercadorias — Armazém Central',
      classNumber: '2',
      className: 'Existências',
      accountType: 'ACTIVO',
      normalBalance: 'DEBIT',
      vatRate: '14%',
      pageRef: 'PGC p. 42',
    },
  },
  {
    similarity: 0.88,
    account: {
      accountCode: '32.1.1.01',
      accountName: 'Fornecedores — Carrinho Supermercado',
      classNumber: '3',
      className: 'Terceiros',
      accountType: 'PASSIVO',
      normalBalance: 'CREDIT',
      vatRate: null,
      pageRef: 'PGC p. 67',
    },
  },
  {
    similarity: 0.85,
    account: {
      accountCode: '45.1.2',
      accountName: 'Estado — IVA Dedutível',
      classNumber: '4',
      className: 'Meios monetários / Estado',
      accountType: 'ACTIVO',
      normalBalance: 'DEBIT',
      vatRate: '14%',
      pageRef: 'PGC p. 89',
    },
  },
  {
    similarity: 0.79,
    account: {
      accountCode: '61.3.1',
      accountName: 'Vendas — Mercadorias (Território Nacional)',
      classNumber: '6',
      className: 'Proveitos',
      accountType: 'RECEITA',
      normalBalance: 'CREDIT',
      vatRate: '14%',
      pageRef: 'PGC p. 112',
    },
  },
] as const;

// ---------------------------------------------------------------------------
// 4) Funções Observable — prontas para injectar em services / testes
// ---------------------------------------------------------------------------

/**
 * Simula POST /api/ia/classification/classify
 * Heurística mock: se query contiver palavra-chave, devolve caso correspondente;
 * caso contrário, devolve parse_error. Nunca faz HTTP real.
 */
export function mockClassify(payload: AiClassifyRequest): Observable<AiClassifyResult> {
  const q = payload.descricao.toLowerCase();

  if (q.includes('mercadoria') && q.includes('compra')) return withDelay(MOCK_IA_COMPRA_MERCADORIA);
  if (q.includes('mercadoria') && q.includes('venda')) return withDelay(MOCK_IA_VENDA_MERCADORIA);
  if (q.includes('salário') || q.includes('salario')) return withDelay(MOCK_IA_SALARIOS);
  if (q.includes('viatura') || q.includes('hilux')) return withDelay(MOCK_IA_VIATURA);
  if (q.includes('rateio') || q.includes('centro de custo') || q.includes('classe 9') || q.includes('91.')) {
    return withDelay(MOCK_IA_CLASSE_9_RATEIO);
  }
  if (q.includes('licença') || q.includes('99.99')) return withDelay(MOCK_IA_ERROR_CONTA_NAO_ENCONTRADA);
  if (q.trim().length < 8) return withDelay(MOCK_IA_ERROR_VALORES_EM_FALTA);

  // fallback: devolve primeiro sucesso para queries genéricas válidas
  if (q.length > 15) return withDelay(MOCK_IA_COMPRA_MERCADORIA);

  return withDelay(MOCK_IA_ERROR_PARSE);
}

export function mockClassifySuccess(payload: AiClassifyRequest): Observable<AiClassifySuccess & { readonly kind: 'success' }> {
  // força sucesso — útil para storybook de componente de movimento
  void payload;
  return withDelay(MOCK_IA_COMPRA_MERCADORIA);
}

export function mockClassifyError(
  code: AiClassifyErrorCode = 'modelo_indisponivel',
): Observable<AiClassifyError & { readonly kind: 'error' }> {
  const map: Record<AiClassifyErrorCode, AiClassifyError & { readonly kind: 'error' }> = {
    parse_error: MOCK_IA_ERROR_PARSE,
    modelo_indisponivel: MOCK_IA_ERROR_MODELO_INDISPONIVEL,
    conta_nao_encontrada: MOCK_IA_ERROR_CONTA_NAO_ENCONTRADA,
    valores_em_falta: MOCK_IA_ERROR_VALORES_EM_FALTA,
    schema_error: { ...MOCK_IA_ERROR_PARSE, erro: 'schema_error' },
    resposta_invalida: { ...MOCK_IA_ERROR_PARSE, erro: 'resposta_invalida' },
    timeout: { ...MOCK_IA_ERROR_MODELO_INDISPONIVEL, erro: 'timeout' },
  };
  return withDelay(map[code]);
}

export function mockSearchAccounts(q: string, limit = 10): Observable<readonly AiAccountSearchResult[]> {
  const query = q.trim().toLowerCase();
  if (query.length === 0) return withDelay(MOCK_IA_SEARCH_RESULTS.slice(0, limit));
  const filtered = MOCK_IA_SEARCH_RESULTS.filter(
    (r) => r.account.accountCode.toLowerCase().includes(query) || r.account.accountName.toLowerCase().includes(query),
  );
  return withDelay(filtered.slice(0, limit));
}

export function mockClassifyEmbedding(
  _payload: AiClassifyRequest & { readonly top?: number },
): Observable<readonly AiAccountSearchResult[]> {
  return withDelay(MOCK_IA_SEARCH_RESULTS);
}

/**
 * Helper para simular erro HTTP que o service converteria em `modelo_indisponivel`.
 * Útil para testar o catchError de AccountingIaService.classify().
 */
export function mockClassifyHttpFailure(): Observable<never> {
  return throwError(() => new Error('Falha de rede simulada (mock)')).pipe(delay(IA_MOCK_DELAY_MS));
}
