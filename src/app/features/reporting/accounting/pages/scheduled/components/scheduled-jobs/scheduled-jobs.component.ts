import { Component, EventEmitter, Input, Output } from '@angular/core';

import { ReportJobStatusComponent, type ReportJob } from '../../../../components/report-job-status/report-job-status.component';

/**
 * Lista dumb de jobs agendados — compõe ReportJobStatus por linha.
 * Não faz polling nem HTTP.
 */
@Component({
  selector: 'app-scheduled-jobs',
  standalone: true,
  imports: [ReportJobStatusComponent],
  template: `
    <div class="card">
      <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
        <h3 style="margin:0; font-size:13px; font-weight:800"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i> Agendamentos recentes</h3>
        <span class="mini" style="opacity:.6">{{ jobs.length }} registo(s)</span>
      </div>

      @if (jobs.length === 0) {
        <div style="text-align:center; padding:28px 16px; border:1px dashed var(--border, #e5e7eb); border-radius:10px; margin-top:12px">
          <i class="fa-regular fa-calendar-xmark" style="font-size:22px; opacity:.35" aria-hidden="true"></i>
          <p class="mini" style="margin:8px 0 0; opacity:.7">Sem agendamentos para o período seleccionado.</p>
          <p class="mini" style="margin:4px 0 0; opacity:.5">Ao agendar um relatório mensal, o job entra em fila (QUEUED → PROCESSING → COMPLETED).</p>
        </div>
      } @else {
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:12px">
          @for (job of jobs; track job.id) {
            <app-report-job-status
              [status]="job.status"
              [reportTypeLabel]="job.reportType"
              [format]="job.format"
              [periodLabel]="job.periodLabel"
              [fileName]="job.fileName ?? null"
              [fileUrl]="job.fileUrl ?? null"
              [updatedAt]="job.updatedAt"
              [errorMessage]="job.errorMessage ?? null"
              [progress]="job.progress ?? null"
            />
            <div style="display:flex; gap:6px; margin:-2px 0 4px 2px">
              @if (job.status === 'COMPLETED') {
                <span class="mini" style="opacity:.55">Ficheiro disponível por 7 dias · envio por e-mail quando configurado</span>
              }
              @if (job.status === 'FAILED') {
                <button class="btn sm" type="button" (click)="retry.emit(job.id)">
                  <i class="fa-solid fa-rotate" aria-hidden="true"></i>
                  <span style="margin-left:6px">Reagendar</span>
                </button>
              }
              <button class="btn sm" type="button" (click)="cancel.emit(job.id)" [disabled]="job.status === 'COMPLETED' || job.status === 'FAILED'">
                Cancelar
              </button>
            </div>
          }
        </div>
      }

      <p class="mini" style="margin-top:10px; opacity:.55">
        Estados: <b>EM FILA</b> → <b>A PROCESSAR</b> → <b>CONCLUÍDO</b> / <b>FALHOU</b>. Persistência futura via <code>/api/reports/jobs</code> e <code>/api/reports/schedules</code>.
      </p>
    </div>
  `,
})
export class ScheduledJobsComponent {
  @Input() jobs: readonly ReportJob[] = [];
  @Output() retry = new EventEmitter<string>();
  @Output() cancel = new EventEmitter<string>();
}
