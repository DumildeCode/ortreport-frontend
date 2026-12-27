/**
 * Mocks de Balancetes — dados simulados como se viessem de GET /api/blancetes
 *
 * Fonte de verdade dos tipos:
 * - src/app/features/accounting/models/blancete.model.ts
 * - src/app/features/accounting/services/blancetes-api.service.ts
 *
 * Regras garantidas:
 * - 5 balancetes com linhas completas (opening, period, accumulated, final)
 * - Fórmula por linha: accumulatedDebit = openingDebit + periodDebit
 *                        accumulatedCredit = openingCredit + periodCredit
 *                        finalDebit  = max(accumulatedDebit - accumulatedCredit, 0)
 *                        finalCredit = max(accumulatedCredit - accumulatedDebit, 0)
 * - Equilíbrio global: Σ accumulatedDebit === Σ accumulatedCredit
 *                       Σ finalDebit    === Σ finalCredit
 * - Estados: idState 1 = PROVISIONAL, 2 = DEFINITIVE (ver isBlanceteDefinitive)
 * - type assertions proibidas em dados HttpClient — mocks tipados exactamente.
 *
 * GAP documentado — Classe 9:
 * > O PGC angolano oficial define classes 1..8 (1 Meios fixos, 2 Existências,
 * > 3 Terceiros, 4 Meios monetários, 5 Capital, 6 Proveitos, 7 Custos,
 * > 8 Resultados). O schema da IA (ortreport-ai-engine) aceita classe 1..9,
 * > onde 9 corresponde a extensão interna para "Contabilidade analítica / Classe 9"
 * > — não existe no PGC oficial. A IA pode sugerir conta classe 9 (ex: 91 Custos
 * > por centro de custo) que não terá correspondência no plano de contas backend
 * > e deve disparar alerta `erro` + erro `conta_nao_encontrada` quando o utilizador
 * > tentar validar. Frontend nunca deve assumir 9 como PGC; exibir aviso dedicado.
 * > Ver ACCOUNTING_FRONTEND_GAPS.md #15 e ia-mocks.ts § Classe 9.
 */

import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import type { Blancete, BlanceteEquilibrium, BlanceteLine, BlancetesType, GenerateBlanceteRequest } from '../models/blancete.model';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export const BLANCETES_MOCK_DELAY_MS = 500;

// ---------------------------------------------------------------------------
// Helpers tipados (sem any)
// ---------------------------------------------------------------------------

function withDelay<T>(data: T, ms: number = BLANCETES_MOCK_DELAY_MS): Observable<T> {
  return of(data).pipe(delay(ms));
}

function notFoundError(entity: string, id: number): Observable<never> {
  return throwError(() => new Error(`${entity} com id=${id} não encontrado (mock)`)).pipe(
    delay(BLANCETES_MOCK_DELAY_MS),
  );
}

// ---------------------------------------------------------------------------
// Tipos de balancete — espelha GET /api/blancetes/types (se existir)
// ---------------------------------------------------------------------------

export const MOCK_BLANCETES_TYPES: readonly BlancetesType[] = [
  {
    id: 1,
    name: 'Balancete Mensal',
    description: 'Balancete mensal por período — saldos de abertura, movimento do período e acumulados',
    status: 1,
    createdAt: '2024-01-01T08:00:00.000Z',
    updatedAt: '2024-01-01T08:00:00.000Z',
  },
  {
    id: 2,
    name: 'Balancete Trimestral',
    description: 'Balancete trimestral acumulado — usado para encerramento intercalar e report trimestral',
    status: 1,
    createdAt: '2024-01-01T08:00:00.000Z',
    updatedAt: '2024-06-01T08:00:00.000Z',
  },
  {
    id: 3,
    name: 'Balancete Anual / Acumulado',
    description: 'Balancete anual acumulado — base para apuramento de resultados e balanço',
    status: 1,
    createdAt: '2024-01-01T08:00:00.000Z',
    updatedAt: '2024-12-01T08:00:00.000Z',
  },
] as const;

// ---------------------------------------------------------------------------
// 5 Balancetes — todos equilibrados
// ---------------------------------------------------------------------------

/**
 * Balancete 1 — Janeiro 2025 — PROVISIONAL
 * 6 linhas. Total acumulado 14 000 000 AOA cada lado. Final 11 500 000 cada lado.
 */
const BLANCETE_JAN_2025: Blancete = {
  id: 1,
  idCompany: 1,
  idBlancetesType: 1,
  idState: 1,
  stateLabel: 'PROVISIONAL',
  generatedBy: 'contab@ort.local',
  createdAt: '2025-02-02T09:00:00.000Z',
  lines: [
    {
      id: 101,
      accountCode: '11.1.1',
      accountDescription: 'Caixa — Sede Luanda (AOA)',
      openingDebitBalance: 2_000_000,
      openingCreditBalance: 0,
      periodDebit: 600_000,
      periodCredit: 300_000,
      accumulatedDebitBalance: 2_600_000,
      accumulatedCreditBalance: 300_000,
      finalBalanceDue: 2_300_000,
      finalCreditBalance: 0,
    },
    {
      id: 102,
      accountCode: '12.1.1',
      accountDescription: 'Depósitos à Ordem — BAI AOA',
      openingDebitBalance: 5_000_000,
      openingCreditBalance: 0,
      periodDebit: 1_400_000,
      periodCredit: 500_000,
      accumulatedDebitBalance: 6_400_000,
      accumulatedCreditBalance: 500_000,
      finalBalanceDue: 5_900_000,
      finalCreditBalance: 0,
    },
    {
      id: 103,
      accountCode: '26.1',
      accountDescription: 'Mercadorias — Armazém Central',
      openingDebitBalance: 4_000_000,
      openingCreditBalance: 0,
      periodDebit: 0,
      periodCredit: 700_000,
      accumulatedDebitBalance: 4_000_000,
      accumulatedCreditBalance: 700_000,
      finalBalanceDue: 3_300_000,
      finalCreditBalance: 0,
    },
    {
      id: 104,
      accountCode: '32.1.1.01',
      accountDescription: 'Fornecedores — Carrinho Supermercado',
      openingDebitBalance: 0,
      openingCreditBalance: 3_500_000,
      periodDebit: 800_000,
      periodCredit: 1_000_000,
      accumulatedDebitBalance: 800_000,
      accumulatedCreditBalance: 4_500_000,
      finalBalanceDue: 0,
      finalCreditBalance: 3_700_000,
    },
    {
      id: 105,
      accountCode: '45.1.1',
      accountDescription: 'Estado — IVA a Pagar (14%)',
      openingDebitBalance: 0,
      openingCreditBalance: 500_000,
      periodDebit: 200_000,
      periodCredit: 500_000,
      accumulatedDebitBalance: 200_000,
      accumulatedCreditBalance: 1_000_000,
      finalBalanceDue: 0,
      finalCreditBalance: 800_000,
    },
    {
      id: 106,
      accountCode: '61.3.1',
      accountDescription: 'Vendas — Mercadorias (Território Nacional)',
      openingDebitBalance: 0,
      openingCreditBalance: 7_000_000,
      periodDebit: 0,
      periodCredit: 0,
      accumulatedDebitBalance: 0,
      accumulatedCreditBalance: 7_000_000,
      finalBalanceDue: 0,
      finalCreditBalance: 7_000_000,
    },
  ],
} as const;

/**
 * Balancete 2 — Fevereiro 2025 — PROVISIONAL
 * 7 linhas. Total acumulado 18 500 000 AOA cada lado. Final 15 300 000 cada lado.
 * Inclui clientes e demonstra variação de IVA.
 */
const BLANCETE_FEV_2025: Blancete = {
  id: 2,
  idCompany: 1,
  idBlancetesType: 1,
  idState: 1,
  stateLabel: 'PROVISIONAL',
  generatedBy: 'contab@ort.local',
  createdAt: '2025-03-03T09:15:00.000Z',
  lines: [
    {
      id: 201,
      accountCode: '11.1.1',
      accountDescription: 'Caixa — Sede Luanda (AOA)',
      openingDebitBalance: 1_800_000,
      openingCreditBalance: 0,
      periodDebit: 400_000,
      periodCredit: 200_000,
      accumulatedDebitBalance: 2_200_000,
      accumulatedCreditBalance: 200_000,
      finalBalanceDue: 2_000_000,
      finalCreditBalance: 0,
    },
    {
      id: 202,
      accountCode: '12.1.1',
      accountDescription: 'Depósitos à Ordem — BAI AOA',
      openingDebitBalance: 6_200_000,
      openingCreditBalance: 0,
      periodDebit: 1_800_000,
      periodCredit: 600_000,
      accumulatedDebitBalance: 8_000_000,
      accumulatedCreditBalance: 600_000,
      finalBalanceDue: 7_400_000,
      finalCreditBalance: 0,
    },
    {
      id: 203,
      accountCode: '21.1.1.01',
      accountDescription: 'Clientes — Sonangol E.P.',
      openingDebitBalance: 2_500_000,
      openingCreditBalance: 0,
      periodDebit: 800_000,
      periodCredit: 300_000,
      accumulatedDebitBalance: 3_300_000,
      accumulatedCreditBalance: 300_000,
      finalBalanceDue: 3_000_000,
      finalCreditBalance: 0,
    },
    {
      id: 204,
      accountCode: '26.1',
      accountDescription: 'Mercadorias — Armazém Central',
      openingDebitBalance: 3_800_000,
      openingCreditBalance: 0,
      periodDebit: 0,
      periodCredit: 900_000,
      accumulatedDebitBalance: 3_800_000,
      accumulatedCreditBalance: 900_000,
      finalBalanceDue: 2_900_000,
      finalCreditBalance: 0,
    },
    {
      id: 205,
      accountCode: '32.1.1.01',
      accountDescription: 'Fornecedores — Carrinho Supermercado',
      openingDebitBalance: 0,
      openingCreditBalance: 4_000_000,
      periodDebit: 900_000,
      periodCredit: 1_200_000,
      accumulatedDebitBalance: 900_000,
      accumulatedCreditBalance: 5_200_000,
      finalBalanceDue: 0,
      finalCreditBalance: 4_300_000,
    },
    {
      id: 206,
      accountCode: '45.1.1',
      accountDescription: 'Estado — IVA a Pagar (14%)',
      openingDebitBalance: 0,
      openingCreditBalance: 900_000,
      periodDebit: 300_000,
      periodCredit: 700_000,
      accumulatedDebitBalance: 300_000,
      accumulatedCreditBalance: 1_600_000,
      finalBalanceDue: 0,
      finalCreditBalance: 1_300_000,
    },
    {
      id: 207,
      accountCode: '61.3.1',
      accountDescription: 'Vendas — Mercadorias (Território Nacional)',
      openingDebitBalance: 0,
      openingCreditBalance: 9_400_000,
      periodDebit: 0,
      periodCredit: 300_000,
      accumulatedDebitBalance: 0,
      accumulatedCreditBalance: 9_700_000,
      finalBalanceDue: 0,
      finalCreditBalance: 9_700_000,
    },
  ],
} as const;

/**
 * Balancete 3 — 1.º Trimestre 2025 — DEFINITIVE
 * 8 linhas. Total acumulado 30 700 000 AOA cada lado. Final 24 900 000 cada lado.
 * Destaque: conta 45.1.1 fica com saldo nulo (IVA totalmente compensado) — caso limite.
 */
const BLANCETE_T1_2025: Blancete = {
  id: 3,
  idCompany: 1,
  idBlancetesType: 2,
  idState: 2,
  stateLabel: 'DEFINITIVE',
  generatedBy: 'admin@ort.local',
  createdAt: '2025-04-05T18:30:00.000Z',
  lines: [
    {
      id: 301,
      accountCode: '11.1.1',
      accountDescription: 'Caixa — Sede Luanda (AOA)',
      openingDebitBalance: 2_200_000,
      openingCreditBalance: 0,
      periodDebit: 400_000,
      periodCredit: 300_000,
      accumulatedDebitBalance: 2_600_000,
      accumulatedCreditBalance: 300_000,
      finalBalanceDue: 2_300_000,
      finalCreditBalance: 0,
    },
    {
      id: 302,
      accountCode: '12.1.1',
      accountDescription: 'Depósitos à Ordem — BAI AOA',
      openingDebitBalance: 5_500_000,
      openingCreditBalance: 0,
      periodDebit: 2_000_000,
      periodCredit: 700_000,
      accumulatedDebitBalance: 7_500_000,
      accumulatedCreditBalance: 700_000,
      finalBalanceDue: 6_800_000,
      finalCreditBalance: 0,
    },
    {
      id: 303,
      accountCode: '26.1',
      accountDescription: 'Mercadorias — Armazém Central',
      openingDebitBalance: 5_000_000,
      openingCreditBalance: 0,
      periodDebit: 0,
      periodCredit: 1_200_000,
      accumulatedDebitBalance: 5_000_000,
      accumulatedCreditBalance: 1_200_000,
      finalBalanceDue: 3_800_000,
      finalCreditBalance: 0,
    },
    {
      id: 304,
      accountCode: '11.3.2',
      accountDescription: 'Imobilizado — Viaturas Ligeiras',
      openingDebitBalance: 12_000_000,
      openingCreditBalance: 0,
      periodDebit: 0,
      periodCredit: 0,
      accumulatedDebitBalance: 12_000_000,
      accumulatedCreditBalance: 0,
      finalBalanceDue: 12_000_000,
      finalCreditBalance: 0,
    },
    {
      id: 305,
      accountCode: '32.1.1.01',
      accountDescription: 'Fornecedores — Carrinho Supermercado',
      openingDebitBalance: 0,
      openingCreditBalance: 5_500_000,
      periodDebit: 1_800_000,
      periodCredit: 2_200_000,
      accumulatedDebitBalance: 1_800_000,
      accumulatedCreditBalance: 7_700_000,
      finalBalanceDue: 0,
      finalCreditBalance: 5_900_000,
    },
    {
      id: 306,
      accountCode: '45.1.1',
      accountDescription: 'Estado — IVA a Pagar (14%)',
      openingDebitBalance: 0,
      openingCreditBalance: 1_200_000,
      periodDebit: 1_800_000,
      periodCredit: 600_000,
      accumulatedDebitBalance: 1_800_000,
      accumulatedCreditBalance: 1_800_000,
      finalBalanceDue: 0,
      finalCreditBalance: 0,
    },
    {
      id: 307,
      accountCode: '43.1.1',
      accountDescription: 'Capital Social — Subscrito e Realizado',
      openingDebitBalance: 0,
      openingCreditBalance: 10_000_000,
      periodDebit: 0,
      periodCredit: 0,
      accumulatedDebitBalance: 0,
      accumulatedCreditBalance: 10_000_000,
      finalBalanceDue: 0,
      finalCreditBalance: 10_000_000,
    },
    {
      id: 308,
      accountCode: '61.3.1',
      accountDescription: 'Vendas — Mercadorias (Território Nacional)',
      openingDebitBalance: 0,
      openingCreditBalance: 8_000_000,
      periodDebit: 0,
      periodCredit: 1_000_000,
      accumulatedDebitBalance: 0,
      accumulatedCreditBalance: 9_000_000,
      finalBalanceDue: 0,
      finalCreditBalance: 9_000_000,
    },
  ],
} as const;

/**
 * Balancete 4 — Acumulado 2024 Encerrado — DEFINITIVE
 * 10 linhas. Total acumulado 31 800 000 AOA cada lado. Final 23 300 000 cada lado.
 * Inclui clientes diversos, dois fornecedores e custo com pessoal — cenário real ERP.
 */
const BLANCETE_2024_DEFINITIVE: Blancete = {
  id: 4,
  idCompany: 1,
  idBlancetesType: 3,
  idState: 2,
  stateLabel: 'DEFINITIVE',
  generatedBy: 'admin@ort.local',
  createdAt: '2025-03-20T17:00:00.000Z',
  lines: [
    {
      id: 401,
      accountCode: '11.1.1',
      accountDescription: 'Caixa — Sede Luanda (AOA)',
      openingDebitBalance: 2_500_000,
      openingCreditBalance: 0,
      periodDebit: 800_000,
      periodCredit: 500_000,
      accumulatedDebitBalance: 3_300_000,
      accumulatedCreditBalance: 500_000,
      finalBalanceDue: 2_800_000,
      finalCreditBalance: 0,
    },
    {
      id: 402,
      accountCode: '12.1.1',
      accountDescription: 'Depósitos à Ordem — BAI AOA',
      openingDebitBalance: 7_000_000,
      openingCreditBalance: 0,
      periodDebit: 3_500_000,
      periodCredit: 1_200_000,
      accumulatedDebitBalance: 10_500_000,
      accumulatedCreditBalance: 1_200_000,
      finalBalanceDue: 9_300_000,
      finalCreditBalance: 0,
    },
    {
      id: 403,
      accountCode: '21.1.1.01',
      accountDescription: 'Clientes — Sonangol E.P.',
      openingDebitBalance: 3_000_000,
      openingCreditBalance: 0,
      periodDebit: 1_500_000,
      periodCredit: 600_000,
      accumulatedDebitBalance: 4_500_000,
      accumulatedCreditBalance: 600_000,
      finalBalanceDue: 3_900_000,
      finalCreditBalance: 0,
    },
    {
      id: 404,
      accountCode: '21.1.1.02',
      accountDescription: 'Clientes — Unitel S.A.',
      openingDebitBalance: 1_800_000,
      openingCreditBalance: 0,
      periodDebit: 700_000,
      periodCredit: 400_000,
      accumulatedDebitBalance: 2_500_000,
      accumulatedCreditBalance: 400_000,
      finalBalanceDue: 2_100_000,
      finalCreditBalance: 0,
    },
    {
      id: 405,
      accountCode: '26.1',
      accountDescription: 'Mercadorias — Armazém Central',
      openingDebitBalance: 5_500_000,
      openingCreditBalance: 0,
      periodDebit: 1_500_000,
      periodCredit: 2_800_000,
      accumulatedDebitBalance: 7_000_000,
      accumulatedCreditBalance: 2_800_000,
      finalBalanceDue: 4_200_000,
      finalCreditBalance: 0,
    },
    {
      id: 406,
      accountCode: '32.1.1.01',
      accountDescription: 'Fornecedores — Carrinho Supermercado',
      openingDebitBalance: 0,
      openingCreditBalance: 6_000_000,
      periodDebit: 1_800_000,
      periodCredit: 2_500_000,
      accumulatedDebitBalance: 1_800_000,
      accumulatedCreditBalance: 8_500_000,
      finalBalanceDue: 0,
      finalCreditBalance: 6_700_000,
    },
    {
      id: 407,
      accountCode: '32.1.1.02',
      accountDescription: 'Fornecedores — Shoprite Angola',
      openingDebitBalance: 0,
      openingCreditBalance: 2_500_000,
      periodDebit: 500_000,
      periodCredit: 900_000,
      accumulatedDebitBalance: 500_000,
      accumulatedCreditBalance: 3_400_000,
      finalBalanceDue: 0,
      finalCreditBalance: 2_900_000,
    },
    {
      id: 408,
      accountCode: '45.1.1',
      accountDescription: 'Estado — IVA a Pagar (14%)',
      openingDebitBalance: 0,
      openingCreditBalance: 800_000,
      periodDebit: 700_000,
      periodCredit: 1_800_000,
      accumulatedDebitBalance: 700_000,
      accumulatedCreditBalance: 2_600_000,
      finalBalanceDue: 0,
      finalCreditBalance: 1_900_000,
    },
    {
      id: 409,
      accountCode: '61.3.1',
      accountDescription: 'Vendas — Mercadorias (Território Nacional)',
      openingDebitBalance: 0,
      openingCreditBalance: 10_500_000,
      periodDebit: 0,
      periodCredit: 1_300_000,
      accumulatedDebitBalance: 0,
      accumulatedCreditBalance: 11_800_000,
      finalBalanceDue: 0,
      finalCreditBalance: 11_800_000,
    },
    {
      id: 410,
      accountCode: '72.2.1',
      accountDescription: 'Custos com Pessoal — Remunerações Base',
      openingDebitBalance: 0,
      openingCreditBalance: 0,
      periodDebit: 1_000_000,
      periodCredit: 0,
      accumulatedDebitBalance: 1_000_000,
      accumulatedCreditBalance: 0,
      finalBalanceDue: 1_000_000,
      finalCreditBalance: 0,
    },
  ],
} as const;

/**
 * Balancete 5 — Abril 2025 — PROVISIONAL com FSE
 * 7 linhas. Total acumulado 14 500 000 AOA cada lado. Final 11 700 000 cada lado.
 * Inclui FSE Electricidade (ENDE) e IVA — cenário típico de fecho mensal parcial.
 */
const BLANCETE_ABR_2025: Blancete = {
  id: 5,
  idCompany: 1,
  idBlancetesType: 1,
  idState: 1,
  stateLabel: 'PROVISIONAL',
  generatedBy: 'contab@ort.local',
  createdAt: '2025-05-03T08:45:00.000Z',
  lines: [
    {
      id: 501,
      accountCode: '11.1.1',
      accountDescription: 'Caixa — Sede Luanda (AOA)',
      openingDebitBalance: 2_000_000,
      openingCreditBalance: 0,
      periodDebit: 300_000,
      periodCredit: 200_000,
      accumulatedDebitBalance: 2_300_000,
      accumulatedCreditBalance: 200_000,
      finalBalanceDue: 2_100_000,
      finalCreditBalance: 0,
    },
    {
      id: 502,
      accountCode: '12.1.1',
      accountDescription: 'Depósitos à Ordem — BAI AOA',
      openingDebitBalance: 5_000_000,
      openingCreditBalance: 0,
      periodDebit: 1_200_000,
      periodCredit: 800_000,
      accumulatedDebitBalance: 6_200_000,
      accumulatedCreditBalance: 800_000,
      finalBalanceDue: 5_400_000,
      finalCreditBalance: 0,
    },
    {
      id: 503,
      accountCode: '26.1',
      accountDescription: 'Mercadorias — Armazém Central',
      openingDebitBalance: 4_000_000,
      openingCreditBalance: 0,
      periodDebit: 400_000,
      periodCredit: 600_000,
      accumulatedDebitBalance: 4_400_000,
      accumulatedCreditBalance: 600_000,
      finalBalanceDue: 3_800_000,
      finalCreditBalance: 0,
    },
    {
      id: 504,
      accountCode: '32.1.1.01',
      accountDescription: 'Fornecedores — Carrinho Supermercado',
      openingDebitBalance: 0,
      openingCreditBalance: 4_500_000,
      periodDebit: 1_000_000,
      periodCredit: 900_000,
      accumulatedDebitBalance: 1_000_000,
      accumulatedCreditBalance: 5_400_000,
      finalBalanceDue: 0,
      finalCreditBalance: 4_400_000,
    },
    {
      id: 505,
      accountCode: '45.1.1',
      accountDescription: 'Estado — IVA a Pagar (14%)',
      openingDebitBalance: 0,
      openingCreditBalance: 500_000,
      periodDebit: 200_000,
      periodCredit: 600_000,
      accumulatedDebitBalance: 200_000,
      accumulatedCreditBalance: 1_100_000,
      finalBalanceDue: 0,
      finalCreditBalance: 900_000,
    },
    {
      id: 506,
      accountCode: '61.3.1',
      accountDescription: 'Vendas — Mercadorias (Território Nacional)',
      openingDebitBalance: 0,
      openingCreditBalance: 6_000_000,
      periodDebit: 0,
      periodCredit: 400_000,
      accumulatedDebitBalance: 0,
      accumulatedCreditBalance: 6_400_000,
      finalBalanceDue: 0,
      finalCreditBalance: 6_400_000,
    },
    {
      id: 507,
      accountCode: '75.2.12',
      accountDescription: 'Fornecimentos e Serviços Externos — Electricidade (ENDE)',
      openingDebitBalance: 0,
      openingCreditBalance: 0,
      periodDebit: 400_000,
      periodCredit: 0,
      accumulatedDebitBalance: 400_000,
      accumulatedCreditBalance: 0,
      finalBalanceDue: 400_000,
      finalCreditBalance: 0,
    },
  ],
} as const;

// Colecção principal — ordem cronológica inversa (mais recente primeiro, como lista da API)
export const MOCK_BLANCETES: readonly Blancete[] = [
  BLANCETE_ABR_2025,
  BLANCETE_2024_DEFINITIVE,
  BLANCETE_T1_2025,
  BLANCETE_FEV_2025,
  BLANCETE_JAN_2025,
] as const;

// ---------------------------------------------------------------------------
// Equilíbrio por balancete — espelha GET /api/blancetes/{id}/equilibrium
// Cada um com difference 0 (equilibrado)
// ---------------------------------------------------------------------------

export const MOCK_BLANCETE_EQUILIBRIUMS: Readonly<Record<number, BlanceteEquilibrium>> = {
  1: {
    balanced: true,
    totalAccumulatedDebit: 14_000_000,
    totalAccumulatedCredit: 14_000_000,
    difference: 0,
    lineCount: 6,
  },
  2: {
    balanced: true,
    totalAccumulatedDebit: 18_500_000,
    totalAccumulatedCredit: 18_500_000,
    difference: 0,
    lineCount: 7,
  },
  3: {
    balanced: true,
    totalAccumulatedDebit: 30_700_000,
    totalAccumulatedCredit: 30_700_000,
    difference: 0,
    lineCount: 8,
  },
  4: {
    balanced: true,
    totalAccumulatedDebit: 31_800_000,
    totalAccumulatedCredit: 31_800_000,
    difference: 0,
    lineCount: 10,
  },
  5: {
    balanced: true,
    totalAccumulatedDebit: 14_500_000,
    totalAccumulatedCredit: 14_500_000,
    difference: 0,
    lineCount: 7,
  },
} as const;

// ---------------------------------------------------------------------------
// Funções que retornam Observable com delay — prontas para injectar em services
// ---------------------------------------------------------------------------

export function mockListBlancetes(): Observable<readonly Blancete[]> {
  return withDelay(MOCK_BLANCETES);
}

export function mockListBlancetesTypes(): Observable<readonly BlancetesType[]> {
  return withDelay(MOCK_BLANCETES_TYPES);
}

export function mockGetBlanceteById(id: number): Observable<Blancete> {
  const found = MOCK_BLANCETES.find((b) => b.id === id);
  if (!found) return notFoundError('Balancete', id);
  return withDelay(found);
}

export function mockCheckEquilibrium(id: number): Observable<BlanceteEquilibrium> {
  const eq = MOCK_BLANCETE_EQUILIBRIUMS[id];
  if (!eq) return notFoundError('Balancete (equilíbrio)', id) as unknown as Observable<BlanceteEquilibrium>;
  return withDelay(eq);
}

export function mockGenerateBlancete(payload: GenerateBlanceteRequest): Observable<{
  readonly jobId: string;
  readonly status: string;
  readonly link: string;
}> {
  // Simula geração assíncrona — publisher.publishGenerateBlancete no backend
  const jobId = `mock-job-${Date.now()}-${payload.idBlancetesType}`;
  return withDelay({
    jobId,
    status: 'PENDING',
    link: `/api/jobs/${jobId}`,
  });
}

export function mockMakeDefinitive(id: number): Observable<Blancete> {
  const found = MOCK_BLANCETES.find((b) => b.id === id);
  if (!found) return notFoundError('Balancete', id) as unknown as Observable<Blancete>;
  if (found.idState === 2) {
    return throwError(() => new Error(`Balancete id=${id} já é DEFINITIVE (mock)`)).pipe(
      delay(BLANCETES_MOCK_DELAY_MS),
    );
  }
  const definitive: Blancete = {
    ...found,
    idState: 2,
    stateLabel: 'DEFINITIVE',
  };
  return withDelay(definitive);
}
