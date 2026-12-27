# API Coverage Matrix

> Estado: `IMPLEMENTADO` → facade + provider + HTTP real + mapper + tests; `PARCIAL` → endpoint existe mas UI ainda usa mock/placeholder; `NÃO UTILIZADO` → API órfã sem UI; `NÃO APLICÁVEL À UI` → health/docs/internal.

## Backend (386 endpoints)

| Module | Endpoint | Method | Frontend consumer | Status | Permissão | Error handling | Tests |
|---|---|---|---|---|---|---|---|
| Auth | `POST /api/auth/login` | POST | `AuthService.login` | **IMPLEMENTADO** | `permitAll` | `parseApiError` 400/401/429 | `api-error.mapper.spec 401/429` |
| Auth 2FA | `POST /api/auth/2fa/verify` | POST | `AuthService.verifyTwoFactor` | **IMPLEMENTADO** | `permitAll` | 422/403 | ✅ |
| Users | `GET /api/users/me` | GET | `PermissionService` (resolve `U-email`→id) | **PARCIAL** | `bearerAuth` | 404/401 | 🔴 falta spec |
| Users | `GET /api/users/{id}/permissions?companyId=` | GET | `PermissionService.loadPermissions` | **PARCIAL** | `USER_MANAGE` ou self | 400/403 fallback `ROLE` | 🔴 400 corrigido 2026-09-22 |
| Permissions | `GET /api/permissions` | GET | ❌ | **NÃO UTILIZADO** | `bearerAuth` | — | — |
| Roles | `GET /api/roles` | GET | ❌ | **NÃO UTILIZADO** | `bearerAuth` | — | — |
| Releases | `GET /api/releases?page&size&status&idExercicie` | GET | `ReleasesApiService.findAll` | **IMPLEMENTADO** | `ACCOUNTING_READ` | 400/403/404 | 🔴 |
| | `POST /api/releases` | POST | `create` | **IMPLEMENTADO** | `ACCOUNTING_WRITE` | 422 `EXERCISE_CLOSED` etc | 🔴 |
| | `POST /api/releases/{id}/confirm` →202 | POST | `requestConfirm` + `JobPollingService` | **IMPLEMENTADO** | `ACCOUNTING_APPROVE` | 422 business | 🔴 |
| | `POST /api/releases/{id}/annul` →202 | POST | `requestAnnul` | **IMPLEMENTADO** | `ACCOUNTING_APPROVE` | `CANNOT_ANNUL_RECTIFICATION` | 🔴 |
| | `PUT /api/releases/{id}` | PUT | `update` | **IMPLEMENTADO** | `ACCOUNTING_UPDATE` | 422 | 🔴 |
| | `POST /api/releases/{id}/cancel` | POST | `cancel` | **IMPLEMENTADO** | `ACCOUNTING_DELETE` | 400 | 🔴 |
| Accounts | `GET /api/accounts` | GET | `AccountsApiService.list` | **IMPLEMENTADO** | `ACCOUNTING_READ` | 404 | 🔴 |
| Blancetes | `POST /api/blancetes/generate` →202 | POST | `BlancetesApiService.generate` | **IMPLEMENTADO** | `ACCOUNTING_WRITE` | 422 `DRAFTS_PENDING` | 🔴 |
| | `POST /api/blancetes/{id}/make-definitive` | POST | `makeDefinitive` | **IMPLEMENTADO** | `ACCOUNTING_APPROVE` | `ALREADY_DEFINITIVE` | 🔴 |
| Exercises | `GET /api/exercicies` | GET | `ExercisesApiService.list` | **IMPLEMENTADO** | `ACCOUNTING_READ` | | ✅ (Topbar) |
| Diaries | `GET /api/diaries` | GET | `DiariesApiService.list` | **IMPLEMENTADO** | `ACCOUNTING_READ` | | 🔴 |
| DocumentsType | `GET /api/documents-type` | GET | `DocumentsTypeApiService.list` | **IMPLEMENTADO** | `ACCOUNTING_READ` | | 🔴 |
| LaunchType | `GET /api/launch-type` | GET | `LaunchTypesApiService.list` | **IMPLEMENTADO** | `ACCOUNTING_READ` | | 🔴 |
| ChartOfAccounts | `GET /api/chart-of-accounts` | GET | `ChartOfAccountsApiService.list` | **IMPLEMENTADO** | `ACCOUNTING_READ` | | 🔴 |
| Companies | `GET /api/companies` | GET | `CompanyContextService.loadCompanies` | **IMPLEMENTADO** | `bearerAuth` | | ✅ |
| Companies | `POST /api/companies` | POST | ❌ | **NÃO UTILIZADO** | `USER_MANAGE` | 409 | — |
| Invoicing Clients | `GET /api/invoicing/clients` | GET | ❌ (placeholder) | **NÃO UTILIZADO** | `INVOICING_READ` | | 🔴 |
| Invoicing Documents | `POST /api/invoicing/documents` `POST /{id}/emit` | POST | ❌ | **NÃO UTILIZADO** | `INVOICING_WRITE` | 422 `CONVERSAO_INVALIDA` | — |
| Invoicing SAFT | `POST /api/invoicing/saft/generate/*` | POST | ❌ | **NÃO UTILIZADO** | `INVOICING_READ` | | — |
| Stock | `POST /api/stock/*` (6) | POST | ❌ | **NÃO UTILIZADO** | ? | | — |
| Treasury Bank | `GET /api/treasury/bank-accounts` | GET | ❌ | **NÃO UTILIZADO** | `TREASURY_READ` | | — |
| Treasury Movements | `GET /api/treasury/movements` | GET | ❌ | **NÃO UTILIZADO** | `TREASURY_READ` | | — |
| Fixed Assets | `GET /api/fixed-assets` | GET | ❌ | **NÃO UTILIZADO** | `FIXED_ASSETS_READ` | | — |
| Fixed Assets Categories | `GET /api/fixed-assets/categories` | GET | ❌ | **NÃO UTILIZADO** | `FIXED_ASSETS_READ` | | — |
| Tax Codes | `GET /api/tax/codes` | GET | ❌ | **NÃO UTILIZADO** | `TAX_READ` | | — |
| Tax Obligations | `GET /api/tax/obligations` | GET | ❌ | **NÃO UTILIZADO** | `TAX_READ` | | — |
| CRM Leads | `GET /api/crm/leads` | GET | ❌ (placeholder `oportunidades.page`) | **NÃO UTILIZADO** | `CRM_READ` | | — |
| CRM Opportunities | `GET /api/crm/opportunities` | GET | ❌ | **NÃO UTILIZADO** | `CRM_READ` | | — |
| Reporting Accounting | `GET /api/reports/accounting/general` etc (4) | GET | `HttpAccountingReportingProvider` | **PARCIAL** | `REPORTING_READ` | 500 | ✅ mock vs http |
| Reporting Dashboard | `GET /api/reports/dashboard` (5) | GET | ❌ (`dashboard/geral` hardcoded) | **NÃO UTILIZADO** | `REPORTING_READ` | | 🔴 |
| Reporting Export | `GET /api/reports/export?format=` | GET | `ReportExportService` (pdf/excel) | **PARCIAL** | `REPORTING_EXPORT` | 415 | 🔴 |
| Documents | `POST /api/documents` `GET /{id}/download` | POST/GET | ❌ | **NÃO UTILIZADO** | `DOCUMENT_READ` | 415 `FileError` | — |
| Integration Links | `GET /api/integration/{module}/{type}/{id}/relations` | GET | ❌ (`rastreio.page` placeholder) | **NÃO UTILIZADO** | `INTEGRATION_READ` | 404 | — |
| Integration Events | `POST /api/integration/events/{id}/retry` | POST | ❌ | **NÃO UTILIZADO** | `INTEGRATION_RETRY` | 429 | — |
| AI Backend | `GET /api/ai/providers` etc | GET | ❌ | **NÃO UTILIZADO** | `AI_USE` | | — |
| Platform Admin | `GET /api/platform-admin/*` (14 ctrl) | GET/POST | `PlatformApiService` isolado | **IMPLEMENTADO** (SaaS) | `platform-permission` | | ✅ |

## AI Engine (82 montadas)

| Module | Endpoint | Method | Frontend consumer | Status |
|---|---|---|---|---|
| Users | `POST /api/users/auth/login` | POST | ❌ (usa backend `/api/auth/login`) | **NÃO APLICÁVEL À UI** (duplicado) |
| IA Classification | `POST /api/ia/classification/classify` | POST | `AccountingIaService` | **PARCIAL** (usa `ia-mocks` fallback) |
| IA Accounts | `GET /api/ia/accounts/search?q=` | GET | `AccountAutocomplete` (search) | **PARCIAL** |
| IA Datasets | `GET /api/ia/datasets/active` | GET | ❌ | **NÃO UTILIZADO** |
| IA Training | `POST /api/ia/training` →202 | POST | ❌ | **NÃO UTILIZADO** |
| IA OCR | `POST /api/ia/ocr/extrair` multipart | POST | ❌ (`release-ai-assistant` mock) | **NÃO UTILIZADO** |
| IA Usage | `GET /api/ia/usage/summary` | GET | ❌ | **NÃO UTILIZADO** |
| Settings | `GET /api/settings/user/:userId` | GET | ❌ | **NÃO UTILIZADO** |
| Notifications | `GET /api/notifications` | GET | `Topbar` bell (hardcoded 5) | **NÃO UTILIZADO** → deve vir de `/api/notifications` |

**Legenda:** `NÃO UTILIZADO` = API existe mas frontend ainda usa `mock`/`placeholder`/`hardcoded` em execução normal → deve migrar para HTTP real sem fallback silencioso.

**Próxima prioridade (fase 3-4):** Invoicing → Treasury → CRM → Fixed Assets → Tax → Documents → Integration (relations) → AI (classify/ocr).

Build `2026-09-22` `npx tsc --noEmit` ✅, `ng test` 29 passed (1 placeholder spec + 28 mapper).
