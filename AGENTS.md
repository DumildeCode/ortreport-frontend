# AGENTS.md — ortreport-frontend

## Setup
- Requires Node 24 + npm 11.13.0 (`packageManager` field). `npm install`.
- Not a git repo yet — init before pushing:
  ```bash
  git init
  git remote add origin https://github.com/ortsystem/ortreport-frontend.git
  git checkout -b development
  git push -u origin development
  git checkout -b production
  git push -u origin production
  ```
  Default branches are `development` (integration) and `production` (release). No `main`.

## Commands
- `ng serve` → http://localhost:4200 (dev-server, `development` config).
- `ng build` — production (budgets: initial 500kB warn / 1MB error, component 4kB/8kB, `outputHashing: all`).
- `npx tsc --noEmit --project tsconfig.app.json` — typecheck without emit (strict).
- `ng test` — Vitest + jsdom (`@angular/build:unit-test`). Single file: `ng test -- --run src/app/foo.spec.ts`.

## Architecture
- **Angular 22 standalone** (`src/main.ts` → `App` + `app.routes.ts`). No NgModules. Use `inject()`, `signals`, `computed`, `@if/@for`, `provideRouter(withComponentInputBinding)`.
- `src/app/layout/`: `app-shell` (ERP: TopBar + ModuleSidebar + BottomNavigation + Content) vs `auth-layout` (login/register/2FA: visual `public/login.png|register.png` + form panel). `platform-admin/layout/` has `PlatformAdminShell` — separate, no BottomNavigation, no CompanySwitcher.
- `src/app/core/`: `models/` (auth, pagination, permission, two-factor), `services/` (AuthService owns 2FA `verifyTwoFactor()` + `pendingChallenge` signal, SessionService, TwoFactorApiService → `/api/platform-admin/**`), `guards/` (`authGuard`, `platformAdminGuard`, `twoFactorGuard`), `interceptors/` (`auth`, `error`), `config/module-navigation.config.ts` is single source for ERP modules/sidebars.
- `src/app/features/`: lazy-loaded per route (`loadChildren`/`loadComponent`). ERP modules: `dashboard, accounting, invoicing, stock, treasury, fixed-assets, tax, crm, reporting, documents, integration, ai, administration`. Auth: `features/auth/login.page.ts` + `two-factor/` (challenge/setup/settings/recovery).
- `src/app/platform-admin/`: isolated SaaS control plane under `/platform-admin` namespace. No customer data (`tenantRef` only). Own models/services/routes, reuses shared UI. Check isolation: must not import `AccountingApiService` etc.
- `src/app/shared/`: reusable UI (`otp-input` 6-digit, `qr` canvas-local, `toast`, `data-table`, etc.).
- `template/` (css/style.css, js/script.js, assets) is design source of truth — adapt, don't rebuild from scratch; tokens in `src/styles.scss` (`--blue`, `--surface`, `--border`, etc.). `public/` mapped via `angular.json` assets (`public/**` → `/`).

## Regras obrigatórias de qualidade

- **Tipagem estática obrigatória**: proibida tipagem dinâmica (`any`, `as any`, `@ts-ignore`, `Object`, `Record<string,any>`); todas as variáveis, parâmetros, retornos, signals e observables devem ter tipo estático preciso. Usar `unknown` + type guard quando o valor vier de fora.
- **`LIMIT` obrigatório em queries**: qualquer chamada de listagem/consulta à API deve enviar/validar limites explícitos (`page`/`pageSize`/`limit`); não consumir listas sem limite definido.
- **Erros e retornos documentados por rota**: contratos de API e erros devem ser tipados e documentados com o DTO/schema específico; proibido tratar respostas genéricas ou sem tipo.

## TypeScript / Style
- `strict:true` + `noImplicitAny`, `strictNullChecks`, `strictTemplates` — **ZERO `any`** (`any`, `as any`, `@ts-ignore`, `Object`, `Function`, `Record<string,any>`, `Observable<any>` all forbidden). Use `unknown` + type guard → concrete type. Cast `event.target as HTMLInputElement` is allowed; silencing cast is not.
- Prettier enforced (`.prettierrc`), EditorConfig 2 spaces. SCSS `inlineStyleLanguage`.

## Gotchas
- 2FA flow: `login` → `requiresTwoFactor:true` → `/two-factor` (challengeId+expiresAt authority), verify → token set. Challenge guard blocks direct `/two-factor` without `pendingChallenge` or `history.state.challenge`. Codes/secrets/recovery codes are signals cleared on `ngOnDestroy` — never persist to `localStorage`.
- QR: rendered locally from `otpauthUri` (deterministic canvas), never sent to external QR API.
- Platform admin RBAC: `platform-permission.model.ts` (`PLAN_READ`, `PAYMENT_APPROVE`, `BLOCK_ACCESS`…); ERP RBAC separate (`permission.model.ts`).
- `dist/`, `node_modules/` ignored (`.gitignore`).

## Verify before PR
```bash
npx tsc --noEmit --project tsconfig.app.json
ng build --configuration=development
# for platform-admin isolation: ensure no CompanySwitcher/BottomNavigation leaks into PlatformAdminShell
```
