# ACCOUNTING_FRONTEND_GAPS.md

> Gerado via análise do backend real (20 domínios Accounting) + AI engine AGENTS.md.
> Cada gap indica dependência backend concreta; frontend não deve fingir suporte.

| # | GAP | Impacto | Backend actual | Backend necessário | Endpoint sugerido | Dep. Frontend |
|---|---|---|---|---|---|---|
| 1 | Livro Diário (jornal cronológico global) | Alto — visão auditoria | `Releases` existe mas sem endpoint cronológico global com saldo progressivo; `GET /api/releases` exige `idExercicie` e paginação | Agregador journal com filtro global por período, diário, conta | `GET /api/accounting/journal?dateFrom&dateTo&diary&account&page&pageSize` | `accounting/pages/journal` |
| 2 | Livro Razão / Movimentos por Conta | Alto | `ReleaseLines` lista por release, não por conta; sem endpoint conta→movimentos | Endpoint conta → linhas paginadas + saldo progressivo | `GET /api/accounts/{id}/movements?exercicie&period&diary&page` | `AccountDetail → Movimentos` |
| 3 | Apuramento de Resultados (Classes 6/7 → 8) | Alto | `Exercicies.close` só bloqueia DRAFT, não executa apuramento | Serviço apuramento com lançamento automático | `POST /api/exercicies/{id}/apuramento` + `GET /api/exercicies/{id}/apuramento/status` | Fecho & Apuramento wizard |
| 4 | Fecho contabilístico completo (regularizações → apuramento → fecho) | Alto | Apenas `close` booleano | Workflow state machine | `POST /api/accounting/closing/prepare|regularize|apuramento|close` | `pages/closing` |
| 5 | Abertura automática / Lançamentos de Abertura | Médio | `OPENING=SYSTEM_LAUNCH_TYPE` bloqueado, sem geração automática | Job abertura herdando saldos do exercício anterior | `POST /api/exercicies/{id}/opening` | Exercício detail action |
| 6 | Fecho automático / Lançamentos de Fecho | Médio | `CLOSING=SYSTEM` sem geração | Job fecho | `POST /api/exercicies/{id}/closing` | Exercício detail action |
| 7 | Demonstrações Financeiras (Balanço, DRE Natureza/Funções, DFC, Notas) | Alto | Nenhum endpoint Accounting; Reporting é read-model mas não expõe DFs contabilísticas | Reporting debe expor DFs derivadas do razão | `GET /api/reporting/balance-sheet?exercicie&comparative` etc. | `pages/statements` + atalho Reporting |
| 8 | SAF-T Contabilidade | Alto | SAF-T só em Facturação/Invoicing | SAF-T (AO) PT accounting export | `POST /api/saft/accounting/generate` + `GET /api/saft/accounting/{id}` | `pages/saft` |
| 9 | Conferência contabilística (deteção automática de anomalias) | Médio | Validações apenas pontuais (balance, invalid accounts) | Endpoint conferência retornando lista de inconsistências tipadas | `GET /api/accounting/conference?exercicie` | `pages/conference` |
| 10 | Regularizações / Ajustamentos recorrentes | Médio | Não existe | Modelo ajustamento + job | `POST /api/accounting/adjustments` | GAP |
| 11 | Centros de custo / Contabilidade analítica | Médio | Não existe | Dimensão analítica se produto exigir | `GET /api/cost-centers` | Sidebar ext |
| 12 | Export contábil (CSV/Excel/PDF) server-side | Médio | Nenhum endpoint export | Export paginado server-side | `GET /api/releases/export?format=csv&filter` | Toolbar Export |
| 13 | Saldo por conta em tempo real | Médio | `Accounts` não expõe saldo; `BalanceCheck` só por release | Endpoint saldo agregado | `GET /api/accounts/{id}/balance?exercicie` | Account detail |
| 14 | Demonstração Resultados por Funções | Baixo | Não confirmado | Se regime exigir, especializar DRE | `GET /api/reporting/dre-functions` | DRE page |
| 15 | Classe 9 (PGC) | Baixo — discrepância | AI schema aceita `classe 1..9`, PGC oficial 1..8 | Esclarecer se 9 é extensão interna ou erro | — | Documentar; não assumir 9 como PGC oficial |

## Outras lacunas menores validadas

- `Blancetes` geração é async via `publisher.publishGenerateBlancete` com `jobId`; frontend deve poll `GET /api/jobs/{jobId}` — endpoint jobs não auditado quanto a contrato exacto.
- `DiaryAccounts` CRUD existe mas UI Diaries ainda não gere vinculação; depende de confirmar permissão.
- CompanyDimension, ActivitySectors, Technicians etc. são auxiliares e não devem poluir sidebar principal (já mapeado para Administração/Empresa).

## Princípio aplicado

> BACKEND = source of truth, IA = sugestão, FRONTEND = interface.
> Nenhuma demonstração/Balanço/Reasoning foi inventado; cada item acima exige evolução backend antes de ativar no frontend.
