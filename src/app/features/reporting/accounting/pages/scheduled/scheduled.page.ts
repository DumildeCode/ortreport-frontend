import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { ReportJobStatusComponent, type ReportJob } from '../../components/report-job-status/report-job-status.component';
import { ReportExportMenuComponent, type ExportFormat } from '../../components/report-export-menu/report-export-menu.component';
import { ScheduledPeriodCardComponent, type ScheduledPeriodOption, type ScheduledPeriodType } from './components/scheduled-gaps/scheduled-period-card.component';
import { ScheduledJobsComponent } from './components/scheduled-jobs/scheduled-jobs.component';
import type { ReportPeriod, ReportType } from '../../models/reporting-accounting.model';

type ScheduledFormState = {
  readonly reportType: ReportType;
  readonly format: ExportFormat;
  readonly email: string;
};

const PERIOD_OPTIONS: readonly ScheduledPeriodOption[] = [
  {
    type: 'MONTHLY',
    label: 'Mensal',
    description: 'Gera automaticamente no 1.º dia útil do mês seguinte. Disponível para todos os relatórios contabilísticos.',
    availability: 'AVAILABLE',
    cronHint: '0 7 1 * * · mensal · 07:00',
    gapReason: null,
  },
  {
    type: 'QUARTERLY',
    label: 'Trimestral',
    description: 'Agendamento por trimestre (Q1–Q4). Útil para fecho trimestral e comparativos.',
    availability: 'GAP',
    cronHint: '0 7 1 1,4,7,10 * · trimestral',
    gapReason: 'Disponível apenas para período mensal.',
  },
  {
    type: 'SEMIANNUAL',
    label: 'Semestral',
    description: 'Agendamento semestral (H1/H2). Para reporte intermédio e auditoria.',
    availability: 'GAP',
    cronHint: '0 7 1 1,7 * · semestral',
    gapReason: 'Disponível apenas para período mensal.',
  },
  {
    type: 'ANNUAL',
    label: 'Anual',
    description: 'Agendamento anual (exercício). Gera demonstrações completas do exercício.',
    availability: 'GAP',
    cronHint: '0 7 1 1 * · anual',
    gapReason: 'Disponível apenas para período mensal.',
  },
] as const;

const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  TRIAL_BALANCE: 'Balancete',
  BALANCE_SHEET: 'Balanço',
  INCOME_STATEMENT: 'DRE',
  CASH_FLOW: 'DFC',
  NOTES: 'Notas às Contas',
  JOURNAL: 'Livro Diário',
  LEDGER: 'Livro Razão',
  ACCOUNT_MOVEMENTS: 'Movimentos por Conta',
  COMPARATIVE: 'Comparativo',
  INDICATORS: 'Indicadores',
};

const MOCK_JOBS: readonly ReportJob[] = [
  {
    id: 'job-2026-03-001',
    reportType: 'Balancete',
    format: 'PDF',
    periodLabel: 'Março 2026',
    status: 'COMPLETED',
    createdAt: '2026-04-01T07:00:00Z',
    updatedAt: '2026-04-01T07:02:31Z',
    fileName: 'balancete-2026-03.pdf',
    fileUrl: null,
    progress: null,
    errorMessage: null,
  },
  {
    id: 'job-2026-03-002',
    reportType: 'Balanço',
    format: 'EXCEL',
    periodLabel: 'Março 2026',
    status: 'PROCESSING',
    createdAt: '2026-04-01T07:00:00Z',
    updatedAt: '2026-04-01T07:01:10Z',
    fileName: 'balanco-2026-03.xlsx',
    fileUrl: null,
    progress: 62,
    errorMessage: null,
  },
  {
    id: 'job-2026-02-009',
    reportType: 'DRE',
    format: 'PDF',
    periodLabel: 'Fevereiro 2026',
    status: 'QUEUED',
    createdAt: '2026-03-01T07:00:00Z',
    updatedAt: '2026-03-01T07:00:00Z',
    fileName: null,
    fileUrl: null,
    progress: null,
    errorMessage: null,
  },
  {
    id: 'job-2026-02-010',
    reportType: 'DFC',
    format: 'CSV',
    periodLabel: 'Fevereiro 2026',
    status: 'FAILED',
    createdAt: '2026-03-01T07:00:00Z',
    updatedAt: '2026-03-01T07:05:12Z',
    fileName: null,
    fileUrl: null,
    progress: null,
    errorMessage: 'Falha ao classificar fluxos de tesouraria — gap DFC incompleta',
  },
] as const;

/**
 * Página container — Agendamento de relatórios contabilísticos.
 * Smart component: gere estado local (signals) e compõe dumb components.
 * - Mensal DISPONÍVEL (mock local + placeholder backend)
 * - Trimestral/Semestral/Anual como GAP visível
 * - Lista de jobs com ReportJobStatus (QUEUED/PROCESSING/COMPLETED/FAILED)
 * - Exportação via ReportExportMenu reutilizável
 */
@Component({
  selector: 'app-scheduled-page',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink, ReportJobStatusComponent, ReportExportMenuComponent, ScheduledPeriodCardComponent, ScheduledJobsComponent],
  template: `
    <app-page-header
      title="Relatórios Agendados"
      moduleLabel="Reporting → Contabilidade"
      description="Agendamento automático de demonstrações contabilísticas."
    />

    <!-- Barra de contexto -->
    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }} · Exercício {{ period().exercise }}</span>
      
      <span style="flex:1"></span>
      <a class="btn sm" routerLink="/reporting/accounting">← Voltar ao dashboard</a>
      
    </div>

    <!-- Alerta de GAPs -->
    <div class="alert-item" style="border:1px solid var(--amber, #f59e0b); background:var(--amber-soft, #fef3c7); border-radius:10px; padding:12px; display:flex; gap:10px; align-items:flex-start; margin-top:12px">
      <div style="width:32px; height:32px; display:flex; align-items:center; justify-content:center; border-radius:50%; background:var(--amber, #f59e0b); color:white; flex-shrink:0">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
      </div>
      <div>
        <h4 style="margin:0 0 4px; font-size:13px; font-weight:800">Agendamento parcial — apenas mensal disponível</h4>
        <p class="mini" style="margin:0; opacity:.85">
Apenas o agendamento mensal está disponível de momento.
</p>
      </div>
    </div>

    <!-- Configuração rápida -->
    <div class="card" style="margin-top:12px">
      <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
        <h3 style="margin:0; font-size:13px; font-weight:800"><i class="fa-solid fa-sliders" aria-hidden="true"></i> Configuração do agendamento mensal</h3>
        <span class="mini" style="opacity:.6">Dumb: ReportExportMenu + selects · Smart: signals locais</span>
      </div>

      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-top:12px">
        <label style="display:flex; flex-direction:column; gap:6px">
          <span class="mini" style="font-weight:700">Relatório</span>
          <select
            [value]="form().reportType"
            (change)="onReportTypeChange($event)"
            style="padding:8px 10px; border:1px solid var(--border, #e5e7eb); border-radius:8px; background:white"
          >
            @for (rt of reportTypeOptions; track rt.value) {
              <option [value]="rt.value">{{ rt.label }}</option>
            }
          </select>
        </label>

        <label style="display:flex; flex-direction:column; gap:6px">
          <span class="mini" style="font-weight:700">E-mail de envio (opcional)</span>
          <input
            type="email"
            [value]="form().email"
            (input)="onEmailInput($event)"
            placeholder="contabilidade@empresa.ao"
            style="padding:8px 10px; border:1px solid var(--border, #e5e7eb); border-radius:8px"
          />
        </label>

        <div style="display:flex; flex-direction:column; gap:6px">
          <span class="mini" style="font-weight:700">Formato</span>
          <app-report-export-menu
            [availableFormats]="availableFormats"
            [loadingFormat]="exportLoadingFormat()"
            [helpText]="'Escolha o formato para o agendamento mensal.'"
            (export)="onExportSelect($event)"
          />
          <span class="mini" style="opacity:.6">Seleccionado: <b>{{ form().format }}</b></span>
        </div>
      </div>

      <div style="display:flex; gap:8px; margin-top:14px; flex-wrap:wrap; align-items:center">
        <button class="btn sm primary" type="button" (click)="scheduleMonthly()">
          <i class="fa-solid fa-calendar-plus" aria-hidden="true"></i>
          <span style="margin-left:6px">Agendar mensal — {{ reportTypeLabel(form().reportType) }}</span>
        </button>
        
        <span class="mini" style="opacity:.55">O agendamento será processado e o ficheiro ficará disponível para transferência.</span>
      </div>

      @if (lastScheduledMessage(); as msg) {
        <div class="card" style="margin-top:10px; background:var(--green-soft, #e6f4ea); border:1px solid var(--green, #16a34a); padding:10px 12px; border-radius:8px">
          <span class="mini" style="font-weight:600; color:var(--green-ink, #0a7a42)"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> {{ msg }}</span>
        </div>
      }
    </div>

    <!-- Periodicidades -->
    <h3 style="margin:16px 0 8px; font-size:12px; font-weight:800; letter-spacing:.04em">PERIODICIDADES</h3>
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:12px">
      @for (opt of periodOptions; track opt.type) {
        <app-scheduled-period-card [option]="opt" (schedule)="onPeriodSchedule($event)" />
      }
    </div>

    <!-- Jobs -->
    <div style="margin-top:16px">
      <app-scheduled-jobs [jobs]="jobs()" (retry)="onRetry($event)" (cancel)="onCancel($event)" />
    </div>

    <!-- Detalhe por estado -->
    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3 style="margin:0; font-size:13px; font-weight:800"><i class="fa-solid fa-diagram-project" aria-hidden="true"></i> Ciclo de vida do job — estados suportados</h3></div>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:8px; margin-top:12px">
        <app-report-job-status status="QUEUED" reportTypeLabel="Exemplo" format="PDF" periodLabel="Março 2026" updatedAt="2026-04-01T07:00:00Z" />
        <app-report-job-status status="PROCESSING" reportTypeLabel="Exemplo" format="EXCEL" periodLabel="Março 2026" updatedAt="2026-04-01T07:01:10Z" [progress]="62" />
        <app-report-job-status status="COMPLETED" reportTypeLabel="Exemplo" format="PDF" periodLabel="Fevereiro 2026" fileName="balancete-2026-02.pdf" updatedAt="2026-03-01T07:02:00Z" />
        <app-report-job-status status="FAILED" reportTypeLabel="Exemplo" format="CSV" periodLabel="Fevereiro 2026" updatedAt="2026-03-01T07:05:00Z" errorMessage="Falha ao gerar ficheiro — verificar dados do período" />
      </div>
      <p class="mini" style="margin-top:10px; opacity:.6">
Os agendamentos passam pelos estados em fila, a processar, concluído ou falhado.
</p>
    </div>
  `,
})
export class ScheduledPage {
  readonly period = signal<ReportPeriod>({
    type: 'MONTHLY',
    label: 'Março 2026',
    startDate: '2026-03-01',
    endDate: '2026-03-31',
    exercise: 2026,
    currency: 'Kz',
  });

  readonly periodOptions: readonly ScheduledPeriodOption[] = PERIOD_OPTIONS;

  readonly reportTypeOptions: readonly { readonly value: ReportType; readonly label: string }[] = (
    Object.entries(REPORT_TYPE_LABELS) as readonly [ReportType, string][]
  ).map(([value, label]) => ({ value, label }));

  readonly availableFormats: readonly ExportFormat[] = ['PDF', 'EXCEL', 'CSV', 'JSON'];

  readonly form = signal<ScheduledFormState>({
    reportType: 'TRIAL_BALANCE',
    format: 'PDF',
    email: '',
  });

  readonly exportLoadingFormat = signal<ExportFormat | null>(null);
  readonly lastScheduledMessage = signal<string | null>(null);

  readonly jobs = signal<readonly ReportJob[]>(MOCK_JOBS);

  readonly monthlyAvailable = computed<boolean>(() => this.periodOptions.some((o) => o.type === 'MONTHLY' && o.availability === 'AVAILABLE'));

  reportTypeLabel(type: ReportType): string {
    return REPORT_TYPE_LABELS[type] ?? type;
  }

  onReportTypeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value: string = target.value;
    // Narrowing sem any: verifica se é ReportType válido
    const isValid: boolean = (Object.keys(REPORT_TYPE_LABELS) as readonly string[]).includes(value);
    if (!isValid) return;
    const next: ReportType = value as ReportType;
    this.form.update((s) => ({ ...s, reportType: next }));
  }

  onEmailInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.form.update((s) => ({ ...s, email: target.value }));
  }

  onExportSelect(format: ExportFormat): void {
    this.form.update((s) => ({ ...s, format }));
    // Simula feedback de selecção
    this.exportLoadingFormat.set(format);
    window.setTimeout(() => this.exportLoadingFormat.set(null), 600);
  }

  onPeriodSchedule(type: ScheduledPeriodType): void {
    if (type !== 'MONTHLY') {
      console.log(`GAP — agendamento ${type} indisponível. Apenas MONTHLY está disponível. Ver REPORTING_ACCOUNTING_GAPS.md`);
      return;
    }
    this.scheduleMonthly();
  }

  scheduleMonthly(): void {
    const f: ScheduledFormState = this.form();
    const p: ReportPeriod = this.period();
    const msg: string = `Agendamento mensal criado: ${this.reportTypeLabel(f.reportType)} · ${f.format} · ${p.label} · ${f.email ? 'envio para ' + f.email : 'sem e-mail'}`;
    this.lastScheduledMessage.set(msg);

    // Adiciona job mock em fila para demonstrar ReportJobStatus QUEUED → PROCESSING
    const newJob: ReportJob = {
      id: `job-${Date.now()}`,
      reportType: this.reportTypeLabel(f.reportType),
      format: f.format,
      periodLabel: p.label,
      status: 'QUEUED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      fileName: null,
      fileUrl: null,
      progress: null,
      errorMessage: null,
    };
    this.jobs.update((list) => [newJob, ...list]);
  }

  onRetry(jobId: string): void {
    this.jobs.update((jobs) => jobs.map((j) => (j.id === jobId ? { ...j, status: 'QUEUED' as const, errorMessage: null, progress: null, updatedAt: new Date().toISOString() } : j)));
    console.log(`Reagendamento solicitado (mock) para job ${jobId}. Backend: POST /api/reports/jobs/${jobId}/retry`);
  }

  onCancel(jobId: string): void {
    this.jobs.update((jobs) => jobs.filter((j) => j.id !== jobId));
    console.log(`Agendamento ${jobId} cancelado (mock). Backend: DELETE /api/reports/schedules/${jobId}`);
  }
}
