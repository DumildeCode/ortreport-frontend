# Static Data Audit — ORTReport Frontend

> Scan: `src/app` (`*.ts` + `*.fixture.ts` + `*.mock.ts`). Classificação conforme prompt §71.

## 1. Resumo

| Tipo | Ocorrências | Origem actual | Origem pretendida | Estado |
|---|---|---|---|---|
| **UI CONFIG** (permitted) | ~85 | `module-navigation.config.ts`, `platform-admin/models/*.ts`, design tokens | manter local | ✅ OK |
| **TEST ONLY** | ~12 | `*.fixture.ts`, `*.mock.ts`, `mock-*.provider.ts`, `*.spec.ts` | manter, nunca fallback silencioso | ✅ OK |
| **REAL BUSINESS DATA** (hardcoded) | **9** | `CompanyContextService`, `SessionService` fallback, algumas páginas placeholder | **API** | 🔴 Remover |
| **REFERENCE DATA** (hardcoded) | **18** | `diaries.fixture`, `document-types.fixture`, `launch-types.fixture`, `exercises.fixture` etc quando `Http*` falhar | **API** (`/api/diaries`, `/api/documents-type` etc) | 🟡 Migrar |

Regra `§25`: nunca `API ERROR → use mock data` silencioso. UI deve mostrar `API unavailable`.

## 2. Detalhe — Real Business Data (deve vir da API)

| Ficheiro | Linha | Dado | Origem actual | Pretendida | Estado |
|---|---|---|---|---|---|
| `src/app/core/services/company-context.service.ts:10` | 10 | `companies = [{id:'1',Kianda Trading}, {id:'2',...}]` | hardcoded array | `GET /api/companies` | 🔴 Mock fallback — remover após `loadCompanies()` validado |
| `src/app/core/services/session.service.ts:28` | `restore()` fallback | `user`/`company` mock se `localStorage` vazio | `GET /api/users/me` + `GET /api/companies` | 🟡 Necessário bootstrap, mas deve invalidar após `company switch` |
| `src/app/core/services/auth.service.ts:84` | `setMockSession()` histórico | `Edivana Vunge` etc | `POST /api/auth/login` → `GET /api/users/me` | 🟢 Já removido na fase auth (agora usa `userFromToken` + `me`) |
| `src/app/features/accounting/pages/lancamentos.page.ts:499` | `const all = [...]` | lista lançamentos demo | `GET /api/releases?page&size&status` | 🔴 |
| `src/app/features/dashboard/pages/geral.page.ts` | `kpi-card` `1.200.000 Kz`, `350 clientes` | hardcoded | `GET /api/reports/dashboard` ou `GET /api/reports/financial` | 🔴 |
| `src/app/features/dashboard/pages/financeiro.page.ts` | `+42%`, chart datasets | hardcoded | Reporting API | 🔴 |
| `src/app/features/invoicing/pages/documentos.page.ts` | lista documentos | placeholder | `GET /api/invoicing/documents` | 🔴 |
| `src/app/features/treasury/pages/bancos.page.ts` | `banks = [...]` | placeholder | `GET /api/treasury/bank-accounts` | 🔴 |
| `src/app/features/crm/pages/oportunidades.page.ts` | `opportunities = [...]` | placeholder | `GET /api/crm/opportunities` | 🔴 |

## 3. Reference Data — pode permanecer local até API, mas preferir API quando existir

| Ficheiro | Dado | API existente? | Acção |
|---|---|---|---|
| `src/app/features/accounting/data/fixtures/diaries.fixture.ts` | `diaries` | ✅ `GET /api/diaries` | Migrar para `DiariesApiService` já existente, fixture fica só para teste |
| `document-types.fixture.ts` | `documentTypes` | ✅ `GET /api/documents-type` | Idem |
| `launch-types.fixture.ts` | `launchTypes` | ✅ `GET /api/launch-type` | Idem |
| `exercises.fixture.ts` | `exercises` | ✅ `GET /api/exercicies` | Idem |
| `accounts.fixture.ts` | `accounts` | ✅ `GET /api/accounts` | Idem |
| `blancetes.fixture.ts` | `blancetes` | ✅ `GET /api/blancetes` | Idem |
| `releases.fixture.ts` | `releases` | ✅ `GET /api/releases` | Idem |
| `chart-of-accounts` | `plans` | ✅ `GET /api/chart-of-accounts` | Idem |
| `currencies-mocks.ts` | `moedas` | ✅ `GET /api/treasury/exchange-rates` (?) | Investigar se `currencies` é `exchange-rates` ou tabela separada |
| `platform-admin/models/*.ts` enums | `billing-cycle`, `feature` | ✅ `GET /api/platform-admin/*` | Manter como UI config, mas validar com backend |
| `core/config/module-navigation.config.ts` | `MODULE_NAVIGATION` ordem/icons/routes | UI config (permitido §22) | ✅ Manter |

## 4. Test Only — permitido

| Ficheiro | Uso |
|---|---|
| `src/app/features/accounting/mocks/*.ts` (5 arquivos) | `MockAccountingDataProvider` para `test/offline development` — não fallback silencioso |
| `src/app/features/accounting/data/fixtures/*.ts` (7) | `vitest` `mocks` |
| `src/app/features/reporting/accounting/mocks/mock-accounting-reporting.ts` | `MockAccountingReportingProvider` |
| `src/app/features/reporting/pgca/models/pgca-mocks.ts` | `Reporting` unit tests |
| `src/app/core/errors/api-error.mapper.spec.ts` | `businessCodes` array — test only |

## 5. Providers — Facade/Data Provider audit

| Domínio | Facade | DataProvider Interface | Http Provider | Mock Provider | Estado |
|---|---|---|---|---|---|
| **Accounting** | `AccountingFacade` | `AccountingDataProvider` | `HttpAccountingDataProvider` (9 `*-api.service`) | `MockAccountingDataProvider` | ✅ Parcial — falta `States`, `ActivitySectors`, `TaxAddress` etc (existem APIs mas sem `*api.service`) |
| **Reporting Accounting** | `AccountingReportingFacade` | `AccountingReportingDataProvider` | `HttpAccountingReportingProvider` | `MockAccountingReportingProvider` | ✅ |
| **Invoicing** | ❌ | ❌ | ❌ | `invoice.model` apenas | 🔴 Não integrado |
| **Stock** | ❌ | ❌ | ❌ | placeholder | 🔴 |
| **Treasury** | ❌ | ❌ | ❌ | placeholder | 🔴 |
| **Fixed Assets** | ❌ | ❌ | ❌ | placeholder | 🔴 |
| **Tax** | ❌ | ❌ | ❌ | placeholder | 🔴 |
| **CRM** | ❌ | ❌ | ❌ | placeholder | 🔴 |
| **Documents** | ❌ | ❌ | ❌ | placeholder | 🔴 |
| **Integration** | ❌ | ❌ | ❌ | `rastreio.page` placeholder | 🔴 |
| **AI** | `AccountingIaService` (calls AI Engine?) | ❌ | ❌ | `ia-mocks` | 🔴 |
| **Administration** | ❌ | ❌ | ❌ | placeholder | 🔴 |

Cada domínio deve ter `Provider` separado (não service gigante) conforme §27-28.

## 6. Regras violadas actualmente

- `lancamentos.page.ts:499` usa `const all = [...]` em execução normal → deve ser `GET /api/releases`.
- `Dashboard` KPIs hardcoded → deve ser `GET /api/reports/dashboard` ou `GET /api/reports/financial`.
- `MockAccountingDataProvider` usado como fallback silencioso em alguns facades (`catchError → of(mock)`) — proibido §25, deve propagar `FrontendApiError`.

## 7. Próxima limpeza (fase 7)

- Remover `companies = [...]` hardcoded de `CompanyContextService` após `GET /api/companies` estável (manter apenas fallback de emergência que mostra `API unavailable`, não dados fake).
- Para cada `*api.service`, garantir `throwError(() => parseApiError)` sem `catchError` para mock.
- Auditar `Grep` `mock|fixture|fake|demo|seed` em `src/app/features` fora de `mocks/` e `*.spec.ts` — todos os casos fora dessas pastas devem ser justificados em `integration-decisions.md`.
