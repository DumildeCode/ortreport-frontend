# ACCOUNTING_GAPS.md

> TASK 139 — Categorias: CRITICAL / HIGH / MEDIUM / LOW / FUTURE
> Cada gap bloqueia UI real — mock apenas para desenvolvimento.

## CRITICAL
| Gap | Impacto | Backend actual | Necessário |
|---|---|---|---|
| Livro Diário cronológico global | Auditoria | `Releases` exige `idExercicie` | `GET /api/accounting/journal?dateFrom&dateTo&diary&page` |
| Livro Razão / Movimentos por Conta + saldo progressivo | Conta detalhe | Só `ReleaseLines` por release | `GET /api/accounts/{id}/movements?exercicie&page` |
| Apuramento Resultados 6/7→8 | Fecho | `close` só muda status | `POST /api/exercicies/{id}/apuramento` com job |

## HIGH
| Gap | Detalhe |
|---|---|
| Balanço / DRE Natureza / DRE Funções / DFC / Notas | Não há endpoint Accounting; Reporting é read-model mas não expõe DFs — `GET /api/reporting/balance-sheet?exercicie&comparative` |
| SAF-T Contabilidade (gerar/validar/download) | `POST /api/saft/accounting/generate` inexistente |
| Conferência contabilística automática | `GET /api/accounting/conference?exercicie` para inconsistências |

## MEDIUM
| Gap | Detalhe |
|---|---|
| Abertura automática (OPENING) | `POST /api/exercicies/{id}/opening` — `OPENING` é SYSTEM_ONLY |
| Fecho automático (CLOSING) | `POST /api/exercicies/{id}/closing` |
| Regularizações/Ajustamentos recorrentes | Modelo ajustamento + job |
| Export server-side CSV/Excel/PDF | `GET /api/releases/export?format` |
| Saldo por conta tempo real | `GET /api/accounts/{id}/balance?exercicie` |

## LOW
| DRE por Funções | Se regime exigir |

## FUTURE
| Centros de custo / Analítica | Se produto exigir `GET /api/cost-centers` |

## Nota Classe 9 — PGC 1..8 vs IA 1..9
> PGC oficial 1..8; IA aceita 1..9. Classe 9 é extensão analítica sem correspondência backend. IA que sugerir 9 deve gerar `aviso/erro` e `conta_nao_encontrada`; frontend exibe badge `GAP` e exige confirmação.
