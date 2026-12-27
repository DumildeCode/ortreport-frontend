import { Component, Input } from '@angular/core';

export type ReportJobStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface ReportJob {
  readonly id: string;
  readonly reportType: string;
  readonly format: string;
  readonly periodLabel: string;
  readonly status: ReportJobStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly fileName?: string | null;
  readonly fileUrl?: string | null;
  readonly errorMessage?: string | null;
  readonly progress?: number | null;
}

/**
 * Badge + linha de estado para jobs de exportação/agendamento.
 * Dumb component — apenas apresenta estado QUEUED/PROCESSING/COMPLETED/FAILED.
 * Textos em pt-PT. Cores alinhadas com design system (badges).
 */
@Component({
  selector: 'app-report-job-status',
  standalone: true,
  template: `
    <div class="report-job-status" style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; padding:10px 12px; border:1px solid var(--border, #e5e7eb); border-radius:10px; background:var(--surface, #fff)">
      <span class="badge" [class]="badgeClass" style="display:inline-flex; align-items:center; gap:6px; font-size:11px; font-weight:800; padding:4px 8px; border-radius:999px">
        <i [class]="iconClass" aria-hidden="true"></i>
        {{ label }}
      </span>

      <span class="mini" style="font-weight:600">{{ reportTypeLabel }} · {{ format }}</span>

      @if (periodLabel) {
        <span class="badge gray" style="font-size:10px">{{ periodLabel }}</span>
      }

      @if (fileName) {
        <span class="mini" style="opacity:.7; font-family:monospace; font-size:11px" [attr.title]="fileName">{{ fileName }}</span>
      }

      <span style="flex:1"></span>

      @if (status === 'PROCESSING' && progress !== null && progress !== undefined) {
        <span class="mini" style="opacity:.7">{{ progress }}%</span>
        <div style="width:80px; height:6px; background:var(--border, #e5e7eb); border-radius:999px; overflow:hidden">
          <div style="height:100%; background:var(--blue, #2563eb); border-radius:999px" [style.width.%]="clampedProgress"></div>
        </div>
      }

      @if (updatedAt) {
        <span class="mini" style="opacity:.55; white-space:nowrap">{{ updatedAtLabel }} · {{ updatedAtFormatted }}</span>
      }

      @if (status === 'COMPLETED' && fileUrl) {
        <a class="btn sm primary" [href]="fileUrl" target="_blank" rel="noopener" [attr.download]="fileName || ''">
          <i class="fa-solid fa-download" aria-hidden="true"></i>
          <span style="margin-left:6px">Descarregar</span>
        </a>
      }

      @if (status === 'FAILED' && errorMessage) {
        <span class="mini" style="color:var(--red, #dc2626); font-weight:600; max-width:320px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap" [attr.title]="errorMessage">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          {{ errorMessage }}
        </span>
      }

      @if (status === 'QUEUED') {
        <span class="mini" style="opacity:.6">Na fila — início em breve</span>
      }
      @if (status === 'PROCESSING') {
        <span class="mini" style="opacity:.6">A processar…</span>
      }
    </div>
  `,
})
export class ReportJobStatusComponent {
  @Input({ required: true }) status!: ReportJobStatus;
  @Input() reportTypeLabel = 'Relatório';
  @Input() format: string = 'PDF';
  @Input() periodLabel: string | null = null;
  @Input() fileName: string | null = null;
  @Input() fileUrl: string | null = null;
  @Input() updatedAt: string | null = null;
  @Input() errorMessage: string | null = null;
  @Input() progress: number | null = null;

  get label(): string {
    switch (this.status) {
      case 'QUEUED':
        return 'EM FILA';
      case 'PROCESSING':
        return 'A PROCESSAR';
      case 'COMPLETED':
        return 'CONCLUÍDO';
      case 'FAILED':
        return 'FALHOU';
      default:
        return this.status;
    }
  }

  get badgeClass(): string {
    switch (this.status) {
      case 'QUEUED':
        return 'gray';
      case 'PROCESSING':
        return 'blue';
      case 'COMPLETED':
        return 'green';
      case 'FAILED':
        return 'red';
      default:
        return 'gray';
    }
  }

  get iconClass(): string {
    switch (this.status) {
      case 'QUEUED':
        return 'fa-solid fa-clock';
      case 'PROCESSING':
        return 'fa-solid fa-spinner fa-spin';
      case 'COMPLETED':
        return 'fa-solid fa-circle-check';
      case 'FAILED':
        return 'fa-solid fa-circle-xmark';
      default:
        return 'fa-solid fa-circle-question';
    }
  }

  get clampedProgress(): number {
    const p: number | null = this.progress;
    if (p === null || p === undefined) return 0;
    if (p < 0) return 0;
    if (p > 100) return 100;
    return p;
  }

  get updatedAtLabel(): string {
    if (this.status === 'COMPLETED') return 'Concluído';
    if (this.status === 'FAILED') return 'Falha';
    if (this.status === 'PROCESSING') return 'Actualizado';
    return 'Criado';
  }

  get updatedAtFormatted(): string {
    const v: string | null = this.updatedAt;
    if (!v) return '—';
    // Espera ISO; devolve YYYY-MM-DD HH:mm
    if (v.length >= 16) return v.slice(0, 16).replace('T', ' ');
    return v;
  }
}
