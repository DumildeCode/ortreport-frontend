export interface Currency {
  readonly id: number;
  readonly code: string; // ISO 4217: AOA, USD, EUR, GBP, BRL, ZAR
  readonly name: string;
  readonly symbol: string;
  readonly isBase: boolean;
  readonly exchangeRate: number; // taxa face à moeda base (AOA = 1)
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateCurrencyRequest {
  readonly code: string;
  readonly name: string;
  readonly symbol: string;
  readonly exchangeRate: number;
  readonly isBase?: boolean;
}

export interface UpdateCurrencyRequest {
  readonly name?: string;
  readonly symbol?: string;
  readonly exchangeRate?: number;
  readonly isActive?: boolean;
}

/**
 * Metadados estáticos de moedas (UI config) — nome/símbolo são labels visuais permitidos (§22).
 * Taxas (exchangeRate) NÃO podem ser hardcoded em execução normal — vêm de GET /api/treasury/exchange-rates.
 */
export const CURRENCY_METADATA: Readonly<Record<string, { readonly name: string; readonly symbol: string; readonly isBase: boolean }>> = {
  AOA: { name: 'Kwanza Angolano', symbol: 'Kz', isBase: true },
  USD: { name: 'Dólar Americano', symbol: '$', isBase: false },
  EUR: { name: 'Euro', symbol: '€', isBase: false },
  GBP: { name: 'Libra Esterlina', symbol: '£', isBase: false },
  BRL: { name: 'Real Brasileiro', symbol: 'R$', isBase: false },
  ZAR: { name: 'Rand Sul-Africano', symbol: 'R', isBase: false },
} as const;

/**
 * @deprecated — Mantido apenas para TEST ONLY (mocks/fixtures). Não usar em runtime normal.
 * Taxas aqui são fake e violam §21 se usadas em produção.
 */
export const DEFAULT_CURRENCIES: readonly Pick<Currency, 'code' | 'name' | 'symbol' | 'exchangeRate' | 'isBase'>[] = [
  { code: 'AOA', name: 'Kwanza Angolano', symbol: 'Kz', exchangeRate: 1, isBase: true },
  { code: 'USD', name: 'Dólar Americano', symbol: '$', exchangeRate: 832.5, isBase: false },
  { code: 'EUR', name: 'Euro', symbol: '€', exchangeRate: 910.25, isBase: false },
  { code: 'GBP', name: 'Libra Esterlina', symbol: '£', exchangeRate: 1050.0, isBase: false },
  { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$', exchangeRate: 165.8, isBase: false },
  { code: 'ZAR', name: 'Rand Sul-Africano', symbol: 'R', exchangeRate: 48.5, isBase: false },
] as const;
