# Module Integration Map — ORTReport

> Owner = módulo que detém a tabela/fonte canónica (jOOQ `Tables.java` + `V1-V14`). Frontend consome owner via HTTP, não duplica.

## 1. Cross-module source of truth

| Entidade | Owner Module | Tabela | Endpoint canónico | Consumidor UI |
|---|---|---|---|---|
| **Company** | Accounting | `companies` | `GET /api/companies` `GET /{id}` | `CompanyContextService` → Topbar pill, CompanySwitcher |
| **User** | General | `users` | `GET /api/users/me` `GET /api/users/{id}` | `SessionService` + `AuthService` |
| **Role / Permission** | Authorization | `user_roles`, `permissions`, `role_permissions`, `user_role_assignments` | `GET /api/roles`, `GET /api/permissions`, `GET /api/users/{id}/permissions?companyId=` | `PermissionService` + `ModuleSidebar` |
| **Invoice / Client / Product** | Invoicing | `invoicing_documents`, `invoicing_clients`, `invoicing_products` | `GET /api/invoicing/documents`, `/clients`, `/products` | `Invoicing` pages |
| **Payment / Bank Account** | Treasury | `bank_accounts`, `treasury_movements` | `GET /api/treasury/bank-accounts`, `/movements` | `Treasury` pages |
| **Accounting Entry (Release)** | Accounting | `releases`, `release_lines` | `GET /api/releases`, `POST /{id}/confirm →202` | `Accounting` `lancamentos.page` |
| **Trial Balance (Blancete)** | Accounting | `blancetes`, `release_of_balancetes` | `POST /api/blancetes/generate →202`, `POST /{id}/make-definitive` | `Accounting` `balancetes.page` |
| **Tax Obligation / Period** | Tax | `tax_obligations`, `tax_periods` | `GET /api/tax/obligations`, `/periods` | `Tax` `obrigacoes.page` |
| **Asset / Category** | Fixed Assets | `fixed_assets`, `categories` | `GET /api/fixed-assets`, `/categories` | `FixedAssets` `lista.page` |
| **Warehouse / Stock Balance** | Stock | `warehouses`, `balances`, `batches` | `POST /api/stock/*` (6 ops) | `Stock` `saldos.page` |
| **Lead / Opportunity / Interaction** | CRM | `crm_leads`, `crm_opportunities` | `GET /api/crm/leads`, `/opportunities` | `CRM` `oportunidades.page` |
| **Document / Version** | DocumentManagement | `documents`, `document_versions` | `POST /api/documents`, `GET /{id}/download` (Blob) | `Documents` `lista.page` |
| **Report / Scheduled Report** | Reporting | `reporting_scheduled_reports`, `run_history` | `GET /api/reports/accounting/*`, `GET /api/reports/scheduled` | `Reporting` `general.page` etc |
| **AI Classification / Dataset** | AI Engine | `PGCAAccounts`, `IADatasets`, `EmbeddingTrainings` | `POST /api/ia/classification/classify`, `GET /api/ia/datasets` | `AI` `workspace.page` |
| **Audit Log** | General | `audit_logs` | `GET /api/platform-admin/audit-logs` (SaaS) vs `GET /api/users/{id}/audit`? | `Administration` `auditoria.page` |

## 2. Integration relations (canonical via Integration API)

Backend `V13` `integration_entity_links` + `integration_events` expõe:

```
POST /api/integration/links {company_id, source_module, source_entity_type, source_entity_id,
  target_module, target_entity_type, target_entity_id, relationship_type}
GET  /api/integration/{module}/{entityType}/{entityId}/relations → [links]
GET  /api/integration/events/{id} / POST /{id}/retry (INTEGRATION_RETRY)
```

Tipos `relationship_type`: `GENERATED_FROM`, `CONVERTED_TO`, `SETTLED_BY`, `GENERATED_ACCOUNTING_ENTRY`, `RELATED_TO`, `ATTACHED_TO`, `DERIVED_FROM`, `REVERSED_BY`

### Fluxos transversais canónicos

```
CRM Opportunity --CONVERTED_TO--> Invoice (Invoicing documents/convert)
Invoice --SETTLED_BY--> Payment (Treasury movements)
Invoice --GENERATED_ACCOUNTING_ENTRY--> Release (Accounting releases)
Opportunity --GENERATED_FROM--> Lead
Asset --DERIVED_FROM--> Invoice (FixedAssets create from purchase)
Tax Obligation --GENERATED_FROM--> Invoice / Release
Document --ATTACHED_TO--> any entity (Documents /links)
Report --DERIVED_FROM--> multiple modules (Reporting scheduled)
AI Classification --RELATED_TO--> Account (PGC)

Sem N+1: usar `GET /api/integration/.../relations` em detalhe, não `GET list + GET detail×N`.
```

### UI — onde mostrar

| Vista | Fonte Integration | Alternativa sem duplicação |
|---|---|---|
| `CRM → Oportunidade detalhe` | `GET /api/integration/crm/opportunity/{id}/relations` → mostra `Invoice` link `CONVERTED_TO` | Não fazer `invoice.opportunityId===` manual |
| `Invoicing → Documento detalhe` | `GET .../invoice/{id}/relations` → `Payment` `SETTLED_BY`, `Release` `GENERATED_ACCOUNTING_ENTRY` | Usar `links`, não FK directa |
| `Treasury → Movimento detalhe` | `.../treasury/movement/{id}/relations` → `Invoice` `GENERATED_FROM` | — |
| `Integration → Rastreio` | `GET /api/integration/events?companyId=&status=` + Timeline | Página dedicada já existe `rastreio.page` placeholder → consumir `IntegrationLinkService` |
| `Integration → Timeline` | `GET /api/integration/{module}/{type}/{id}/relations` | — |

## 3. Sequência de integração por fase

**Fase 3 (Accounting já parcial):** Completar `States`, `ActivitySectors`, `TaxAddress` (existem `GET /api/states` etc) removendo `fixtures` restantes.

**Fase 3b:** Invoicing `clients/products/documents` (owner Invoicing) → Treasury `bank-accounts/movements` (owner Treasury) → Stock `warehouses/balances` (owner Stock) — não duplicar `Customer` entre CRM/Invoicing, usar `Invoicing` como owner para faturação, `CRM` para oportunidade.

**Fase 4:** Fixed Assets `categories/assets` → Tax `codes/rates/periods` → CRM `leads/opportunities` (com `stage` flow).

**Fase 5:** Reporting `GET /api/reports/accounting/*` (valores oficiais, não calcular no frontend) + Documents `POST /api/documents` + `GET /download` Blob + Integration `relations` em cada detalhe.

**Fase 6:** Administration `GET /api/users`, `GET /api/roles`, `POST /api/users/{id}/roles` (via `USER_MANAGE`/`ROLE_MANAGE`) + AI Engine `POST /api/ia/classification/classify` (não `ia-mocks`).

## 4. Cache invalidation

- `company change` → `CompanyContextService.clearStaleState()` remove `ortreport.cache:*` + `switch$` cancela `polling`/`timers` (ver `JobPollingService`).
- `create|update|delete|confirm|annul|close` → invalidar `GET /api/releases`, `GET /api/blancetes`, `GET /api/integration/events` relevantes (não apenas lista local).
- `logout` → `SessionService.clear()` + `PermissionService.clear()` + `localStorage['ortreport.permissions']`.

## 5. Performance guards

- Paginação server-side (`page 1..100`, `limit 5..100` clamped) — nunca `fetchAll`.
- `debounce 300ms` para `search?q=` em `GET /api/ia/accounts/search`, `GET /api/contacts/filter`, etc.
- `JobPollingService` único com `interval 2s`, `takeUntil(destroy$)`, não por domínio.
- Requests independentes (`exercises + diaries + launch-types`) em `forkJoin`, dependentes (`create → confirm → poll`) sequenciais.
