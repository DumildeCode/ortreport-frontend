/**
 * TASK 4 — Provider Switching centralizado
 * Valores: MOCK (desenvolvimento sem backend) vs API (backend real)
 * O switch NUNCA deve estar espalhado por centenas de componentes.
 * Centralizado aqui + AccountingDataProvider.
 */

export type AccountingDataMode = 'MOCK' | 'API';

/**
 * Flag global — MOCK enquanto API não estiver disponível.
 * Quando backend voltar (http://localhost:8081/swagger-ui.html acessível):
 * 1. mudar para 'API'
 * 2. nenhuma tela precisa ser reconstruída (mesma interface)
 */
export const ACCOUNTING_DATA_MODE: AccountingDataMode = 'API';

/** Helper para checar modo */
export function isMockMode(): boolean {
  return ACCOUNTING_DATA_MODE === 'MOCK';
}

export function isApiMode(): boolean {
  return ACCOUNTING_DATA_MODE === 'API';
}
