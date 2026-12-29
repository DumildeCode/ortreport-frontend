import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import type { Currency, CreateCurrencyRequest, UpdateCurrencyRequest } from '../models/currency.model';
import { CURRENCY_METADATA } from '../models/currency.model';
import { USE_MOCKS } from '../mocks/mock-accounting.service';
import { mockListCurrencies, mockCreateCurrency, mockUpdateCurrency, mockDeleteCurrency, mockGetCurrency } from '../mocks/currencies-mocks';

interface ExchangeRateResponse {
  readonly id: number;
  readonly currencyFrom: string;
  readonly currencyTo: string;
  readonly rate: string;
  readonly rateDate: string;
  readonly source: string;
  readonly createdAt: string;
}

function mapExchangeRateToCurrency(r: ExchangeRateResponse): Currency | null {
  const from = r.currencyFrom.trim().toUpperCase();
  const to = r.currencyTo.trim().toUpperCase();
  const rateNum = Number.parseFloat(r.rate);
  if (!Number.isFinite(rateNum)) return null;

  // Determinar código da moeda estrangeira (não AOA)
  let code: string | null = null;
  let rateForCurrency = rateNum;
  if (from === 'AOA' && to !== 'AOA') {
    code = to;
  } else if (to === 'AOA' && from !== 'AOA') {
    code = from;
    // Se par é USD->AOA 832.5, continua 832.5 (AOA por 1 USD)
  } else if (from !== 'AOA' && to !== 'AOA') {
    // Par não envolve AOA — ignorar para lista de moedas base AOA
    return null;
  } else {
    return null;
  }

  const meta = CURRENCY_METADATA[code];
  const name = meta?.name ?? code;
  const symbol = meta?.symbol ?? code;
  // isBase falso para estrangeiras; AOA base será sintetizada à parte
  return {
    id: r.id,
    code,
    name,
    symbol,
    isBase: false,
    exchangeRate: rateForCurrency,
    isActive: true,
    createdAt: r.createdAt,
    updatedAt: r.rateDate,
  };
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

@Injectable({ providedIn: 'root' })
export class CurrenciesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string {
    return `${this.config.baseUrl}/treasury/exchange-rates`;
  }

  list(): Observable<readonly Currency[]> {
    if (USE_MOCKS) return mockListCurrencies();
    return this.http.get<readonly ExchangeRateResponse[]>(this.base).pipe(
      map((rates) => {
        // Manter apenas a taxa mais recente por moeda (evita duplicados por data).
        const latestByCode = new Map<string, Currency>();
        for (const rate of rates) {
          const mapped = mapExchangeRateToCurrency(rate);
          if (!mapped) continue;
          const current = latestByCode.get(mapped.code);
          if (!current || String(mapped.updatedAt ?? '') >= String(current.updatedAt ?? '')) {
            latestByCode.set(mapped.code, mapped);
          }
        }
        const mapped = [...latestByCode.values()];
        // Garantir moeda base AOA sempre presente (sintetizada, taxa 1)
        const hasAOA = mapped.some((c) => c.code === 'AOA');
        const baseMeta = CURRENCY_METADATA['AOA'];
        const baseCurrency: Currency = {
          id: 0,
          code: 'AOA',
          name: baseMeta.name,
          symbol: baseMeta.symbol,
          isBase: true,
          exchangeRate: 1,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const result = hasAOA ? mapped : [baseCurrency, ...mapped];
        // Ordenar: base primeiro, depois alfabético
        return result.sort((a, b) => {
          if (a.isBase && !b.isBase) return -1;
          if (!a.isBase && b.isBase) return 1;
          return a.code.localeCompare(b.code);
        });
      }),
    );
  }

  getById(id: number): Observable<Currency> {
    if (USE_MOCKS) return mockGetCurrency(id);
    if (id === 0) {
      const base = CURRENCY_METADATA['AOA'];
      const baseCurrency: Currency = {
        id: 0,
        code: 'AOA',
        name: base.name,
        symbol: base.symbol,
        isBase: true,
        exchangeRate: 1,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return new Observable<Currency>((sub) => {
        sub.next(baseCurrency);
        sub.complete();
      });
    }
    return this.http.get<ExchangeRateResponse>(`${this.base}/${id}`).pipe(
      map((r) => {
        const c = mapExchangeRateToCurrency(r);
        if (!c) throw new Error('Moeda não encontrada');
        return c;
      }),
    );
  }

  create(payload: CreateCurrencyRequest): Observable<Currency> {
    if (USE_MOCKS) return mockCreateCurrency(payload);
    const body = {
      currencyFrom: 'AOA',
      currencyTo: payload.code.toUpperCase().trim(),
      rate: payload.exchangeRate,
      rateDate: todayIsoDate(),
      source: 'manual',
    };
    return this.http.post<ExchangeRateResponse>(this.base, body).pipe(
      map((r) => {
        const c = mapExchangeRateToCurrency(r);
        if (!c) throw new Error('Resposta inválida ao criar moeda');
        return c;
      }),
    );
  }

  update(id: number, payload: UpdateCurrencyRequest): Observable<Currency> {
    if (USE_MOCKS) return mockUpdateCurrency(id, payload);
    // ExchangeRates não tem PUT — faz upsert via POST com mesma dupla e data de hoje
    // Precisamos descobrir código da moeda pelo id primeiro
    return new Observable<Currency>((subscriber) => {
      this.getById(id).subscribe({
        next: (existing) => {
          if (existing.isBase) {
            subscriber.error(new Error('Moeda base não pode ser alterada'));
            return;
          }
          const newRate = payload.exchangeRate ?? existing.exchangeRate;
          const body = {
            currencyFrom: 'AOA',
            currencyTo: existing.code,
            rate: newRate,
            rateDate: todayIsoDate(),
            source: 'manual',
          };
          this.http.post<ExchangeRateResponse>(this.base, body).pipe(
            map((r) => {
              const c = mapExchangeRateToCurrency(r);
              if (!c) throw new Error('Resposta inválida ao atualizar moeda');
              // Manter id original para UI não quebrar, mas taxa vem do novo registo
              return { ...c, id: existing.id } as Currency;
            }),
          ).subscribe(subscriber);
        },
        error: (e) => subscriber.error(e),
      });
    });
  }

  delete(id: number): Observable<unknown> {
    if (USE_MOCKS) return mockDeleteCurrency(id);
    // Backend não expõe DELETE para exchange-rates — operação não suportada
    // Retornar erro controlado para UI mostrar 405/422
    return new Observable<unknown>((sub) => {
      sub.error(new Error('Remoção de moeda não suportada pela API — desative a taxa definindo-a como inativa se necessário'));
    });
  }
}
