import type { Currency, CreateCurrencyRequest, UpdateCurrencyRequest } from '../models/currency.model';
import { DEFAULT_CURRENCIES } from '../models/currency.model';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

const MOCK_DELAY = 350;
function withDelay<T>(data: T): Observable<T> { return of(data).pipe(delay(MOCK_DELAY)); }

let idSeq = 10;
const MOCK_CURRENCIES: Currency[] = DEFAULT_CURRENCIES.map((c, idx) => ({
  id: idx + 1,
  code: c.code,
  name: c.name,
  symbol: c.symbol,
  isBase: c.isBase,
  exchangeRate: c.exchangeRate,
  isActive: true,
  createdAt: new Date(Date.now() - (20 - idx) * 86400000).toISOString(),
  updatedAt: new Date().toISOString(),
}));

export function mockListCurrencies(): Observable<readonly Currency[]> { return withDelay([...MOCK_CURRENCIES]); }
export function mockGetCurrency(id: number): Observable<Currency> {
  const found = MOCK_CURRENCIES.find(c => c.id === id);
  return found ? withDelay(found) : throwError(() => new Error('Moeda não encontrada')).pipe(delay(MOCK_DELAY)) as unknown as Observable<Currency>;
}
export function mockCreateCurrency(payload: CreateCurrencyRequest): Observable<Currency> {
  if (MOCK_CURRENCIES.some(c => c.code === payload.code.toUpperCase())) {
    return throwError(() => new Error(`Moeda ${payload.code} já existe`)).pipe(delay(MOCK_DELAY)) as unknown as Observable<Currency>;
  }
  const created: Currency = {
    id: ++idSeq,
    code: payload.code.toUpperCase(),
    name: payload.name,
    symbol: payload.symbol,
    isBase: payload.isBase ?? false,
    exchangeRate: payload.exchangeRate,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  MOCK_CURRENCIES.push(created);
  return withDelay(created);
}
export function mockUpdateCurrency(id: number, payload: UpdateCurrencyRequest): Observable<Currency> {
  const idx = MOCK_CURRENCIES.findIndex(c => c.id === id);
  if (idx === -1) return throwError(() => new Error('Moeda não encontrada')).pipe(delay(MOCK_DELAY)) as unknown as Observable<Currency>;
  const updated = { ...MOCK_CURRENCIES[idx], ...payload, updatedAt: new Date().toISOString() } as Currency;
  MOCK_CURRENCIES[idx] = updated;
  return withDelay(updated);
}
export function mockDeleteCurrency(id: number): Observable<unknown> {
  const idx = MOCK_CURRENCIES.findIndex(c => c.id === id);
  if (idx === -1) return throwError(() => new Error('Moeda não encontrada')).pipe(delay(MOCK_DELAY)) as unknown as Observable<unknown>;
  if (MOCK_CURRENCIES[idx].isBase) return throwError(() => new Error('Moeda base não pode ser removida')).pipe(delay(MOCK_DELAY)) as unknown as Observable<unknown>;
  MOCK_CURRENCIES.splice(idx, 1);
  return withDelay({ success: true });
}
