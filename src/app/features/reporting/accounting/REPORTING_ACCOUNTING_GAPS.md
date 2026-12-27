# Reporting → Contabilidade — GAPs e Estado de Implementação

> **Módulo:** `src/app/features/reporting/accounting/`  
> **Data:** 2026-09-21 · **Autor:** Frontend Senior Angular  
> **Fonte canónica:** `models/reporting-accounting.model.ts` + `providers/http-accounting-reporting.provider.ts` + `mocks/mock-accounting-reporting.ts`  
> **Princípio:** Reporting é *read model* — não duplica motor contabilístico. Fonte primária: `Accounting` (+ `Treasury` para DFC, `Reporting` para demonstrações).

---

## 1. Resumo executivo

| Domínio | Backend | Mock | UI | GAP crítico? |
|---|---|---|---|---|
| Balancete (Trial Balance) | ✅ existe `/reports/accounting/trialBalance` | ✅ `mockTrialBalance` | ✅ `trial-balance.page` | Não |
| Balanço (BalanceSheet) | ✅ `/balanceSheet` + comparativo | ✅ variações +10% | ✅ com drill-down por conta | Não — falta teste E2E de `balanced` |
| DRE (IncomeStatement) | ✅ `/incomeStatement` | ✅ | ✅ `income-statement.page` com var. % | Não |
| DFC (CashFlow) | ⚠️ parcial `/cashFlow` | ✅ método DIRECT | ✅ `cash-flow.page` + `cash-flow-gap-alert` | **Sim — DFC incompleta se Tesouraria sem classificação** |
| Notas às Contas | ❌ **GAP** — `Http` lança `throwError('sem endpoint')` | ✅ `mockNotes` | ✅ `notes.page` | **Sim** |
| Livro Diário (Journal) | ✅ `/journal` | ✅ | ✅ `journal.page` | Não |
| Livro Razão (Ledger) | ✅ `/ledger/{accountCode}` | ✅ | ✅ `ledger.page` | Não |
| Movimentos por Conta | ✅ `/accountMovements/{accountCode}` | ✅ | ✅ `account-movements.page` | Não |
| Comparativos | ✅ `/comparative` | ✅ | ✅ `comparative.page` | Não |
| Indicadores | ✅ `/indicators` | ✅ | ✅ `indicators.page` | Não |
| Exportação | ❌ **GAP** — sem `/api/reports/export` | ❌ placeholder `window.alert` | ⚠️ `report-export-menu` (dumb) pronto | **Sim** |
| Agendamento | ⚠️ parcial — só `MONTHLY` mock | ✅ `ScheduledPage` mock QUEUED→COMPLETED | ✅ `report-job-status` + `scheduled.page` | **Sim — trimestral/semestral/anual em GAP** |

**Legenda:** ✅ completo · ⚠️ parcial · ❌ GAP

---

## 2. Matriz detalhada por relatório

### 2.1 Demonstrações financeiras

| Relatório | `ReportType` | Endpoint backend (real) | Mock | UI (container + dumb) | GAP descrição | Prioridade | Próximo passo backend |
|---|---|---|---|---|---|---|---|
| **Balancete** | `TRIAL_BALANCE` | `GET /api/reports/accounting/trialBalance?startDate&endDate&exercise&currency` | `mockTrialBalance` — 6 contas PGC, total equilibrado | `pages/trial-balance/trial-balance.page.ts` (smart) + tabela inline | Nenhum funcional. Falta paginação server-side se >500 linhas | **Baixa** | Adicionar `page & pageSize` e `accountCode` filter |
| **Balanço** | `BALANCE_SHEET` | `GET /api/reports/accounting/balanceSheet?startDate&endDate&comparativeStart&comparativeEnd` | `mockBalanceSheet` com comparativo 2025 (total 2.5M vs 2.8M) | `pages/balance-sheet/balance-sheet.page.ts` + badge `EQUILIBRADO` + drill-down `accountCodes → /trial-balance` | Backend não valida `balanced` em runtime — UI confia no campo. Sem notas de rodapé por rubrica | **Média** | Validar `activo.total === capital+passivo` no service jOOQ; expor `details` por rubrica |
| **DRE por Natureza** | `INCOME_STATEMENT` | `GET /api/reports/accounting/incomeStatement?startDate&comparativeStart` | `mockIncomeStatement` com variação 20-25% | `pages/income-statement/income-statement.page.ts` + `computed rows` + `N/A` quando base 0 | Sem DRE por Funções (GAP assumido — só Natureza). Sem `comparativeEnd` em `Http` (só `comparativeStart`) — divergência com BalanceSheet | **Média** | Alinhar `Http.getIncomeStatement` para enviar `comparativeEnd` + adicionar `type=NATUREZA|FUNCOES` |
| **DFC** | `CASH_FLOW` | `GET /api/reports/accounting/cashFlow` | `mockCashFlow` DIRECT, gap=null | `pages/cash-flow/cash-flow.page.ts` + `cash-flow-section` + `cash-flow-summary` + `cash-flow-gap-alert` | **GAP controlado:** `CashFlowReport.gap: string \| null`. Se Tesouraria sem movimentos classificados, backend retorna gap e UI mostra alerta amber. Método INDIRECT ainda não validado em produção | **Alta** | Implementar classificação automática Treasury→DFC; expor `GET /treasury/cashflow-classification` e preencher `gap` com instrução accionável |
| **Notas às Contas** | `NOTES` | ❌ **sem endpoint** — `HttpAccountingReportingProvider.getNotes()` faz `throwError('backend GAP')` | `mockNotes` 3 notas (políticas, caixa, clientes) | `pages/notes/notes.page.ts` + `notes-table` | UI 100% dependente de mock. Sem paginação nem `reference` linkável | **Alta** | Criar `GET /api/reports/accounting/notes` + `POST /notes` (CRUD) com `number,title,description,value,reference` |

### 2.2 Livros obrigatórios

| Relatório | `ReportType` | Endpoint | Mock | UI | GAP | Prioridade |
|---|---|---|---|---|---|---|
| **Livro Diário** | `JOURNAL` | `GET /journal?start&end&exercise` | `mockJournal` 2 lançamentos | `pages/journal/journal.page.ts` + `journal-table` (Data, Nº, Diário, Documento) | Sem filtro por `diary` / `document` / texto livre; sem paginação | **Média** | Adicionar `?diary=&search=&page=` |
| **Livro Razão** | `LEDGER` | `GET /ledger/{accountCode}?start&end` | `mockLedger` 3 entries + saldo progressivo | `pages/ledger/ledger.page.ts` + `ledger-filter` + `ledger-summary` + `ledger-table` | `accountCode` sem validação PGC (aceita qualquer string). Sem exportação real | **Baixa** | Validar `accountCode` contra `PGCAccts`; devolver `404` se inexistente |
| **Movimentos por Conta** | `ACCOUNT_MOVEMENTS` | `GET /accountMovements/{accountCode}` | `mockAccountMovements` (initial 800k, debit 140k) | `pages/account-movements/account-movements.page.ts` + 3 dumb components | Duplicação lógica com Ledger — Ledger tem `balance` progressivo, Movimentos tem `initial/final`. Manter ambos mas documentar diferença | **Baixa** | Unificar ou documentar em Swagger: Ledger = razão, Movimentos = extracto |

### 2.3 Análises

| Relatório | `ReportType` | Endpoint | Mock | UI | GAP | Prioridade |
|---|---|---|---|---|---|---|
| **Comparativos** | `COMPARATIVE` | `GET /comparative?start&end&comparativeStart&comparativeEnd` | `mockComparative` Vendas/CMV/RL | `pages/comparative/comparative.page.ts` + `comparative-filter` + `comparative-table` | Sem comparativo multi-período (só 1 vs 1). Sem gráfico | **Baixa** | Adicionar `GET /comparative/chart` ou `periods: ReportPeriod[]` |
| **Indicadores** | `INDICATORS` | `GET /indicators?start&end` | `mockIndicators` 3 rácios (margem, liquidez, autonomia) | `pages/indicators/indicators.page.ts` + `indicators-filter` + `indicators-grid` + `indicator-card` | Só 3 indicadores; sem séries históricas nem thresholds | **Baixa** | Expandir para `ROE, ROA, endividamento` + `GET /indicators/history` |

---

## 3. Exportação — `report-export-menu`

**Componente reutilizável:** `src/app/features/reporting/accounting/components/report-export-menu/report-export-menu.component.ts`  
**Selector:** `app-report-export-menu` · **Tipo:** dumb (Input/Output) · **Standalone**

| Formato | Label UI | Backend | Mock | UI | GAP | Prioridade |
|---|---|---|---|---|---|---|
| **PDF** | PDF | ❌ GAP — sem `POST /api/reports/export?reportType&format=PDF` | `window.alert` placeholder em `*.page.ts:exportFile()` | ✅ `ReportExportMenu` emite `export: ExportFormat` | Sem geração binária, sem `Content-Disposition`, sem `fileName` | **Alta** |
| **EXCEL** | Excel | ❌ GAP — idem `format=EXCEL` | placeholder | ✅ | Sem `.xlsx` streaming | **Alta** |
| **CSV** | CSV | ❌ GAP — `format=CSV` | placeholder | ✅ (badge GAP se `availableFormats` não incluir) | CSV é trivial mas ainda não exposto | **Média** |
| **JSON** | JSON | ❌ GAP — `format=JSON` | placeholder | ✅ | Útil para integração; já existe JSON das GETs, mas falta endpoint unificado | **Média** |

**Props do componente:**
```ts
@Input() availableFormats: readonly ExportFormat[] = ['PDF','EXCEL','CSV','JSON']
@Input() disabled = false
@Input() loadingFormat: ExportFormat | null = null
@Output() export = new EventEmitter<ExportFormat>()
```

**Integração futura (contrato proposto):**
```
POST /api/reports/export          → 202 Accepted { jobId, status: QUEUED }
GET  /api/reports/jobs/{jobId}    → { status: QUEUED|PROCESSING|COMPLETED|FAILED, fileUrl?, error? }
GET  /api/reports/export/{jobId}/download → binary (PDF/Excel/CSV)
```
UI já consome `ReportJobStatus` para polling — ver secção 4.

**Texto UI:** pt-PT (“Exportar PDF”, “A gerar ficheiro…”, “indisponível (GAP backend)”).

---

## 4. Agendamento — `scheduled.page` + `report-job-status`

**Página container:** `src/app/features/reporting/accounting/pages/scheduled/scheduled.page.ts`  
**Rota:** `/reporting/accounting/scheduled` (lazy) — adicionada em `reporting.routes.ts`  
**Dumb filhos:** `scheduled-period-card` (por periodicidade) + `scheduled-jobs` (lista) + `report-job-status` (linha) + `report-export-menu` (formato)

### 4.1 Periodicidades

| `ReportPeriodType` | Label | Disponibilidade UI | Backend | GAP | Prioridade | Cron proposto |
|---|---|---|---|---|---|---|
| `MONTHLY` | Mensal | ✅ **DISPONÍVEL** — card verde, botão `Agendar mensal` activo, mock adiciona job `QUEUED` | ⚠️ mock local `POST /schedules { periodType: MONTHLY }` sem persistência | Nenhum em UI; falta persistência + e-mail | **Alta** (já entregue mock) | `0 7 1 * *` — 1.º dia útil 07:00 |
| `QUARTERLY` | Trimestral | ❌ GAP — card amber, botão `Indisponível` desabilitado + `gapReason` | ❌ sem endpoint | Requer agregação Q1–Q4, validação `comparativeStart/End` trimestral | **Média** | `0 7 1 1,4,7,10 *` |
| `SEMIANNUAL` | Semestral | ❌ GAP — idem | ❌ | Requer H1/H2, DRE semestral | **Média** | `0 7 1 1,7 *` |
| `ANNUAL` | Anual | ❌ GAP — idem | ❌ | Fecho exercício, Balanço anual auditável | **Média** | `0 7 1 1 *` |
| `CUSTOM` | Personalizado | ❌ GAP implícito — não exposto na UI (só via `ReportPeriod` custom) | ❌ | Sem UI para intervalo arbitrário | **Baixa** | `—` |

**Form de agendamento mensal (mock):**
- `@Input` selects: `ReportType` (10 opções) + `ExportFormat` via `report-export-menu` + `email` opcional
- `signal<ScheduledFormState>` + `scheduleMonthly()` → push `ReportJob QUEUED` + `window.alert` com contrato futuro
- `simulateJobProgress()` → `QUEUED → PROCESSING(18%→56%→100%) → COMPLETED`

### 4.2 Estados de job — `report-job-status`

**Componente:** `src/app/features/reporting/accounting/components/report-job-status/report-job-status.component.ts`  
**Selector:** `app-report-job-status` · **Estados:** `QUEUED | PROCESSING | COMPLETED | FAILED`

| Estado | Badge | Ícone | Cor | Descrição UI | Backend esperado |
|---|---|---|---|---|---|
| `QUEUED` | `EM FILA` | `fa-clock` | `gray` | “Na fila — início em breve” + `createdAt` | Fila RabbitMQ/BullMQ pendente |
| `PROCESSING` | `A PROCESSAR` | `fa-spinner fa-spin` | `blue` | Barra progresso `0–100%` + `updatedAt` | Worker a gerar PDF/Excel |
| `COMPLETED` | `CONCLUÍDO` | `fa-circle-check` | `green` | Link `Descarregar` + `fileName` + retenção 7 dias | `fileUrl` + `Content-Disposition` |
| `FAILED` | `FALHOU` | `fa-circle-xmark` | `red` | `errorMessage` inline + botão `Reagendar` | `error` + `retry` endpoint |

**Props:**
```ts
@Input({required:true}) status: ReportJobStatus
@Input() reportTypeLabel: string
@Input() format: string
@Input() fileName: string | null
@Input() fileUrl: string | null
@Input() updatedAt: string | null
@Input() errorMessage: string | null
@Input() progress: number | null
```

**Mock jobs em `scheduled.page`:** 4 exemplos cobrem os 4 estados (ver `MOCK_JOBS`).

**Contrato futuro:**
```
POST   /api/reports/schedules              { reportType, periodType, format, email?, cron? } → { scheduleId }
GET    /api/reports/schedules              → Schedule[]
DELETE /api/reports/schedules/{id}
GET    /api/reports/jobs                   → ReportJob[]
GET    /api/reports/jobs/{id}              → ReportJob (polling)
POST   /api/reports/jobs/{id}/retry
```

---

## 5. Tabela consolidada — o que falta para “sem GAPs”

| # | GAP | Evidência no repo | Esforço | Prioridade | Dono |
|---|---|---|---|---|---|
| G1 | `Notes` sem backend | `http-accounting-reporting.provider.ts:37 throwError` | 3 dias | **Alta** | Backend — criar `ReportsNotesController` + jOOQ |
| G2 | `DFC gap` quando Treasury vazio | `CashFlowReport.gap` + `cash-flow-gap-alert` | 5 dias | **Alta** | Backend Treasury + Frontend já pronto |
| G3 | Exportação binária (PDF/Excel/CSV) | `*.page.ts exportFile() → window.alert` + `ReportExportMenu` pronto | 8 dias | **Alta** | Backend — `ReportsExportController` + `ReportJobStatus` + S3/MinIO |
| G4 | Agendamento trimestral/semestral/anual | `PERIOD_OPTIONS` com `availability:GAP` + `scheduled-period-card` disabled | 5 dias | **Média** | Backend — `ReportsSchedulesService` + cron |
| G5 | Export JSON unificado | idem G3 mas `format=JSON` | 1 dia | **Média** | Backend — reaproveitar GETs existentes |
| G6 | `IncomeStatement` `comparativeEnd` não enviado | `http.getIncomeStatement` só envia `comparativeStart` | 0.5 dia | **Média** | Frontend — alinhar com BalanceSheet |
| G7 | Paginação Journal/Ledger | Sem `page` param | 3 dias | **Baixa** | Backend + Frontend `data-table` paginado |
| G8 | Validação `accountCode` PGC | `LedgerPage.load()` aceita qualquer string | 1 dia | **Baixa** | Backend 404 + Frontend `account-movements-filter` com autocomplete |
| G9 | Gráficos Comparativos/Indicadores | Só tabelas/cards | 4 dias | **Baixa** | Frontend — `charts` lib (já existe `kpi-card`) |

---

## 6. Como testar o que já existe (sem backend)

1. **Mock mode:** `ACCOUNTING_DATA_MODE = 'MOCK'` em `src/app/features/accounting/providers/accounting-data-mode.ts` → todos os relatórios usam `mock-accounting-reporting.ts`.
2. **Navegar:** `/reporting/accounting` → dashboard → cada card “Gerar relatório” → páginas já carregam mock com `delay 450ms`.
3. **Exportação:** Em qualquer página, clicar nos botões do `app-report-export-menu` (PDF/Excel/CSV/JSON) → evento `export` → container faz `window.alert` com URL futuro (verificar `availableFormats`).
4. **Agendamento:** `/reporting/accounting/scheduled` → card “Mensal” → `Agendar mensal` → novo job `QUEUED` aparece em `app-scheduled-jobs` → `Simular progresso` → `PROCESSING 62%` → `COMPLETED` com `fileName`. Cards trimestral/semestral/anual mostram badge `GAP` + `gapReason`.
5. **Estados de job:** Secção “Ciclo de vida do job” na mesma página mostra os 4 `app-report-job-status` lado a lado.

---

## 7. Decisões de UI e convenções respeitadas

- **Standalone + dumb/smart:** `scheduled.page` (smart, signals) compõe `scheduled-period-card`, `scheduled-jobs`, `report-job-status`, `report-export-menu` (dumb, só `@Input/@Output`).
- **Reutilização:** `report-export-menu` e `report-job-status` ficam em `components/` partilhado do feature (não duplicado por página) — verificados antes de criar.
- **Tipagem strict:** `strict:true`, zero `any`, `ReportExportOptions['format']`, `ReportJobStatus`, `ScheduledPeriodType`.
- **pt-PT:** todos os labels (“Mensal”, “Trimestral”, “EM FILA”, “A PROCESSAR”, “CONCLUÍDO”, “FALHOU”, “Agendar mensal”, “GAP — …”).
- **Design tokens:** `var(--blue)`, `var(--amber)`, badges `gray/blue/green/red/amber/violet`, sem hardcode `localhost`.

---

## 8. Próximos passos recomendados (ordem)

1. **G1 + G2** — Notas e DFC completa (desbloqueiam auditoria).
2. **G3** — Exportação com jobs + `report-job-status` polling real (desbloqueia “Exportações” e “Agendados” do `reporting.routes.ts` que hoje são `PlaceholderPage`).
3. **G4** — Trimestral/semestral/anual (ativar cards GAP removendo `disabled` quando backend pronto — sem mudança UI).
4. **G6** — Fix `comparativeEnd` em IncomeStatement (1 linha).
5. **G7–G9** — Paginação e gráficos quando volume justificar.

---

*Fim — este ficheiro é a fonte única de GAPs para Reporting → Contabilidade. Actualizar a cada entrega backend.*
