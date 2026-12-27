# ACCOUNTING_API_MAPPING.md

> Fonte: `ortreport-backend` (Spring Boot 3.4.5 + jOOQ) + `ortreport-ai-engine` (Fastify + Drizzle)
> Verificação: `http://localhost:8081/swagger-ui.html` — **offline** durante desenvolvimento → `MOCK` ativo via `AccountingDataProvider`.

| UI | Method | Endpoint | Status | Mock | Backend | Gap |
|---|---|---|---|---|---|---|
| Visão Geral KPIs | GET | `/api/releases?exercicie&status&page` + `/api/blancetes` | ✅ mock | `mockListReleases` + `mockListBlancetes` | ✅ existe | — |
| Plano de Contas lista | GET | `/api/chart-of-accounts` | ✅ mock | `mockListCharts` | ✅ existe | — |
| Plano selecionar | POST | `/api/chart-of-accounts/{id}/select` | ✅ mock | `mockSelectChart` | ✅ existe | — |
| Contas lista/tree | GET | `/api/accounts` | ✅ mock | `mockListAccounts` (20 contas PGC) | ✅ existe | — |
| Contas search | GET | `/api/accounts/search?q` | ✅ mock | `mockSearchAccounts` debounce 320ms | ✅ existe | — |
| Conta detalhe | GET | `/api/accounts/{id}` | ✅ mock | `mockGetAccountById` | ✅ existe | — |
| Exercícios lista | GET | `/api/exercicies` | ✅ mock | `mockListExercises` (2024 CLOSED, 2025/2026 OPEN) | ✅ existe | — |
| Exercício fechar | POST | `/api/exercicies/{id}/close` | ✅ mock | `mockCloseExercise` regra `draftCount>0 → BUSINESS` | ✅ existe | `APURAMENTO` não existe |
| Diários lista | GET | `/api/diaries` | ✅ mock | `mockListDiaries` (8) | ✅ existe | `DiaryAccounts` UI GAP |
| Documento tipos | GET | `/api/documents-type` | ✅ mock | `mockListDocumentTypes` (10) | ✅ existe | — |
| Lançamento tipos | GET | `/api/launch-type` | ✅ mock | `mockListLaunchTypes` (id 2/3 SYSTEM) | ✅ existe | — |
| Lançamentos lista | GET | `/api/releases?idExercicie&status&page&pageSize` | ✅ mock | `mockListReleases` paginado | ✅ existe | — |
| Lançamento criar | POST | `/api/releases` | ✅ mock | `mockCreateRelease` DRAFT | ✅ existe | — |
| Lançamento linhas | POST/GET | `/api/releases/{id}/lines` | ✅ mock | `mockCreateLine/ListLines` | ✅ existe | — |
| Lanç. confirmar | POST | `/api/releases/{id}/confirm` → 202 | ✅ mock | `mockConfirmRelease` → `jobId` QUEUED | ✅ existe (RabbitMQ) | — |
| Job polling | GET | `/api/jobs/{jobId}` | ✅ mock | `mockGetJob` → PROCESSING→COMPLETED | ✅ existe | — |
| Lanç. anular | POST | `/api/releases/{id}/annul` | ✅ mock | `mockAnnulRelease` → RECTIFICATION | ✅ existe | — |
| Balancete tipos | GET | `/api/blancetes-type` | ✅ mock | `mockListBlancetesTypes` | ✅ existe | — |
| Balancetes lista | GET | `/api/blancetes` | ✅ mock | `mockListBlancetes` (5) | ✅ existe | — |
| Balancete gerar | POST | `/api/blancetes/generate` → 202 | ✅ mock | `mockGenerateBlancete` QUEUED | ✅ existe | — |
| Balancete definitivo | POST | `/api/blancetes/{id}/make-definitive` | ✅ mock | `mockMakeDefinitive` irreversível | ✅ existe | — |
| Equilíbrio | GET | `/api/blancetes/{id}/equilibrium` | ✅ mock | `mockCheckEquilibrium` | ✅ existe | — |
| IA classify | POST | `/api/ia/classification/classify` | ✅ mock | `mockClassify` (4 sucessos + 4 erros) | ✅ existe (ai-engine) | Classe 9 GAP |
| IA search | GET | `/api/ia/accounts/search?q&limit` | ✅ mock | `mockSearchAccounts` pgvector | ✅ existe | — |
| **GAPs** |||||
| Livro Diário | GET | `/api/accounting/journal` | ❌ GAP | — | ❌ não existe | CRITICAL |
| Livro Razão | GET | `/api/accounts/{id}/movements` | ❌ GAP | — | ❌ | CRITICAL |
| Balanço/DRE/DFC | GET | `/api/reporting/...` | ❌ GAP | — | ❌ (Reporting) | HIGH |
| SAF-T contab. | POST | `/api/saft/accounting/generate` | ❌ GAP | — | ❌ | HIGH |

**Modo:** `ACCOUNTING_DATA_MODE='MOCK'` (via `providers/accounting-data-mode.ts`). Trocar para `'API'` quando `http://localhost:8081/swagger-ui.html` responder — nenhuma tela precisa mudar (mesma `AccountingDataProvider`).
