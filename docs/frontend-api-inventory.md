# Frontend API Inventory — ORTReport Ecosystem

> Gerado via scan de código real. Fonte: `ortreport-backend/src/main/java/com/Application` (`@RestController` + `@RequestMapping`) e `ortreport-ai-engine/src/routes` + `src/modules/ia.routes.ts`. Não assumir workspace.

## 1. Resumo quantitativo

| Origem | Controladores / Módulos | Endpoints montados | Órfãos |
|---|---|---|---|
| **Backend Spring Boot** | 94 `@RestController` | **386** HTTP mapeados (`GET 144, POST 138, PUT 61, DELETE 42, PATCH 1`) | 0 |
| **AI Engine Fastify** | 7 domínios IA + 5 core (`users, contacts, notifications, session-history, settings`) | **82** montados sob `/api` | 9 (`transition-history`×9, `ia-dataset-import`×7 legacy `.js`, `ia-image-summary`×1) |
| **Total** | | **468** | 9 |

Ver `backend_inventory.json` (gerado via `scan_backend_detail.py`) para lista completa `method|path|handler|@Operation`.

Swagger real: `http://localhost:8081/swagger-ui.html` e AI Engine `http://localhost:4000/docs` (Scalar) + `/docs/swagger`.

---

## 2. Backend — Inventário por base path

### 2.1 Autenticação & Autorização
| Base | Método | Path | Handler | Permissão | Auth |
|---|---|---|---|---|---|
| `/api/auth` | POST | `/api/auth/login` | `AuthController.login` | `permitAll` | `MfaAuthService` 200 `{authenticated,accessToken}` vs 202 challenge |
| `/api/auth/2fa` | GET | `/api/auth/2fa/status` | `status` | `bearerAuth` | JWT |
| | POST | `/setup`, `/setup/verify`, `/verify`, `/recovery`, `/disable`, `/recovery-codes/regenerate`, `/admin/force-disable/{userId}` | 7 handlers | `bearerAuth` exceto verify/recovery | |
| `/api/users` | POST | `/register`, `/authenticate`, `/recover-password`, `/update-password-with-code`, `/request-code` | `UsersController` | `permitAll` | |
| | GET | `/`, `/me`, `/{id}` | `viewAll/viewOne/getById` | `bearerAuth` (`ADMIN` para list) | |
| | PUT | `/{id}`, `/{id}/password`, `/change-email`, `/change-password` | | `bearerAuth` | |
| `/api/users` (permissions) | GET | `/{id}/permissions?companyId=` | `getUserPermissions` | `USER_MANAGE` se outro user, `checkCompanyAccess` | |
| `/api/permissions` | GET | `/` `?module=` | `findAll` | `bearerAuth` | |
| `/api/roles` | GET/POST/PUT | `/`, `/{id}`, `/{id}/permissions` | `RolesController` | `ADMIN` para create/assign | `companyId` do JWT (0 se ausente → 403) |
| `/api/jobs` | GET | `/{jobId}` | `getJob` | `bearerAuth` | async polling |

### 2.2 Accounting (20 domínios, `V1__create_releases_modules.sql` 29 tabelas)
Cada domínio segue CRUD padrão `POST/GET/PUT/DELETE` + específicos:

- `/api/accounts` (5), `/api/activity-sectors` (5), `/api/blancetes` (5: `POST /generate` `202+jobId`, `POST /{id}/make-definitive`, `GET /{id}/equilibrium`), `/api/blancetes-type` (5), `/api/chart-of-accounts` (5), `/api/companies` (5), `/api/company-dimension` (5), `/api/diaries` (5), `/api/diary-accounts` (5), `/api/documents-type` (5), `/api/exercicies` (6: `POST /{id}/close`), `/api/launch-type` (5), `/api/lines-of-balancetes` (5), `/api/release-lines` (5), `/api/release-of-balancetes` (5), `/api/releases` (13: `POST /{id}/cancel`, `POST /{id}/confirm →202`, `POST /{id}/annul →202`, `GET /?idExercicie=&status=&page=&size=`), `/api/states` (5), `/api/tax-address` (5), `/api/technical-categories` (5), `/api/technicians` (5), `/api/accounting/seed/demo` (1)

**Contrato real `Releases`**: `ReleasesController`→`ReleasesService` (jOOQ, `@Transactional`). `POST /api/releases` sempre `DRAFT`; `PUT` só `DRAFT`; `POST /{id}/confirm` valida exercício `ABERTO`+`allowsReleases`, `status DRAFT`, publica `ReleaseQueuePublisher` → `202 {jobId, status QUEUED}`; consumer `ReleaseConfirmConsumer` valida `>=2 linhas`, `sum(debit)==sum(credit)` → `EXERCISE_CLOSED/RELEASES_DISABLED/UNBALANCED_ENTRY/INSUFFICIENT_LINES/INVALID_ACCOUNTS/INVALID_STATUS`. Similar `annul` gera `RECTIFICATION` invertida. Ver `ReleasesService.java:40`.

### 2.3 Invoicing
- `/api/invoicing/clients` (3), `/api/invoicing/products` (3), `/api/invoicing/documents` (7: `POST /{id}/emit`, `/convert`, `/cancel`, `GET ?companyId&status&page`), `/api/invoicing/saft` (4: `POST /generate/invoicing|/inventory`, `POST /{id}/submit`, `GET /`), cancellations `V4` (tabela `invoice_cancellations`), series, audit, lines.

### 2.4 Stock
- `/api/stock` (6 `POST` em `StockController` — não segue padrão CRUD, ver `StockController.java`), `warehouses`, `balances`, `batches`, `movements`, `transfers`, `counts`, `costing` — todas tabelas existem em `V5__create_stock_module.sql`, mas controller expõe operações bulk.

### 2.5 Treasury
- `/api/treasury/bank-accounts` (4), `/reconciliations` (6), `/cash-flow-forecasts` (3), `/exchange-rates` (4), `/payment-charges` (3 + webhook POST `/webhook`), `/movements` (4). `V6`.

### 2.6 Fixed Assets
- `/api/fixed-assets` (11: `POST /{id}/transfer|/maintenance|/depreciation|/dispose|/write-off|/donate`, `GET /{id}/history`), `/categories` (4), `/depreciation` (6: `POST /calculate/bulk`, `POST /{id}/post|/reverse`), `/disposals` (3), `/maintenances` (6: `/start|/complete|/cancel`), `/transfers` (3). `V7`.

### 2.7 Tax
- `/api/tax/codes` (5), `/compliance` (3 `GET`), `/configurations` (5), `/dashboard` (2 `GET` com `TAX_READ` `ADMIN`?), `/obligations` (5 `PATCH` incluso), `/periods` (6 `POST /{id}/close` etc), `/rates` (5), `/saft` (3). `V10`.

### 2.8 CRM
- `/api/crm/campaigns` (5), `/interactions` (4), `/leads` (7: `POST /{id}/qualify|/disqualify`, `createOrMerge`), `/opportunities` (6: `POST /{id}/stage|/reopen`), `/referrers` (7: `GET /commissions`, `PUT /commissions/{id}/status`), `/whatsapp` `POST /send` + `POST /webhook` `permitAll` (ver `Security.java:61`). `V11`.

### 2.9 Reporting
- `/api/reports/accounting` (4: `GET /general|/trial-balance|/balance-sheet|/income-statement?exercicieId=&period=&companyId=`), `/assets` (1), `/crm` (1), `/dashboard` (5), `/export` (1 `POST /export` → PDF/Excel/CSV), `/financial` (1), `/sales` (1), `/scheduled` (5 `POST /` `PUT /{id}` etc), `/treasury` (1). Todos `REPORTING_READ`/`EXPORT`, backend calcula valores oficiais (não frontend). `V12`.

### 2.10 Document Management
- `/api/documents` (9: `POST /` `multipart`, `GET /{id}/download` `Blob`, `POST /{id}/versions`, `POST /{id}/links` para `integration`), `/document-versions`, etc. `V9`.

### 2.11 Integration
- `/api/integration/links` `POST /`, `GET /{id}`, `DELETE`, `GET /{module}/{entityType}/{entityId}/relations` → retorna `GENERATED_FROM|CONVERTED_TO|SETTLED_BY|GENERATED_ACCOUNTING_ENTRY|RELATED_TO|ATTACHED_TO|DERIVED_FROM|REVERSED_BY`
- `/api/integration/events` `POST /`, `GET /{id}`, `POST /{id}/retry` (`INTEGRATION_RETRY`). `V13`.

### 2.12 AI (backend proxy)
- `/api/ai/providers|/models|/tools` `GET` (lista), `/api/ai/conversations` `POST /`, `GET /`, `GET /{id}`, `GET /{id}/messages`, `/api/ai/knowledge/search` `POST`, `/api/ai/rag/*` (5). Ver `AiController.java`, `AiConversationController` etc. `V14`.

### 2.13 Platform Admin (SaaS)
- `/api/platform-admin/*` 14 controllers (dashboard, modules, features, plans, pricing, subscriptions, payments, payment-methods, blocks, entitlements, audit-logs, admins, settings, billing-cycles, auth). Isolado, sem `CompanySwitcher`. Requer `platform-permission` (`PLAN_READ` etc) — não confundir com ERP RBAC.

### 2.14 Outros
- `GET /api/public/testimonials` `permitAll` (carrossel login)
- `POST /api/accounting/seed/demo` `permitAll`
- `GET /storage/**` `permitAll`
- `GET /v3/api-docs/**`, `/swagger-ui/**` `permitAll`

**Paginação**: backend usa `page` (0-based em `ReleasesService.findAll(page,pageSize)` + `limit/offset`) ou `page 1-based` em alguns controllers (`safeLimit min(100,max(5,limit))`). Nunca `fetchAll` ilimitado. Filtros via query params (`companyId`, `status`, `search`, `dateFrom`, etc).

**Async**: `202 + jobId + /api/jobs/{id}` para `releases confirm/annul`, `blancetes generate`, `scheduled reports`. Polling via `JobPollingService` (global, não por domínio).

**Erros**: `GeneralExceptionHandler.java` 9 categorias + `CustomAuthenticationEntryPoint` `401 UNAUTHORIZED` + `CustomAccessDeniedHandler` `403 FORBIDDEN`, ver `core/errors` já normalizado.

---

## 3. AI Engine — Inventário (82 montadas)

Prefix `/api` via `src/routes/routes.ts:11`:
- `/users` 13 rotas (ver §5.1 `AGENTS.md` — `POST /auth/login` pública, `PATCH /auth/recovery` etc)
- `/contacts` 7, `/notifications` 5, `/session-history` 8, `/settings` 3
- IA: `/ia/accounts` 3, `/ia/classification/*` 5, `/ia/datasets` 11, `/ia/training*` 12, `/ia/feedback` 2, `/ia/operations` 3 (`POST /ia/ocr/extrair` multipart 10MB, `GET /ia/saude` pública, `GET /ia/metricas` JWT), `/ia/usage` 2
- RateLimit global `100 req/min` por user/IP, multipart `10MB`.

Órfãs não montadas: `transition-history` (9), `ia-dataset-import` (7 `.js`), `ia-image-summary` (1). Não testar como se estivessem em `/api`.

Ver `docs/ai-engine-routes.md` para schemas TypeBox (`RegisterUser`, `ClassificationSuccess`, `DatasetCsvRow` etc).

---

## 4. Frontend — Estado actual (audit `src/app`)

**Rotas** `app.routes.ts:10`: `AuthShell` (`login|register|request-code|two-factor` com `guestGuard|twoFactorGuard`), `AppShell` (`canActivate:[authGuard]` + `permissionGuard` por módulo: `accounting→ACCOUNTING_READ`, `invoicing→INVOICING_READ`, `treasury→TREASURY_READ`, `fixed-assets→FIXED_ASSETS_READ`, `tax→TAX_READ`, `crm→CRM_READ`, `reporting→REPORTING_READ`, `documents→DOCUMENT_READ`, `integration→INTEGRATION_READ`, `ai→AI_USE`, `administration→USER_MANAGE|ROLE_MANAGE ANY`), `platform-admin` isolado.

**Providers existentes** (API-first já parcial):
- `accounting`: `HttpAccountingDataProvider` ↔ `MockAccountingDataProvider` via `AccountingDataProvider` interface + `AccountingFacade` (`src/app/features/accounting/providers/accounting-facade.service.ts:1`). 9 `*-api.service.ts` reais (`releases-api`, `blancetes-api`, `accounts-api`, `exercises-api`, etc) usam `HttpClient` + `ApiConfigService.baseUrl='/api'` (relativo, proxy `proxy.conf.json → localhost:8081`).
- `reporting/accounting`: `HttpAccountingReportingProvider` + `MockAccountingReportingProvider` + `AccountingReportingFacade`.
- Outros domínios: **sem provider HTTP** — páginas `crm/oportunidades.page`, `treasury/bancos.page`, `fixed-assets/lista.page`, `tax/obrigacoes.page`, `stock/saldos.page`, `invoicing/clientes.page` etc são `Placeholder` ou consomem `mock`/`fixture`.

**Core já integrado (fase 2):**
- `core/errors/` normalizado (`api-error.types|mapper|business-error-map|validation-error.mapper|api-error.service`)
- `core/services/session|auth|permission|company-context|auth-initialization` com JWT 24h decode, `isExpired`, multi-tab `storage` sync, `company switch` com `clearStaleState` + `generation` stale-protection
- `core/interceptors/auth|error` (não duplicam `Authorization`), `core/guards/auth|permission|guest|two-factor`, `core/directives/has-permission`
- `core/config/module-navigation.config.ts` única fonte módulos/sidebar com `requiredPermission` respeitado em `ModuleSidebar` e `BottomNavigation`

**Static data ainda presente (ver `static-data-audit.md`):**

---

## 5. Gaps — APIs órfãs que exigem decisão

| Endpoint | Módulo | Uso actual | Pergunta |
|---|---|---|---|
| `GET /api/reports/dashboard` (5) | Reporting | Dashboard `financeiro|vendas` ainda usa `kpi-card` hardcoded | Decidir: usar este agregado ou manter facades por domínio? |
| `POST /api/stock/*` (6) | Stock | Sem provider | Qual operação `warehouses|balances|transfers` deve aparecer primeiro na UI? |
| `GET /api/tax/compliance` | Tax | `compliance.page` vazia | Exibir como tabela ou como wizard? |
| `POST /api/crm/whatsapp/send` | CRM | Não consumida | Deve estar em `CRM/WhatsApp` ou em `Integration`? |
| `GET /api/integration/{module}/{entityType}/{entityId}/relations` | Integration | Não consumida | Onde mostrar Timeline — em cada detalhe ou página dedicada `/integration/rastreio`? |
| `POST /api/ai/knowledge/search` | AI | Não consumida no frontend ERP (só AI Engine) | Integrar em `/ai/conhecimento` como RAG search? |

Criar `docs/integration-decisions.md` ao responder.

---

## 6. Próximos passos (fases 2-7)

Ver `docs/api-coverage.md` para matriz `IMPLEMENTADO|PARCIAL|NÃO UTILIZADO` por endpoint e `docs/module-integration-map.md` para relações cross-module (`Opportunity→Invoice→Payment→Entry→Tax→Report` via `Integration` API).

Build: `npx tsc --noEmit --project tsconfig.app.json && ng build --configuration=development` ✅ (após `core/errors` + `permission` fix `2026-09-22`).
