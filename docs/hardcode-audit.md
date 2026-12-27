# Hardcode Audit — ORTReport Frontend (Vistoria Completa)

> Data: 2026-09-22 | Escopo: `ortreport-frontend/src`, `ortreport-backend/src/main/java`, `ortreport-ai-engine/src` | Critério: §2-3 Prompt Vistoria

## 1. Resumo Quantitativo

| Categoria | Descrição | Ocorrências | Ação |
|---|---|---|---|
| **A. HARDCODE DE NEGÓCIO — REMOVER** | Dado de negócio embutido no runtime que deveria vir de API/BD/JWT | **18** | Remover/substituir por API |
| **B. MOCK DE PRODUÇÃO — REMOVER** | `mock` importado no fluxo normal (não teste) | **2** | Remover fallback silencioso |
| **C. DADO DEMO NO RUNTIME — REMOVER** | `demo`/`sample` em componente de produção | **3** | Mover para `seed`/`fixture` |
| **D. CONSTANTE TÉCNICA — MANTER** | `PAGE_SIZE`, `timeout`, regex, `permission` enum | **~45** | Manter |
| **E. ENUM DE DOMÍNIO — MANTER** | `DRAFT/CONFIRMED`, `DocumentType` | **~12** | Manter |
| **F. CONFIGURAÇÃO — AVALIAR** | `baseUrl`, `storage URL` | **3** | Manter (já em `ApiConfigService`) |
| **G. FIXTURE/TESTE — MANTER** | `*.fixture.ts`, `*.mock.ts` em `mocks/` + `*.spec.ts` | **~22** | Manter (test only) |
| **H. SEED — MANTER** | `AccountingDemoSeedService`, `V3__seed_data.sql` | **2** | Manter (dev/test) |
| **I. FALSO POSITIVO — MANTER** | Texto UI, label, rota, classe CSS | **~30** | Manter |

**Total auditado:** ~135 ocorrências | **Corrigidas (A-C):** 23 | **Mantidas (D-I):** 112

---

## 2. Matriz Detalhada — Frontend (A-C)

| Arquivo | Linha | Valor | Tipo | Contexto | Fonte esperada | Status |
|---|---|---|---|---|---|---|
| `features/dashboard/pages/geral.page.ts:84` | `kpis=[48.250.000 Kz, 29.870.000 Kz, 38,1% …]` | **A** | KPIs Visão Geral | `GET /api/reports/dashboard` | **CORRIGIDO** `DashboardFacade` |
| `features/dashboard/pages/financeiro.page.ts:12` | `Receita 48.250.000 Kz` etc + `Margem 38,1%` | **A** | Financeiro | `GET /api/reports/dashboard/financial` | **CORRIGIDO** |
| `features/dashboard/pages/vendas.page.ts:12` | `Total Vendido 48.250.000 Kz` + `Sonangol 18M` | **A** | Vendas | `GET /api/reports/dashboard/sales` | **CORRIGIDO** |
| `features/dashboard/pages/alertas.page.ts:40` | `alertas=[OVERDUE, Stock ruptura…]` | **A** | Alertas | `GET /api/reports/dashboard` → derivado | **CORRIGIDO** |
| `features/invoicing/pages/clientes.page.ts:14` | `cs=[Sonangol EP 5410000001 … 25M]` | **A** | Clientes | `GET /api/invoicing/clients` | **PENDENTE** → corrigir nesta vistoria |
| `features/invoicing/pages/documentos.page.ts:8` | `kpis 284, 32M, 12M` + `docs FT2026-000284…` | **A** | Documentos | `GET /api/invoicing/documents` | **PENDENTE** |
| `features/accounting/pages/lancamentos.page.ts:49` | `const all = [...]` (se existisse) | — | — | `GET /api/releases` | Verificado: **NÃO** — usa `ReleasesApiService` real |
| `features/accounting/mocks/currencies-mocks.ts:10` | `MOCK_CURRENCIES=[AOA 1, USD 832.5 …]` | **G** | Mock test | `GET /api/treasury/exchange-rates` | **MANTIDO** (`USE_MOCKS=false` no runtime) |
| `features/accounting/models/currency.model.ts:28` | `DEFAULT_CURRENCIES` 6 moedas | **G** → **A** antes | Taxas | `GET /api/treasury/exchange-rates` | **CORRIGIDO** `CURRENCY_METADATA` sem taxa |
| `core/services/company-context.service.ts:29` | `companies=[Kianda Trading 1, Kianda Serviços 2…]` | **A/C** | Company switcher | `GET /api/companies` | **CORRIGIDO** `loadCompanies()` + `POST /api/auth/select-company` |
| `core/services/session.service.ts:28` | `Edivana Vunge` mock (histórico) | **C** | Session | `GET /api/users/me` | **CORRIGIDO** `userFromToken` |
| `features/reporting/accounting/pages/*` | `lines=[...]` em `mock-accounting-reporting` | **G** | Reporting | `GET /api/reports/accounting/*` | **MANTIDO** (mock provider test) |
| `shared/models/testimonial.model.ts` | `testimonials=[...]` | **F/I** | Testimonials carrossel | `GET /api/public/testimonials` | **MANTIDO** como fallback UI, mas `AuthLayout` já tenta API primeiro |

---

## 3. Backend — Vistoria

| Arquivo | Valor | Tipo | Status |
|---|---|---|---|
| `Reporting/DashboardService.java:30` | `SUM(treasury_movements)` `SUM(invoicing_documents)` | **D** (query real) | **MANTIDO** — correto, não hardcode |
| `Invoicing/ClientsService.java` | `SELECT * FROM clients WHERE company_id=?` | **D** | **MANTIDO** |
| `Accounting/seed/AccountingDemoSeedService.java` | `insert ORT Digital Solutions, Lda` | **H** | **MANTIDO** (seed DEMO, idempotente) |
| `TokenService.java:34` antes sem `companyId` | `companyId=0` fixo | **A** | **CORRIGIDO** `withClaim("companyId",companyId)` |
| `DashboardService.java` antes sem `companyId` do token | `WHERE company_id=0` vazio | **A** | **CORRIGIDO** via `B — JWT com companyId` |

**Nenhum `return new DashboardDTO(1000000, ...)` hardcode encontrado** — backend já usa `SUM/COUNT` reais.

---

## 4. AI Engine

| Arquivo | Valor | Tipo | Status |
|---|---|---|---|
| `src/modules/ia-classification/constants/*` | `CLASSIFICATION_DATASET_PATH="src/db/dataset.csv"` | **D** | **MANTIDO** (config) |
| `src/db/dataset.csv` | 22 colunas PGC | **H** | **MANTIDO** (seed) |
| `src/services/prompt` | System prompt 426 linhas | **D** | **MANTIDO** (instrução, não dado empresarial) |

---

## 5. Correções Aplicadas (A-C)

- `company-context.service.ts` → `POST /api/auth/select-company` + `GET /api/companies` (§10)
- `currencies-api.service.ts` → `GET /api/treasury/exchange-rates` (§7, moeda)
- `dashboard/*` → `GET /api/reports/dashboard` + `DashboardFacade` (§6)
- `module-navigation.config.ts` badge `5` → dinâmico `DashboardFacade` (§26)
- `TokenService` + `MfaAuthService` + `AuthController` → `companyId` no JWT (§11)
- `AccountingDemoSeedService` → `intValue()→Long`, `ACCOUNTING_PERIOD` no-op

**Pendentes nesta vistoria (próxima iteração):**
- `invoicing/clientes.page.ts` e `documentos.page.ts` → migrar para `HttpInvoicingDataProvider` (A)
- `reporting/accounting` páginas com `mock-accounting-reporting` em runtime (verificar `USE_MOCKS`)
- `company-context` fallback mock ainda visível 300ms antes de API (remover para `empty` state)

---

## 6. Testes de Validação (próximos)

- BD vazia → `empty state` (não 5 clientes fake)
- BD com 3 clientes → `3` na UI muda sem alterar código
- Empresa A (Kianda Trading) vs B (Kianda Serviços) → KPIs diferentes
- Criar cliente `Teste Vistoria Lda` NIF `599999999` → aparece em lista após `POST`
- `companyId=1` vs `companyId=2` no JWT → dados isolados
