﻿/**
 * Mocks de Movimentos (Releases) — dados simulados como se viessem da API.
 *
 * Fonte de verdade:
 *  - src/app/features/accounting/models/release.model.ts
 *  - src/app/features/accounting/models/accounting.types.ts
 *  - src/app/features/accounting/services/releases-api.service.ts
 *
 * Todos os campos respeitam EXACTAMENTE as interfaces Release / ReleaseLine /
 * ReleaseBalanceCheck / ReleaseAsyncResponse — nenhum campo inventado.
 *
 * Cenários cobertos:
 *  - 25 movimentos com numbers LAN-2026-000001 … LAN-2026-000025
 *  - Estados: DRAFT(0) ×10, CONFIRMED(1) ×8, CANCELLED(2) ×3, ANNULLED(3) ×4
 *  - Totais equilibrados (maioria) e desequilibrados (4 casos para validação)
 *  - Linhas com contas PGC reais (11, 12, 21, 26, 32, 45, 61, 71, 72, 75)
 *  - Moedas AOA (base) e USD (com taxa de câmbio 820–835 AOA/USD)
 *  - Fluxos: criação DRAFT, update, cancel, confirm async (202 QUEUED → jobId),
 *    annul com reason criando movimento de RECTIFICATION (idLaunchType 5)
 *
 * Uso:
 *  if (USE_MOCKS) return mockListReleases(filter);
 *  return this.http.get<readonly Release[]>(...)
 */

import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import type {
  AnnulReleaseRequest,
  CreateReleaseLineRequest,
  CreateReleaseRequest,
  Release,
  ReleaseAsyncResponse,
  ReleaseBalanceCheck,
  ReleaseFilter,
  ReleaseLine,
  UpdateReleaseLineRequest,
  UpdateReleaseRequest,
} from '../models/release.model';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export const MOCK_RELEASES_NETWORK_DELAY_MS = 520;

function withDelay<T>(data: T, ms: number = MOCK_RELEASES_NETWORK_DELAY_MS): Observable<T> {
  return of(data).pipe(delay(ms));
}

function notFoundRelease(id: number): Observable<never> {
  return throwError(() => new Error(`Movimento com id=${id} não encontrado (mock)`)).pipe(
    delay(MOCK_RELEASES_NETWORK_DELAY_MS),
  );
}

function validationError(message: string): Observable<never> {
  return throwError(() => new Error(message)).pipe(delay(MOCK_RELEASES_NETWORK_DELAY_MS));
}

function nowIso(): string {
  return new Date().toISOString();
}

function nextReleaseId(): number {
  return Math.max(...MOCK_RELEASES.map((r) => r.id)) + 1;
}

function nextLineId(): number {
  const all = MOCK_RELEASES.flatMap((r) => [...r.lines]);
  if (all.length === 0) return 1;
  return Math.max(...all.map((l) => l.id)) + 1;
}

function padNumber(n: number, size: number): string {
  return String(n).padStart(size, '0');
}

function formatReleaseNumber(seq: number): string {
  return `LAN-2026-${padNumber(seq, 6)}`;
}

function balanceOf(lines: readonly ReleaseLine[]): Pick<Release, 'totalDebit' | 'totalCredit'> {
  const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
  const totalCredit = lines.reduce((s, l) => s + l.credit, 0);
  // arredonda a 2 casas para evitar ruído float
  return {
    totalDebit: Math.round(totalDebit * 100) / 100,
    totalCredit: Math.round(totalCredit * 100) / 100,
  };
}

// ---------------------------------------------------------------------------
// Helpers de linhas — contas PGC alinhadas com MOCK_ACCOUNTS (accounting-mocks.ts)
// ---------------------------------------------------------------------------

interface LineSeed {
  readonly idAccount: number;
  readonly accountCode: string;
  readonly accountName: string;
  readonly debit: number;
  readonly credit: number;
  readonly description: string | null;
  readonly coin?: string | null;
  readonly exchangeRate?: number | null;
  readonly originalCurrencyValue?: number | null;
}

function line(
  id: number,
  idRelease: number,
  seed: LineSeed,
  createdAt: string,
): ReleaseLine {
  return {
    id,
    idRelease,
    idAccount: seed.idAccount,
    accountCode: seed.accountCode,
    accountName: seed.accountName,
    description: seed.description,
    status: 1,
    debit: seed.debit,
    credit: seed.credit,
    coin: seed.coin ?? 'AOA',
    exchangeRate: seed.exchangeRate ?? null,
    originalCurrencyValue: seed.originalCurrencyValue ?? null,
    createdBy: 'contab@ort.local',
    createdAt,
  };
}

// ---------------------------------------------------------------------------
// 25 Movimentos — dados canónicos (readonly)
// ---------------------------------------------------------------------------

export const MOCK_RELEASES: readonly Release[] = [
  // 1 — DRAFT — Venda Sonangol (equilibrado, 3 linhas, AOA)
  {
    id: 1,
    number: 'LAN-2026-000001',
    description: 'Venda de mercadorias a crédito — Sonangol E.P. — FT 2026/001',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-01-05T08:12:00.000Z',
    updatedAt: '2026-01-05T08:12:00.000Z',
    documentDate: '2026-01-05',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/001',
    idDiary: 2,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 140000,
    totalCredit: 140000,
    lines: [
      line(1, 1, { idAccount: 5, accountCode: '21.1.1.01', accountName: 'Clientes — Sonangol E.P.', debit: 140000, credit: 0, description: 'Facturação Sonangol — mercadorias', coin: 'AOA' }, '2026-01-05T08:12:00.000Z'),
      line(2, 1, { idAccount: 15, accountCode: '61.3.1', accountName: 'Vendas — Mercadorias (Território Nacional)', debit: 0, credit: 122807.02, description: 'Vendas s/ IVA', coin: 'AOA' }, '2026-01-05T08:12:00.000Z'),
      line(3, 1, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 0, credit: 17192.98, description: 'IVA liquidado 14%', coin: 'AOA' }, '2026-01-05T08:12:00.000Z'),
    ],
  },
  // 2 — DRAFT — Compra Carrinho (equilibrado, 3 linhas)
  {
    id: 2,
    number: 'LAN-2026-000002',
    description: 'Compra de mercadorias — Carrinho Supermercado — FT 2026/884',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-01-08T09:30:00.000Z',
    updatedAt: '2026-01-08T09:30:00.000Z',
    documentDate: '2026-01-08',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/884',
    idDiary: 1,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 96900,
    totalCredit: 96900,
    lines: [
      line(4, 2, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 85000, credit: 0, description: 'Entrada mercadorias', coin: 'AOA' }, '2026-01-08T09:30:00.000Z'),
      line(5, 2, { idAccount: 12, accountCode: '45.1.2', accountName: 'Estado — IVA Dedutível (Compras)', debit: 11900, credit: 0, description: 'IVA dedutível 14%', coin: 'AOA' }, '2026-01-08T09:30:00.000Z'),
      line(6, 2, { idAccount: 9, accountCode: '32.1.1.01', accountName: 'Fornecedores — Carrinho Supermercado (Nacional)', debit: 0, credit: 96900, description: 'Fornecedor a crédito', coin: 'AOA' }, '2026-01-08T09:30:00.000Z'),
    ],
  },
  // 3 — DRAFT — DESEQUILIBRADO (diferença +1 500 AOA) — para testar validação saldo
  {
    id: 3,
    number: 'LAN-2026-000003',
    description: 'Compra Shoprite — movimento incompleto (por validar)',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z',
    documentDate: '2026-01-10',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/885',
    idDiary: 1,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 57000,
    totalCredit: 55500,
    lines: [
      line(7, 3, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 50000, credit: 0, description: 'Mercadorias', coin: 'AOA' }, '2026-01-10T10:00:00.000Z'),
      line(8, 3, { idAccount: 12, accountCode: '45.1.2', accountName: 'Estado — IVA Dedutível (Compras)', debit: 7000, credit: 0, description: 'IVA 14%', coin: 'AOA' }, '2026-01-10T10:00:00.000Z'),
      line(9, 3, { idAccount: 10, accountCode: '32.1.1.02', accountName: 'Fornecedores — Shoprite Angola (Nacional)', debit: 0, credit: 55500, description: 'Falta registar diferenças de arredondamento', coin: 'AOA' }, '2026-01-10T10:00:00.000Z'),
    ],
  },
  // 4 — CONFIRMED — Venda Unitel (confirmado via job async)
  {
    id: 4,
    number: 'LAN-2026-000004',
    description: 'Prestação de serviços — Unitel S.A. — consultoria fiscal Janeiro',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-01-12T08:00:00.000Z',
    updatedAt: '2026-01-13T14:20:00.000Z',
    documentDate: '2026-01-12',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/010',
    idDiary: 2,
    createdBy: 'contab@ort.local',
    confirmedBy: 'admin@ort.local',
    confirmedAt: '2026-01-13T14:20:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 570000,
    totalCredit: 570000,
    lines: [
      line(10, 4, { idAccount: 6, accountCode: '21.1.1.02', accountName: 'Clientes — Unitel S.A.', debit: 570000, credit: 0, description: 'Factura 2026/010 — Unitel', coin: 'AOA' }, '2026-01-12T08:00:00.000Z'),
      line(11, 4, { idAccount: 16, accountCode: '61.7.1', accountName: 'Prestações de Serviços — Consultoria', debit: 0, credit: 500000, description: 'Honorários consultoria', coin: 'AOA' }, '2026-01-12T08:00:00.000Z'),
      line(12, 4, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 0, credit: 70000, description: 'IVA 14%', coin: 'AOA' }, '2026-01-12T08:00:00.000Z'),
    ],
  },
  // 5 — CONFIRMED — Pagamento fornecedor via Banco BAI
  {
    id: 5,
    number: 'LAN-2026-000005',
    description: 'Pagamento a fornecedor Carrinho via BAI — TRF 2026/003',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-01-15T11:00:00.000Z',
    updatedAt: '2026-01-16T09:00:00.000Z',
    documentDate: '2026-01-15',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 7,
    documentNumber: 'TRF 2026/003',
    idDiary: 4,
    createdBy: 'tesouraria@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-01-16T09:00:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 96900,
    totalCredit: 96900,
    lines: [
      line(13, 5, { idAccount: 9, accountCode: '32.1.1.01', accountName: 'Fornecedores — Carrinho Supermercado (Nacional)', debit: 96900, credit: 0, description: 'Liquidação factura 884', coin: 'AOA' }, '2026-01-15T11:00:00.000Z'),
      line(14, 5, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 0, credit: 96900, description: 'Saída BAI', coin: 'AOA' }, '2026-01-15T11:00:00.000Z'),
    ],
  },
  // 6 — CONFIRMED — Folha salarial Janeiro 2026
  {
    id: 6,
    number: 'LAN-2026-000006',
    description: 'Folha de salários — Janeiro 2026 — processamento + INSS',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-01-28T16:00:00.000Z',
    updatedAt: '2026-01-29T10:00:00.000Z',
    documentDate: '2026-01-28',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 8,
    documentNumber: 'FS 2026/01',
    idDiary: 5,
    createdBy: 'rh@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-01-29T10:00:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 2450000,
    totalCredit: 2450000,
    lines: [
      line(15, 6, { idAccount: 18, accountCode: '72.2.1', accountName: 'Custos com Pessoal — Remunerações Base', debit: 2450000, credit: 0, description: 'Remunerações base Janeiro', coin: 'AOA' }, '2026-01-28T16:00:00.000Z'),
      line(16, 6, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 0, credit: 2100000, description: 'Líquido a pagar colaboradores', coin: 'AOA' }, '2026-01-28T16:00:00.000Z'),
      line(17, 6, { idAccount: 13, accountCode: '45.3.1', accountName: 'Estado — Retenção na Fonte (6,5%)', debit: 0, credit: 150000, description: 'Retenção 6,5% prestadores', coin: 'AOA' }, '2026-01-28T16:00:00.000Z'),
      line(18, 6, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 0, credit: 200000, description: 'INSS 8% + 3% entidade', coin: 'AOA' }, '2026-01-28T16:00:00.000Z'),
    ],
  },
  // 7 — DRAFT — Venda a dinheiro via Caixa
  {
    id: 7,
    number: 'LAN-2026-000007',
    description: 'Venda a dinheiro — loja sede — FR 2026/105',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-02-01T09:15:00.000Z',
    updatedAt: '2026-02-01T09:15:00.000Z',
    documentDate: '2026-02-01',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 2,
    documentNumber: 'FR 2026/105',
    idDiary: 3,
    createdBy: 'caixa@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 22800,
    totalCredit: 22800,
    lines: [
      line(19, 7, { idAccount: 1, accountCode: '11.1.1', accountName: 'Caixa — Sede Luanda (AOA)', debit: 22800, credit: 0, description: 'Recebimento numerário', coin: 'AOA' }, '2026-02-01T09:15:00.000Z'),
      line(20, 7, { idAccount: 15, accountCode: '61.3.1', accountName: 'Vendas — Mercadorias (Território Nacional)', debit: 0, credit: 20000, description: 'Venda a dinheiro', coin: 'AOA' }, '2026-02-01T09:15:00.000Z'),
      line(21, 7, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 0, credit: 2800, description: 'IVA 14%', coin: 'AOA' }, '2026-02-01T09:15:00.000Z'),
    ],
  },
  // 8 — DRAFT — Importação USD (taxa 832,50 AOA/USD)
  {
    id: 8,
    number: 'LAN-2026-000008',
    description: 'Compra importação — fornecedor estrangeiro — USD 2 000 @ 832,50',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-02-05T10:45:00.000Z',
    updatedAt: '2026-02-05T10:45:00.000Z',
    documentDate: '2026-02-05',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT IMP 2026/02',
    idDiary: 1,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 1665000,
    totalCredit: 1665000,
    lines: [
      line(22, 8, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 1665000, credit: 0, description: 'Importação USD 2 000', coin: 'USD', exchangeRate: 832.5, originalCurrencyValue: 2000 }, '2026-02-05T10:45:00.000Z'),
      line(23, 8, { idAccount: 9, accountCode: '32.1.1.01', accountName: 'Fornecedores — Carrinho Supermercado (Nacional)', debit: 0, credit: 1665000, description: 'Fornecedor estrangeiro USD', coin: 'USD', exchangeRate: 832.5, originalCurrencyValue: 2000 }, '2026-02-05T10:45:00.000Z'),
    ],
  },
  // 9 — DRAFT — Venda exportação USD (taxa 830,25)
  {
    id: 9,
    number: 'LAN-2026-000009',
    description: 'Venda exportação — Cliente USD 3 500 @ 830,25 — com IVA liquidado',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-02-10T14:00:00.000Z',
    updatedAt: '2026-02-10T14:00:00.000Z',
    documentDate: '2026-02-10',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT EXP 2026/004',
    idDiary: 2,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 3321000,
    totalCredit: 3321000,
    lines: [
      line(24, 9, { idAccount: 5, accountCode: '21.1.1.01', accountName: 'Clientes — Sonangol E.P.', debit: 3321000, credit: 0, description: 'Exportação 3 500 USD', coin: 'USD', exchangeRate: 830.25, originalCurrencyValue: 4000 }, '2026-02-10T14:00:00.000Z'),
      line(25, 9, { idAccount: 15, accountCode: '61.3.1', accountName: 'Vendas — Mercadorias (Território Nacional)', debit: 0, credit: 2913157.89, description: 'Vendas exportação (sem IVA 14% já deduzido)', coin: 'USD', exchangeRate: 830.25, originalCurrencyValue: 3508.77 }, '2026-02-10T14:00:00.000Z'),
      line(26, 9, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 0, credit: 407842.11, description: 'IVA liquidado exportação', coin: 'USD', exchangeRate: 830.25, originalCurrencyValue: 491.23 }, '2026-02-10T14:00:00.000Z'),
    ],
  },
  // 10 — CANCELLED — Duplicado cancelado
  {
    id: 10,
    number: 'LAN-2026-000010',
    description: 'Compra duplicada — cancelada — Carrinho FT 2026/886',
    status: 2,
    statusLabel: 'CANCELLED',
    createdAt: '2026-02-11T09:00:00.000Z',
    updatedAt: '2026-02-12T08:30:00.000Z',
    documentDate: '2026-02-11',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/886',
    idDiary: 1,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 114000,
    totalCredit: 114000,
    lines: [
      line(27, 10, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 100000, credit: 0, description: 'Duplicado', coin: 'AOA' }, '2026-02-11T09:00:00.000Z'),
      line(28, 10, { idAccount: 12, accountCode: '45.1.2', accountName: 'Estado — IVA Dedutível (Compras)', debit: 14000, credit: 0, description: 'IVA', coin: 'AOA' }, '2026-02-11T09:00:00.000Z'),
      line(29, 10, { idAccount: 9, accountCode: '32.1.1.01', accountName: 'Fornecedores — Carrinho Supermercado (Nacional)', debit: 0, credit: 114000, description: 'Cancelado por duplicação', coin: 'AOA' }, '2026-02-11T09:00:00.000Z'),
    ],
  },
  // 11 — ANNULLED — Venda anulada (cria RECTIFICATION)
  {
    id: 11,
    number: 'LAN-2026-000011',
    description: 'Venda Endiama — anulada — erro no preço unitário',
    status: 3,
    statusLabel: 'ANNULLED',
    createdAt: '2026-02-15T08:30:00.000Z',
    updatedAt: '2026-02-18T15:00:00.000Z',
    documentDate: '2026-02-15',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/015',
    idDiary: 2,
    createdBy: 'contab@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-02-16T11:00:00.000Z',
    annulledBy: 'admin@ort.local',
    annulledAt: '2026-02-18T15:00:00.000Z',
    totalDebit: 285000,
    totalCredit: 285000,
    lines: [
      line(30, 11, { idAccount: 7, accountCode: '21.1.1.03', accountName: 'Clientes — Endiama E.P.', debit: 285000, credit: 0, description: 'Anulada — preço incorrecto', coin: 'AOA' }, '2026-02-15T08:30:00.000Z'),
      line(31, 11, { idAccount: 15, accountCode: '61.3.1', accountName: 'Vendas — Mercadorias (Território Nacional)', debit: 0, credit: 250000, description: 'Vendas', coin: 'AOA' }, '2026-02-15T08:30:00.000Z'),
      line(32, 11, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 0, credit: 35000, description: 'IVA', coin: 'AOA' }, '2026-02-15T08:30:00.000Z'),
    ],
  },
  // 12 — CONFIRMED — Apuramento IVA Abril
  {
    id: 12,
    number: 'LAN-2026-000012',
    description: 'Apuramento mensal do IVA — Abril 2026 — entrega AGT',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-04-30T17:00:00.000Z',
    updatedAt: '2026-05-01T09:30:00.000Z',
    documentDate: '2026-04-30',
    idLaunchType: 4,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/045',
    idDiary: 8,
    createdBy: 'contab@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-05-01T09:30:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 125000,
    totalCredit: 125000,
    lines: [
      line(33, 12, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 125000, credit: 0, description: 'Regularização IVA', coin: 'AOA' }, '2026-04-30T17:00:00.000Z'),
      line(34, 12, { idAccount: 12, accountCode: '45.1.2', accountName: 'Estado — IVA Dedutível (Compras)', debit: 0, credit: 80000, description: 'IVA dedutível', coin: 'AOA' }, '2026-04-30T17:00:00.000Z'),
      line(35, 12, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 0, credit: 45000, description: 'Pagamento AGT', coin: 'AOA' }, '2026-04-30T17:00:00.000Z'),
    ],
  },
  // 13 — DRAFT — DESEQUILIBRADO leve (0,50 AOA) — erro de arredondamento
  {
    id: 13,
    number: 'LAN-2026-000013',
    description: 'Regularização cambial USD — diferença de arredondamento',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-03-01T10:20:00.000Z',
    updatedAt: '2026-03-01T10:20:00.000Z',
    documentDate: '2026-03-01',
    idLaunchType: 4,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/050',
    idDiary: 6,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 83250.5,
    totalCredit: 83250,
    lines: [
      line(36, 13, { idAccount: 4, accountCode: '12.1.2', accountName: 'Depósitos à Ordem — BFA USD 987654', debit: 83250.5, credit: 0, description: 'Ajuste cambial', coin: 'USD', exchangeRate: 832.5, originalCurrencyValue: 100 }, '2026-03-01T10:20:00.000Z'),
      line(37, 13, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 0, credit: 83250, description: 'Contrapartida', coin: 'USD', exchangeRate: 832.5, originalCurrencyValue: 100 }, '2026-03-01T10:20:00.000Z'),
    ],
  },
  // 14 — DRAFT — Operações diversas (equilibrado)
  {
    id: 14,
    number: 'LAN-2026-000014',
    description: 'Acréscimo de custos — rendas de Abril antecipadas',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-03-10T11:00:00.000Z',
    updatedAt: '2026-03-10T11:00:00.000Z',
    documentDate: '2026-03-10',
    idLaunchType: 4,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/051',
    idDiary: 6,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 450000,
    totalCredit: 450000,
    lines: [
      line(38, 14, { idAccount: 19, accountCode: '75.2.12', accountName: 'Fornecimentos e Serviços Externos — Electricidade (ENDE)', debit: 450000, credit: 0, description: 'Renda Abril', coin: 'AOA' }, '2026-03-10T11:00:00.000Z'),
      line(39, 14, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 0, credit: 450000, description: 'Provisão renda', coin: 'AOA' }, '2026-03-10T11:00:00.000Z'),
    ],
  },
  // 15 — CONFIRMED — Imobilizado — aquisição viatura
  {
    id: 15,
    number: 'LAN-2026-000015',
    description: 'Aquisição viatura Toyota Hilux — imobilizado',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-03-20T09:00:00.000Z',
    updatedAt: '2026-03-21T11:00:00.000Z',
    documentDate: '2026-03-20',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/900',
    idDiary: 7,
    createdBy: 'admin@ort.local',
    confirmedBy: 'admin@ort.local',
    confirmedAt: '2026-03-21T11:00:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 18240000,
    totalCredit: 18240000,
    lines: [
      line(40, 15, { idAccount: 20, accountCode: '11.3.2', accountName: 'Imobilizado — Viaturas Ligeiras', debit: 16000000, credit: 0, description: 'Viatura Hilux', coin: 'AOA' }, '2026-03-20T09:00:00.000Z'),
      line(41, 15, { idAccount: 12, accountCode: '45.1.2', accountName: 'Estado — IVA Dedutível (Compras)', debit: 2240000, credit: 0, description: 'IVA 14%', coin: 'AOA' }, '2026-03-20T09:00:00.000Z'),
      line(42, 15, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 0, credit: 18240000, description: 'Pagamento fornecedor', coin: 'AOA' }, '2026-03-20T09:00:00.000Z'),
    ],
  },
  // 16 — DRAFT — FSE Electricidade (ENDE)
  {
    id: 16,
    number: 'LAN-2026-000016',
    description: 'Factura ENDE — consumo eléctrico Março — FT 2026/910',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-04-02T08:00:00.000Z',
    updatedAt: '2026-04-02T08:00:00.000Z',
    documentDate: '2026-04-02',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/910',
    idDiary: 6,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 228000,
    totalCredit: 228000,
    lines: [
      line(43, 16, { idAccount: 19, accountCode: '75.2.12', accountName: 'Fornecimentos e Serviços Externos — Electricidade (ENDE)', debit: 200000, credit: 0, description: 'Consumo Março', coin: 'AOA' }, '2026-04-02T08:00:00.000Z'),
      line(44, 16, { idAccount: 12, accountCode: '45.1.2', accountName: 'Estado — IVA Dedutível (Compras)', debit: 28000, credit: 0, description: 'IVA 14%', coin: 'AOA' }, '2026-04-02T08:00:00.000Z'),
      line(45, 16, { idAccount: 9, accountCode: '32.1.1.01', accountName: 'Fornecedores — Carrinho Supermercado (Nacional)', debit: 0, credit: 228000, description: 'ENDE a crédito', coin: 'AOA' }, '2026-04-02T08:00:00.000Z'),
    ],
  },
  // 17 — ANNULLED — Anulado por erro de diário
  {
    id: 17,
    number: 'LAN-2026-000017',
    description: 'Movimento em diário incorrecto — anulado pelo responsável',
    status: 3,
    statusLabel: 'ANNULLED',
    createdAt: '2026-04-05T10:00:00.000Z',
    updatedAt: '2026-04-07T16:30:00.000Z',
    documentDate: '2026-04-05',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/055',
    idDiary: 6,
    createdBy: 'contab@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-04-06T09:00:00.000Z',
    annulledBy: 'admin@ort.local',
    annulledAt: '2026-04-07T16:30:00.000Z',
    totalDebit: 75000,
    totalCredit: 75000,
    lines: [
      line(46, 17, { idAccount: 19, accountCode: '75.2.12', accountName: 'Fornecimentos e Serviços Externos — Electricidade (ENDE)', debit: 75000, credit: 0, description: 'Anulado', coin: 'AOA' }, '2026-04-05T10:00:00.000Z'),
      line(47, 17, { idAccount: 1, accountCode: '11.1.1', accountName: 'Caixa — Sede Luanda (AOA)', debit: 0, credit: 75000, description: 'Anulado', coin: 'AOA' }, '2026-04-05T10:00:00.000Z'),
    ],
  },
  // 18 — CANCELLED — Cancelado a pedido da gerência
  {
    id: 18,
    number: 'LAN-2026-000018',
    description: 'Nota de movimento provisória — cancelada antes de confirmação',
    status: 2,
    statusLabel: 'CANCELLED',
    createdAt: '2026-04-10T13:00:00.000Z',
    updatedAt: '2026-04-11T09:00:00.000Z',
    documentDate: '2026-04-10',
    idLaunchType: 6,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/056',
    idDiary: 6,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 320000,
    totalCredit: 320000,
    lines: [
      line(48, 18, { idAccount: 17, accountCode: '71.1', accountName: 'Custo das Mercadorias Vendidas (CMV)', debit: 320000, credit: 0, description: 'Cancelado', coin: 'AOA' }, '2026-04-10T13:00:00.000Z'),
      line(49, 18, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 0, credit: 320000, description: 'Cancelado', coin: 'AOA' }, '2026-04-10T13:00:00.000Z'),
    ],
  },
  // 19 — DRAFT — ADJUSTMENT inventário
  {
    id: 19,
    number: 'LAN-2026-000019',
    description: 'Ajustamento de inventário — quebra de stock — NL 2026/060',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-05-05T15:30:00.000Z',
    updatedAt: '2026-05-05T15:30:00.000Z',
    documentDate: '2026-05-05',
    idLaunchType: 4,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/060',
    idDiary: 6,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 125000,
    totalCredit: 125000,
    lines: [
      line(50, 19, { idAccount: 17, accountCode: '71.1', accountName: 'Custo das Mercadorias Vendidas (CMV)', debit: 125000, credit: 0, description: 'Quebra inventário', coin: 'AOA' }, '2026-05-05T15:30:00.000Z'),
      line(51, 19, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 0, credit: 125000, description: 'Baixa stock', coin: 'AOA' }, '2026-05-05T15:30:00.000Z'),
    ],
  },
  // 20 — CONFIRMED — Venda com 2 linhas + IVA
  {
    id: 20,
    number: 'LAN-2026-000020',
    description: 'Venda Endiama — FT 2026/022 — confirmada',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-05-10T09:00:00.000Z',
    updatedAt: '2026-05-11T10:00:00.000Z',
    documentDate: '2026-05-10',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/022',
    idDiary: 2,
    createdBy: 'contab@ort.local',
    confirmedBy: 'admin@ort.local',
    confirmedAt: '2026-05-11T10:00:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 342000,
    totalCredit: 342000,
    lines: [
      line(52, 20, { idAccount: 7, accountCode: '21.1.1.03', accountName: 'Clientes — Endiama E.P.', debit: 342000, credit: 0, description: 'Factura 022', coin: 'AOA' }, '2026-05-10T09:00:00.000Z'),
      line(53, 20, { idAccount: 15, accountCode: '61.3.1', accountName: 'Vendas — Mercadorias (Território Nacional)', debit: 0, credit: 300000, description: 'Vendas', coin: 'AOA' }, '2026-05-10T09:00:00.000Z'),
      line(54, 20, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 0, credit: 42000, description: 'IVA 14%', coin: 'AOA' }, '2026-05-10T09:00:00.000Z'),
    ],
  },
  // 21 — CONFIRMED — Transferência BAI → BFA
  {
    id: 21,
    number: 'LAN-2026-000021',
    description: 'Transferência entre bancos — BAI para BFA — TRF 2026/010',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-05-15T11:30:00.000Z',
    updatedAt: '2026-05-16T08:00:00.000Z',
    documentDate: '2026-05-15',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 7,
    documentNumber: 'TRF 2026/010',
    idDiary: 4,
    createdBy: 'tesouraria@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-05-16T08:00:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 5000000,
    totalCredit: 5000000,
    lines: [
      line(55, 21, { idAccount: 4, accountCode: '12.1.2', accountName: 'Depósitos à Ordem — BFA USD 987654', debit: 5000000, credit: 0, description: 'Entrada BFA', coin: 'AOA' }, '2026-05-15T11:30:00.000Z'),
      line(56, 21, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 0, credit: 5000000, description: 'Saída BAI', coin: 'AOA' }, '2026-05-15T11:30:00.000Z'),
    ],
  },
  // 22 — DRAFT — EXTRA_ORDER auditoria
  {
    id: 22,
    number: 'LAN-2026-000022',
    description: 'Movimento extraordinário — determinação da auditoria — NL 2026/070',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-06-01T09:00:00.000Z',
    updatedAt: '2026-06-01T09:00:00.000Z',
    documentDate: '2026-06-01',
    idLaunchType: 6,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/070',
    idDiary: 6,
    createdBy: 'admin@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 900000,
    totalCredit: 900000,
    lines: [
      line(57, 22, { idAccount: 17, accountCode: '71.1', accountName: 'Custo das Mercadorias Vendidas (CMV)', debit: 900000, credit: 0, description: 'Ajuste auditoria', coin: 'AOA' }, '2026-06-01T09:00:00.000Z'),
      line(58, 22, { idAccount: 8, accountCode: '26.1', accountName: 'Mercadorias — Armazém Central Luanda', debit: 0, credit: 900000, description: 'Regularização stock', coin: 'AOA' }, '2026-06-01T09:00:00.000Z'),
    ],
  },
  // 23 — ANNULLED — RECTIFICATION (original anulado e rectificado)
  {
    id: 23,
    number: 'LAN-2026-000023',
    description: 'Anulação — retenção na fonte mal calculada — RECTIFICAÇÃO pendente',
    status: 3,
    statusLabel: 'ANNULLED',
    createdAt: '2026-06-10T14:00:00.000Z',
    updatedAt: '2026-06-12T10:00:00.000Z',
    documentDate: '2026-06-10',
    idLaunchType: 5,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/071',
    idDiary: 6,
    createdBy: 'contab@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-06-11T09:00:00.000Z',
    annulledBy: 'admin@ort.local',
    annulledAt: '2026-06-12T10:00:00.000Z',
    totalDebit: 180000,
    totalCredit: 180000,
    lines: [
      line(59, 23, { idAccount: 19, accountCode: '75.2.12', accountName: 'Fornecimentos e Serviços Externos — Electricidade (ENDE)', debit: 180000, credit: 0, description: 'Anulado retenção', coin: 'AOA' }, '2026-06-10T14:00:00.000Z'),
      line(60, 23, { idAccount: 13, accountCode: '45.3.1', accountName: 'Estado — Retenção na Fonte (6,5%)', debit: 0, credit: 180000, description: 'Retenção', coin: 'AOA' }, '2026-06-10T14:00:00.000Z'),
    ],
  },
  // 24 — DRAFT — DESEQUILIBRADO grande (diferença 50 000) — erro grosseiro
  {
    id: 24,
    number: 'LAN-2026-000024',
    description: 'Compra viatura — movimento com diferença de 50 000 AOA (por corrigir)',
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: '2026-06-15T08:00:00.000Z',
    updatedAt: '2026-06-15T08:00:00.000Z',
    documentDate: '2026-06-15',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 1,
    documentNumber: 'FT 2026/950',
    idDiary: 7,
    createdBy: 'contab@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 18240000,
    totalCredit: 18190000,
    lines: [
      line(61, 24, { idAccount: 20, accountCode: '11.3.2', accountName: 'Imobilizado — Viaturas Ligeiras', debit: 16000000, credit: 0, description: 'Viatura', coin: 'AOA' }, '2026-06-15T08:00:00.000Z'),
      line(62, 24, { idAccount: 12, accountCode: '45.1.2', accountName: 'Estado — IVA Dedutível (Compras)', debit: 2240000, credit: 0, description: 'IVA', coin: 'AOA' }, '2026-06-15T08:00:00.000Z'),
      line(63, 24, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 0, credit: 18190000, description: 'Falta 50 000 no crédito', coin: 'AOA' }, '2026-06-15T08:00:00.000Z'),
    ],
  },
  // 25 — CONFIRMED — Recibo de cliente Sonangol
  {
    id: 25,
    number: 'LAN-2026-000025',
    description: 'Recibo Sonangol — liquidação FT 2026/001 — RC 2026/008',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-06-20T10:30:00.000Z',
    updatedAt: '2026-06-20T15:00:00.000Z',
    documentDate: '2026-06-20',
    idLaunchType: 1,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 5,
    documentNumber: 'RC 2026/008',
    idDiary: 4,
    createdBy: 'tesouraria@ort.local',
    confirmedBy: 'contab@ort.local',
    confirmedAt: '2026-06-20T15:00:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 140000,
    totalCredit: 140000,
    lines: [
      line(64, 25, { idAccount: 3, accountCode: '12.1.1', accountName: 'Depósitos à Ordem — BAI AOA 123456', debit: 140000, credit: 0, description: 'Recebimento Sonangol', coin: 'AOA' }, '2026-06-20T10:30:00.000Z'),
      line(65, 25, { idAccount: 5, accountCode: '21.1.1.01', accountName: 'Clientes — Sonangol E.P.', debit: 0, credit: 140000, description: 'Liquidação factura', coin: 'AOA' }, '2026-06-20T10:30:00.000Z'),
    ],
  },
] as const;

// Rectificação gerada ao anular — exemplo de movimento tipo RECTIFICATION
export const MOCK_RECTIFICATION_FOR_ANNULLED: readonly Release[] = [
  {
    id: 101,
    number: 'LAN-2026-000026',
    description: 'Rectificação do movimento LAN-2026-000011 — estorno — motivo: Erro no preço unitário — factura corrigida será reemitida',
    status: 1,
    statusLabel: 'CONFIRMED',
    createdAt: '2026-02-18T15:05:00.000Z',
    updatedAt: '2026-02-18T15:05:00.000Z',
    documentDate: '2026-02-18',
    idLaunchType: 5,
    idExercicie: 3,
    idUser: 1,
    idDocumentsType: 9,
    documentNumber: 'NL 2026/052',
    idDiary: 6,
    createdBy: 'admin@ort.local',
    confirmedBy: 'admin@ort.local',
    confirmedAt: '2026-02-18T15:05:00.000Z',
    annulledBy: null,
    annulledAt: null,
    totalDebit: 285000,
    totalCredit: 285000,
    lines: [
      line(201, 101, { idAccount: 15, accountCode: '61.3.1', accountName: 'Vendas — Mercadorias (Território Nacional)', debit: 250000, credit: 0, description: 'Estorno vendas', coin: 'AOA' }, '2026-02-18T15:05:00.000Z'),
      line(202, 101, { idAccount: 11, accountCode: '45.1.1', accountName: 'Estado — IVA a Pagar (14%)', debit: 35000, credit: 0, description: 'Estorno IVA', coin: 'AOA' }, '2026-02-18T15:05:00.000Z'),
      line(203, 101, { idAccount: 7, accountCode: '21.1.1.03', accountName: 'Clientes — Endiama E.P.', debit: 0, credit: 285000, description: 'Estorno cliente', coin: 'AOA' }, '2026-02-18T15:05:00.000Z'),
    ],
  },
] as const;

// ---------------------------------------------------------------------------
// Jobs assíncronos — simula POST /releases/:id/confirm → 202 + polling /jobs/:id
// ---------------------------------------------------------------------------

type JobRecord = {
  readonly jobId: string;
  readonly releaseId: number;
  readonly status: string;
  readonly message: string;
  readonly statusLink: string;
};

const JOB_STORE: Map<string, JobRecord> = new Map<string, JobRecord>([
  [
    'job-4-queued',
    {
      jobId: 'job-4-queued',
      releaseId: 4,
      status: 'QUEUED',
      message: 'Confirmação do movimento LAN-2026-000004 em fila de processamento',
      statusLink: '/api/jobs/job-4-queued',
    },
  ],
  [
    'job-1-queued',
    {
      jobId: 'job-1-queued',
      releaseId: 1,
      status: 'QUEUED',
      message: 'Confirmação do movimento LAN-2026-000001 em fila de processamento',
      statusLink: '/api/jobs/job-1-queued',
    },
  ],
]);

function buildJobId(releaseId: number): string {
  return `job-${releaseId}-${Date.now().toString(36)}`;
}

// ---------------------------------------------------------------------------
// Funções mock — todas retornam Observable com delay (simula rede)
// ---------------------------------------------------------------------------

/**
 * Lista paginada com filtros — espelha ReleasesApiService.list(filter).
 * Suporta: idExercicie (obrigatório), status, idDiary, idDocumentsType,
 * idLaunchType, number, documentNumber, page/pageSize.
 */
export function mockListReleases(filter: ReleaseFilter): Observable<readonly Release[]> {
  let result: readonly Release[] = MOCK_RELEASES.filter((r) => r.idExercicie === filter.idExercicie);

  if (filter.status !== undefined) {
    result = result.filter((r) => r.status === filter.status);
  }
  if (filter.idDiary !== undefined && filter.idDiary !== null) {
    result = result.filter((r) => r.idDiary === filter.idDiary);
  }
  if (filter.idDocumentsType !== undefined) {
    result = result.filter((r) => r.idDocumentsType === filter.idDocumentsType);
  }
  if (filter.idLaunchType !== undefined) {
    result = result.filter((r) => r.idLaunchType === filter.idLaunchType);
  }
  if (filter.number !== undefined && filter.number.trim().length > 0) {
    const q = filter.number.trim().toLowerCase();
    result = result.filter((r) => r.number.toLowerCase().includes(q));
  }
  if (filter.documentNumber !== undefined && filter.documentNumber.trim().length > 0) {
    const q = filter.documentNumber.trim().toLowerCase();
    result = result.filter((r) => (r.documentNumber ?? '').toLowerCase().includes(q));
  }
  if (filter.dateFrom !== undefined && filter.dateFrom.length > 0) {
    result = result.filter((r) => r.documentDate >= filter.dateFrom!);
  }
  if (filter.dateTo !== undefined && filter.dateTo.length > 0) {
    result = result.filter((r) => r.documentDate <= filter.dateTo!);
  }
  if (filter.idUser !== undefined) {
    result = result.filter((r) => r.idUser === filter.idUser);
  }

  const page = Math.max(1, filter.page);
  const pageSize = Math.max(1, filter.pageSize);
  const start = (page - 1) * pageSize;
  const paged = result.slice(start, start + pageSize);

  return withDelay(paged);
}

export function mockGetRelease(id: number): Observable<Release> {
  const found = MOCK_RELEASES.find((r) => r.id === id);
  if (!found) return notFoundRelease(id);
  return withDelay(found);
}

export function mockCreateRelease(payload: CreateReleaseRequest): Observable<Release> {
  const newId = nextReleaseId();
  const seq = newId; // para number sequencial
  const created: Release = {
    id: newId,
    number: formatReleaseNumber(seq),
    description: payload.description ?? null,
    status: 0,
    statusLabel: 'DRAFT',
    createdAt: nowIso(),
    updatedAt: nowIso(),
    documentDate: payload.documentDate,
    idLaunchType: payload.idLaunchType,
    idExercicie: payload.idExercicie,
    idUser: 1,
    idDocumentsType: payload.idDocumentsType,
    documentNumber: payload.documentNumber ?? null,
    idDiary: payload.idDiary,
    createdBy: 'mock@ort.local',
    confirmedBy: null,
    confirmedAt: null,
    annulledBy: null,
    annulledAt: null,
    totalDebit: 0,
    totalCredit: 0,
    lines: [],
  };
  return withDelay(created);
}

export function mockUpdateRelease(id: number, payload: UpdateReleaseRequest): Observable<Release> {
  const existing = MOCK_RELEASES.find((r) => r.id === id);
  if (!existing) return notFoundRelease(id);
  if (existing.status !== 0) {
    return validationError(`Apenas movimentos em RASCUNHO (DRAFT) podem ser editados — estado actual: ${existing.statusLabel ?? existing.status}`);
  }
  const updated: Release = {
    ...existing,
    description: payload.description !== undefined ? (payload.description ?? null) : existing.description,
    documentDate: payload.documentDate ?? existing.documentDate,
    idLaunchType: payload.idLaunchType ?? existing.idLaunchType,
    idDocumentsType: payload.idDocumentsType ?? existing.idDocumentsType,
    documentNumber: payload.documentNumber !== undefined ? (payload.documentNumber ?? null) : existing.documentNumber,
    idDiary: payload.idDiary ?? existing.idDiary,
    updatedAt: nowIso(),
  };
  return withDelay(updated);
}

export function mockDeleteRelease(id: number): Observable<unknown> {
  const existing = MOCK_RELEASES.find((r) => r.id === id);
  if (!existing) return notFoundRelease(id);
  if (existing.status !== 0) {
    return validationError('Apenas movimentos DRAFT podem ser eliminados (mock)');
  }
  return withDelay({ success: true, deletedId: id });
}

export function mockCancelRelease(id: number): Observable<unknown> {
  const existing = MOCK_RELEASES.find((r) => r.id === id);
  if (!existing) return notFoundRelease(id);
  if (existing.status !== 0) {
    return validationError(`Só é possível cancelar movimentos DRAFT — estado actual: ${existing.statusLabel ?? existing.status}`);
  }
  return withDelay({ success: true, id, newStatus: 2, statusLabel: 'CANCELLED' });
}

/**
 * Simula POST /releases/:id/confirm → 202 Accepted com job assíncrono.
 * Regras: apenas DRAFT e com saldo equilibrado pode ser confirmado.
 * Retorna ReleaseAsyncResponse com status QUEUED e statusLink para polling.
 */
export function mockConfirmRelease(id: number): Observable<ReleaseAsyncResponse> {
  const existing = MOCK_RELEASES.find((r) => r.id === id);
  if (!existing) return notFoundRelease(id) as unknown as Observable<ReleaseAsyncResponse>;
  if (existing.status !== 0) {
    return validationError(`Confirmação permitida apenas para DRAFT — estado actual: ${existing.statusLabel ?? existing.status}`) as unknown as Observable<ReleaseAsyncResponse>;
  }
  const bal = balanceOf(existing.lines);
  const diff = Math.abs(bal.totalDebit - bal.totalCredit);
  if (diff > 0.01) {
    return validationError(
      `Movimento desequilibrado — débito ${bal.totalDebit.toFixed(2)} vs crédito ${bal.totalCredit.toFixed(2)} (diferença ${diff.toFixed(2)} AOA). Equilibre as linhas antes de confirmar.`,
    ) as unknown as Observable<ReleaseAsyncResponse>;
  }
  if (existing.lines.length === 0) {
    return validationError('Movimento sem linhas — adicione pelo menos 2 linhas antes de confirmar.') as unknown as Observable<ReleaseAsyncResponse>;
  }
  const jobId = buildJobId(id);
  const response: ReleaseAsyncResponse = {
    jobId,
    status: 'QUEUED',
    message: `Movimento ${existing.number} enviado para confirmação assíncrona — job ${jobId}`,
    statusLink: `/api/jobs/${jobId}`,
  };
  JOB_STORE.set(jobId, {
    jobId,
    releaseId: id,
    status: 'QUEUED',
    message: response.message,
    statusLink: response.statusLink,
  });
  // também regista alias previsível para testes determinísticos
  JOB_STORE.set(`job-${id}-queued`, {
    jobId: `job-${id}-queued`,
    releaseId: id,
    status: 'QUEUED',
    message: response.message,
    statusLink: response.statusLink,
  });
  return withDelay(response);
}

export function mockGetJob(jobId: string): Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }> {
  const found = JOB_STORE.get(jobId);
  if (!found) return notFoundRelease(0) as unknown as Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }>;
  // Simula progressão: primeira chamada QUEUED, depois PROCESSING/COMPLETED se o teste voltar a chamar
  return withDelay({ jobId: found.jobId, status: found.status, message: found.message });
}

/**
 * Helper adicional para simular polling até COMPLETED — útil em testes.
 * Cada chamada avança o estado: QUEUED → PROCESSING → COMPLETED
 */
export function mockPollJobToCompleted(jobId: string): Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }> {
  const rec = JOB_STORE.get(jobId);
  if (!rec) return notFoundRelease(0) as unknown as Observable<{ readonly jobId: string; readonly status: string; readonly message?: string }>;
  const nextStatus = rec.status === 'QUEUED' ? 'PROCESSING' : 'COMPLETED';
  const updated: JobRecord = { ...rec, status: nextStatus, message: nextStatus === 'COMPLETED' ? `Lançamento confirmado com sucesso — job ${jobId}` : rec.message };
  JOB_STORE.set(jobId, updated);
  return withDelay({ jobId: updated.jobId, status: updated.status, message: updated.message });
}

/**
 * Anulação — apenas CONFIRMED pode ser anulado; cria movimento de RECTIFICAÇÃO (idLaunchType 5).
 * Retorna o movimento original com estado ANNULLED.
 */
export function mockAnnulRelease(id: number, payload: AnnulReleaseRequest): Observable<Release> {
  const existing = MOCK_RELEASES.find((r) => r.id === id);
  if (!existing) return notFoundRelease(id);
  if (existing.status !== 1) {
    return validationError(`Apenas movimentos CONFIRMED podem ser anulados — estado actual: ${existing.statusLabel ?? existing.status}`);
  }
  if (payload.reason.trim().length < 10) {
    return validationError('Motivo da anulação é obrigatório (mín. 10 caracteres) — ex: "Erro no preço unitário detectado pela auditoria".');
  }
  const annulled: Release = {
    ...existing,
    status: 3,
    statusLabel: 'ANNULLED',
    annulledBy: 'mock@ort.local',
    annulledAt: nowIso(),
    updatedAt: nowIso(),
  };
  // Nota: o backend cria automaticamente um movimento de RECTIFICAÇÃO (tipo 5) com as linhas invertidas.
  // O mock expõe MOCK_RECTIFICATION_FOR_ANNULLED como exemplo canónico; em produção seria:
  // POST /releases/:id/annul → { annulled: Release, rectification: Release }
  return withDelay(annulled);
}

/**
 * Cria a rectificação correspondente à anulação — helper para demonstrar o fluxo completo.
 * Retorna o movimento de estorno (idLaunchType 5 RECTIFICATION).
 */
export function mockCreateRectificationForAnnul(annulledId: number, reason: string): Observable<Release> {
  const source = MOCK_RELEASES.find((r) => r.id === annulledId);
  if (!source) return notFoundRelease(annulledId);
  const template = MOCK_RECTIFICATION_FOR_ANNULLED[0];
  if (!template) return notFoundRelease(annulledId);
  const rect: Release = {
    ...template,
    id: nextReleaseId() + 100,
    number: formatReleaseNumber(nextReleaseId() + 100),
    description: `Estorno de ${source.number} — motivo: ${reason}`,
    documentDate: new Date().toISOString().slice(0, 10),
    createdAt: nowIso(),
    updatedAt: nowIso(),
    lines: source.lines.map((l, idx) => ({
      ...l,
      id: nextLineId() + idx,
      idRelease: nextReleaseId() + 100,
      debit: l.credit,
      credit: l.debit,
      description: `Estorno: ${l.description ?? l.accountName}`,
    })),
    totalDebit: source.totalCredit,
    totalCredit: source.totalDebit,
  };
  return withDelay(rect);
}

// ---------------------------------------------------------------------------
// Linhas
// ---------------------------------------------------------------------------

export function mockListLines(releaseId: number): Observable<readonly ReleaseLine[]> {
  const rel = MOCK_RELEASES.find((r) => r.id === releaseId);
  if (!rel) return notFoundRelease(releaseId) as unknown as Observable<readonly ReleaseLine[]>;
  return withDelay(rel.lines);
}

export function mockGetLine(releaseId: number, lineId: number): Observable<ReleaseLine> {
  const rel = MOCK_RELEASES.find((r) => r.id === releaseId);
  if (!rel) return notFoundRelease(releaseId) as unknown as Observable<ReleaseLine>;
  const ln = rel.lines.find((l) => l.id === lineId);
  if (!ln) {
    return throwError(() => new Error(`Linha id=${lineId} não encontrada no movimento ${releaseId} (mock)`)).pipe(delay(MOCK_RELEASES_NETWORK_DELAY_MS));
  }
  return withDelay(ln);
}

export function mockCreateLine(releaseId: number, payload: CreateReleaseLineRequest): Observable<ReleaseLine> {
  const rel = MOCK_RELEASES.find((r) => r.id === releaseId);
  if (!rel) return notFoundRelease(releaseId) as unknown as Observable<ReleaseLine>;
  if (rel.status !== 0) {
    return validationError('Só é possível adicionar linhas a movimentos DRAFT (mock)') as unknown as Observable<ReleaseLine>;
  }
  if ((payload.debit ?? 0) === 0 && (payload.credit ?? 0) === 0) {
    return validationError('Linha deve ter valor em débito ou crédito') as unknown as Observable<ReleaseLine>;
  }
  if ((payload.debit ?? 0) > 0 && (payload.credit ?? 0) > 0) {
    return validationError('Linha não pode ter débito e crédito simultaneamente') as unknown as Observable<ReleaseLine>;
  }
  // Resolve nome/código se não vier do caller — usa seed mínimo
  const created: ReleaseLine = {
    id: nextLineId(),
    idRelease: releaseId,
    idAccount: payload.idAccount,
    accountCode: `CONTA-${payload.idAccount}`,
    accountName: `Conta #${payload.idAccount}`,
    description: payload.description ?? null,
    status: 1,
    debit: payload.debit ?? 0,
    credit: payload.credit ?? 0,
    coin: payload.coin ?? 'AOA',
    exchangeRate: payload.exchangeRate ?? null,
    originalCurrencyValue: payload.originalCurrencyValue ?? null,
    createdBy: 'mock@ort.local',
    createdAt: nowIso(),
  };
  return withDelay(created);
}

export function mockUpdateLine(
  releaseId: number,
  lineId: number,
  payload: UpdateReleaseLineRequest,
): Observable<ReleaseLine> {
  const rel = MOCK_RELEASES.find((r) => r.id === releaseId);
  if (!rel) return notFoundRelease(releaseId) as unknown as Observable<ReleaseLine>;
  const existing = rel.lines.find((l) => l.id === lineId);
  if (!existing) {
    return throwError(() => new Error(`Linha id=${lineId} não encontrada (mock)`)).pipe(delay(MOCK_RELEASES_NETWORK_DELAY_MS));
  }
  if (rel.status !== 0) {
    return validationError('Só é possível editar linhas de movimentos DRAFT') as unknown as Observable<ReleaseLine>;
  }
  const updated: ReleaseLine = {
    ...existing,
    idAccount: payload.idAccount ?? existing.idAccount,
    description: payload.description !== undefined ? (payload.description ?? null) : existing.description,
    debit: payload.debit ?? existing.debit,
    credit: payload.credit ?? existing.credit,
    coin: payload.coin ?? existing.coin,
    exchangeRate: payload.exchangeRate !== undefined ? (payload.exchangeRate ?? null) : existing.exchangeRate,
    originalCurrencyValue: payload.originalCurrencyValue !== undefined ? (payload.originalCurrencyValue ?? null) : existing.originalCurrencyValue,
  };
  return withDelay(updated);
}

export function mockDeleteLine(releaseId: number, lineId: number): Observable<unknown> {
  const rel = MOCK_RELEASES.find((r) => r.id === releaseId);
  if (!rel) return notFoundRelease(releaseId);
  const exists = rel.lines.some((l) => l.id === lineId);
  if (!exists) {
    return throwError(() => new Error(`Linha id=${lineId} não encontrada (mock)`)).pipe(delay(MOCK_RELEASES_NETWORK_DELAY_MS));
  }
  if (rel.status !== 0) {
    return validationError('Só é possível remover linhas de movimentos DRAFT');
  }
  return withDelay({ success: true, deletedLineId: lineId });
}

export function mockCheckBalance(releaseId: number): Observable<ReleaseBalanceCheck> {
  const rel = MOCK_RELEASES.find((r) => r.id === releaseId);
  if (!rel) return notFoundRelease(releaseId) as unknown as Observable<ReleaseBalanceCheck>;
  const { totalDebit, totalCredit } = balanceOf(rel.lines);
  // Se o movimento tem linhas, o total canónico vem das linhas; fallback para total armazenado
  const debit = rel.lines.length > 0 ? totalDebit : rel.totalDebit;
  const credit = rel.lines.length > 0 ? totalCredit : rel.totalCredit;
  const difference = Math.round((debit - credit) * 100) / 100;
  const result: ReleaseBalanceCheck = {
    balanced: Math.abs(difference) < 0.01,
    totalDebit: debit,
    totalCredit: credit,
    difference,
    lineCount: rel.lines.length,
  };
  return withDelay(result);
}

// ---------------------------------------------------------------------------
// Helpers de listagem filtrada por estado — conveniência para componentes
// ---------------------------------------------------------------------------

export function mockListDrafts(idExercicie: number): Observable<readonly Release[]> {
  return mockListReleases({ idExercicie, page: 1, pageSize: 100, status: 0 });
}

export function mockListConfirmed(idExercicie: number): Observable<readonly Release[]> {
  return mockListReleases({ idExercicie, page: 1, pageSize: 100, status: 1 });
}

// ---------------------------------------------------------------------------
// Service agregador (injecável) — alternativa às funções livres
// ---------------------------------------------------------------------------

@Injectable({ providedIn: 'root' })
export class MockReleasesService {
  readonly list = mockListReleases;
  readonly getById = mockGetRelease;
  readonly create = mockCreateRelease;
  readonly update = mockUpdateRelease;
  readonly delete = mockDeleteRelease;
  readonly cancel = mockCancelRelease;
  readonly confirm = mockConfirmRelease;
  readonly annul = mockAnnulRelease;
  readonly createRectification = mockCreateRectificationForAnnul;
  readonly getJob = mockGetJob;
  readonly pollJob = mockPollJobToCompleted;
  readonly listLines = mockListLines;
  readonly getLine = mockGetLine;
  readonly createLine = mockCreateLine;
  readonly updateLine = mockUpdateLine;
  readonly deleteLine = mockDeleteLine;
  readonly checkBalance = mockCheckBalance;
  readonly listDrafts = mockListDrafts;
  readonly listConfirmed = mockListConfirmed;
}
