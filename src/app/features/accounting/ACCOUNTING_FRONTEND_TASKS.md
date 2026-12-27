# ACCOUNTING_FRONTEND_TASKS.md — TASK 160

> Fases conforme TASK 161. Estados: TODO / IN_PROGRESS / DONE / BLOCKED / GAP

| Fase | Task | Estado | Notas |
|---|---|---|---|
| 1 | Audit + API availability | DONE | `http://localhost:8081/swagger-ui.html` offline → MOCK |
| 2 | Models + Types | DONE | `models/` 9 arquivos, ZERO any |
| 3 | Provider abstraction | DONE | `AccountingDataProvider` + `Http` + `Mock` + `Facade` |
| 4 | Mock provider | DONE | `mocks/` 5 arquivos + 25 releases + 5 blancetes + 20 contas |
| 5 | Accounting shell | DONE | `AppShell` existente + `ModuleSidebar` |
| 6 | Overview | DONE | KPIs derivados de provider, não hardcoded |
| 7 | Chart of Accounts | DONE | tree + search debounce 320ms |
| 8 | Accounts | DONE | tabs Resumo/Movimentos GAP/Regras |
| 9 | Exercises | DONE | close com regra draftCount |
| 10 | Diaries | DONE | 8 diários, GAP DiaryAccounts |
| 11 | Document Types | DONE | 10 tipos |
| 12 | Launch Types | DONE | SYSTEM_ONLY 2/3 bloqueado |
| 13 | Releases List | DONE | paginação server-like, filtros URL, debounce |
| 14 | Release Editor | DONE | header + lines + balance + moeda |
| 15 | Release Detail | DONE | audit + relations |
| 16 | Async Job UI | DONE | QUEUED→PROCESSING→COMPLETED sem % fictícia |
| 17 | AI Assistant | DONE | drawer, nunca auto-confirm |
| 18 | Blancetes | DONE | PROVISIONAL→DEFINITIVE irreversível |
| 19 | Equilibrium | DONE | via backend `GET /equilibrium` |
| 20 | Cross-module | IN_PROGRESS | Integration links placeholder |
| 21 | Gap reporting | DONE | `ACCOUNTING_GAPS.md` + `ACCOUNTING_API_MAPPING.md` |
| 22 | Tests | TODO | unit/component/E2E pendente |
| 23 | Performance | IN_PROGRESS | pagination, signals, sem virtualização ainda |
| 24 | Final audit | TODO | visual/UX/a11y/typecheck |

**Mock/Real Switch:** `providers/accounting-data-mode.ts` `ACCOUNTING_DATA_MODE='MOCK'` → `'API'` sem reconstruir telas.
