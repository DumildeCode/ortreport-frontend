# Integration Decisions Log

> Registar apenas decisões reais com impacto produto/contrato. Formato §73.

## D1 — 2026-09-22 — Auth JWT sem companyId

**Pergunta:** `TokenService.generateToken` assina só `email`+`role`, mas `AuthorizationService.checkCompanyAccess(companyId, authenticatedCompanyId)` exige `companyId` do JWT. `PermissionService` deve chamar `GET /api/users/{id}/permissions?companyId=`?

**Opções:**
- A — Chamar sempre, tratar `403` como fallback
- B — Não chamar quando token sem `companyId`, usar `ROLE_PERMISSIONS` local

**Resposta:** **B** — implementado `PermissionService.getCompanyIdFromToken()`; se `null/0` → `restoreCached() || ROLE_PERMISSIONS`, sem HTTP. Evita `400/403` spam (`U-admin@admin.ao` 2026-09-22). Backend deveria incluir `companyId` no JWT em `V4__`, mas não editar `V1-V3` agora.

**Impacto:** `src/app/core/services/permission.service.ts:79` `loadPermissions()` early-return; nenhuma mudança backend.

---

## D2 — 2026-09-22 — Company switch sem reload

**Pergunta:** `CompanyContextService.switchCompany` deve fazer `window.location.reload()` (anterior) ou `clearStaleState()` + `generation`?

**Resposta:** **clearStaleState + generation** — `switch$` Subject cancela `polling`, `localStorage` prefix `ortreport.cache:*` limpo, `session.company` trocado, `permissions.loadPermissions()` recarregado, sem reload completo. Preserva SPA e evita `N+1` de `release`.

**Ficheiros:** `company-context.service.ts:17`, `session.service.ts` `switch$`.

---

## D3 — 2026-09-22 — Dashboard KPIs (Respondido)

**Encontrado:** `dashboard/geral.page` `kpi-card` `1.200.000 Kz` hardcoded; backend tem `GET /api/reports/dashboard` (5 endpoints) e `GET /api/reports/financial`.

**Opções:**
- A — Consumir `GET /api/reports/dashboard` agregado
- B — Consumir `GET /api/reports/financial` + `GET /api/reports/sales` etc e montar no `AccountingReportingFacade`

**Resposta:** **A — dashboard agregado** (utilizador 2026-09-22). `Dashboard Geral` usará `GET /api/reports/dashboard` como fonte canónica única, cacheável, via `ReportingDashboardFacade`. Detalhes por domínio (`financial`, `sales`) permanecem em `GET /api/reports/financial|sales` para drill-down, mas KPIs do `geral.page` vêm do agregado.

**Impacto:** Próxima fase 3 integrará `src/app/features/dashboard/pages/geral.page.ts` → `HttpReportsDashboardProvider` → `GET /api/reports/dashboard`; remover `kpi-card` hardcoded.

**Ficheiros a alterar:** `features/dashboard/*`, `core/api/reporting/dashboard.*`, `reporting/ReportingDashboard` service (a criar).

---

## D4 — 2026-09-22 — CRM → Invoice conversão (Respondido)

**Encontrado:** `POST /api/crm/opportunities/{id}/stage` e `POST /api/invoicing/documents/{id}/convert` + `Integration` `CONVERTED_TO`.

**Opções:**
- A — Botão `Converter` em `Opportunity detalhe` chama `POST /api/crm/opportunities/{id}/stage` com `targetStage=CONVERTED`, depois `Integration` link
- B — Chama directo `POST /api/invoicing/documents/{id}/convert` a partir da oportunidade

**Resposta:** **A — CRM stage** (utilizador 2026-09-22). `Opportunity` é owner da transição; `POST /api/crm/opportunities/{id}/stage` cria `Invoice` via backend e `Integration` link `CONVERTED_TO` automaticamente. Frontend depois consome `GET /api/integration/crm/opportunity/{id}/relations` para mostrar `Invoice` gerado. Não chamar `Invoicing convert` directo a partir de oportunidade.

**Impacto:** `features/crm/pages/oportunidades.page.ts` → `CrmOpportunityService.moveStage()` + `IntegrationLinkService.getRelations()`; `Invoicing convert` reservado para `Invoicing/documents` `CONVERTED_TO` entre tipos de documento faturação.

**Ficheiros a alterar:** `features/crm/*`, `features/integration/*`.

---

## D5 — 2026-09-22 — Separação PLATFORM vs COMPANY (Respondido)

**Encontrado:** `platform_admins` (tabela, JWT `platformAdmin:true` 12h via `PlatformAdminAuthService`) já é scope separado de `users` (JWT `email/role/userId/companyId` 24h via `TokenService`). `SecurityFilter` só resolve `users`; `requirePlatformAdmin` rejeita JWTs de empresa. Roles `ADMIN/TECHNICAL/USER` são company-scoped (`user_roles.company_id`, `AuthorizationService` chave `userId:companyId`, TTL 30s, 10k).

**Opções:**
- A — Reutilizar scopes existentes (platform `platform_admins` + company `users`)
- B — Criar novo enum/scope paralelo

**Resposta:** **A** — sem novo scope. CENTRAL_ADMIN = `platform@ortreport.ao` (SUPER_ADMIN, `platform_admins`, senha preservada); COMPANY_ADMIN = `srsaiombo@ortreport.com` / SRSAIOMBO (`users.role=ADMIN`, empresa ORT Demo NIF 5418000000, subscrição MAX `tenant_ref=company-<id>` + todos os `SaasModuleCode`). Frontend: `PlatformAuthService` (`ortreport.platform`) + `platformAdminGuard` exige token plataforma (fecha leak que aceitava qualquer sessão empresa); `authInterceptor` usa token plataforma em `/api/platform-admin/**`; ERP guards exigem sessão empresa. Seed idempotente `POST /api/admin/seed/demo` + limpeza DEV `POST /api/admin/seed/clean-demo` (`confirm=DEV_CLEANUP_YES`, recusa com perfil `prod`, nunca apaga `platform@ortreport.ao`, preserva `audit_logs`).

**Ficheiros:** backend `modules/General/AdminSeed/*`, `config/Security.java` (permitAll seed/demo+status); frontend `platform-admin/services/platform-auth.service.ts`, `pages/platform-login.page.ts`, `services/platform-admin.guard.ts`, `services/platform-permission.service.ts`, `layout/platform-topbar.component.ts`, `core/interceptors/auth.interceptor.ts`, `app.routes.ts` (`platform-admin/login`).

---

## D6 — 2026-09-22 — Role TECHNICAL (Respondido B com escopo explícito)

**Encontrado:** TECHNICAL só em seeds V8/V13/V14 + `UserRole.fromDb(2)`; nenhum controller/service impõe regra especial (matches restantes são `TechnicalCategories/Technicians`, domínio contabilístico).

**Resposta:** **B — escopo explicitado e testado, sem mudar resolução:** TECHNICAL permanece company-scoped; fronteira reforçada por construção (JWT empresa sem claim `platformAdmin`, `verifyPlatformToken` rejeita; `SecurityFilter` não resolve admins plataforma em endpoints empresa) e coberta por `AdminScopeTest` (company×platform rejeição mútua, TECHNICAL sem claim plataforma). Nenhuma permissão nova criada; `ROLE_PERMISSIONS` TECHNICAL já só contém company perms.

---

## D7 — 2026-09-22 — Cliente SAIOMBO MAX 2 anos (saiombo@ortreports.ao / 12345678)

**Encontrado:** `saas_plans` tem MAX (10 módulos) como máximo padrão; `saas_subscriptions` tem `started_at/expires_at/status` mas `EntitlementService.resolve()` ignorava `expires_at` (subscrição ACTIVE expirada continuava com acesso total). `platform_admins` já tinha `platform@ortreport.ao`; não existia `admin@ortreports.ao`.

**Resposta:** Seed `POST /api/admin/seed/demo` cria `saiombo@ortreports.ao` (COMPANY_ADMIN, `users.role=ADMIN` + assignment ADMIN na ORT Demo) e `admin@ortreports.ao` (PLATFORM_ADMIN, SUPER_ADMIN, senha preservada se existir); subscrição `SUB-DEMO-MAX-2Y` ACTIVE, `ANNUAL`, montante = preço comercial anual MAX × 2 (lido de `saas_plan_prices`), `started_at=now`, `expires_at=+2 anos`, todos os `SaasModuleCode` atribuídos; re-execução renova as datas e invalida cache `entitlement:`. `resolve()` agora devolve entitlement mínimo (`REPORTING`, plano `EXPIRED`) quando `now > expiresAt` — `checkModuleAccess` nega o resto com 403. Sem plano novo, sem datas no frontend.

**Ficheiros:** backend `General/AdminSeed/*`, `PlatformAdmin/Services/EntitlementService.java` (`isExpired` público + zona Africa/Luanda), teste `AdminScopeTest` (+5: expiração nula/passada/futura, `expiryFor=+2y`, `SUBSCRIPTION_YEARS=2`).

---

## Template para novas decisões

```
## D{n} — YYYY-MM-DD — Título

**Pergunta:**
...
**Encontrado:**
**O backend disponibiliza:**
**Opções:**
A — ...
B — ...
**Resposta:** ...
**Impacto:**
**Ficheiros alterados:**
```
