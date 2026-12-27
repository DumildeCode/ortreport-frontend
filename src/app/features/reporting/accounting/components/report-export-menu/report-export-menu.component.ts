import { Component, EventEmitter, Input, Output } from '@angular/core';

import type { ReportExportOptions } from '../../models/reporting-accounting.model';

export type ExportFormat = ReportExportOptions['format'];

interface ExportOption {
  readonly format: ExportFormat;
  readonly label: string;
  readonly shortLabel: string;
  readonly icon: string;
  readonly description: string;
}

const EXPORT_OPTIONS: readonly ExportOption[] = [
  { format: 'PDF', label: 'Exportar PDF', shortLabel: 'PDF', icon: 'fa-solid fa-file-pdf', description: 'Documento paginado para impressão' },
  { format: 'EXCEL', label: 'Exportar Excel', shortLabel: 'Excel', icon: 'fa-solid fa-file-excel', description: 'Folha editável (.xlsx)' },
  { format: 'CSV', label: 'Exportar CSV', shortLabel: 'CSV', icon: 'fa-solid fa-file-csv', description: 'Dados separados por vírgulas' },
  { format: 'JSON', label: 'Exportar JSON', shortLabel: 'JSON', icon: 'fa-solid fa-file-code', description: 'Formato estruturado para integração' },
] as const;

/**
 * Menu de exportação reutilizável — dumb component.
 * Apresenta 4 formatos (PDF/Excel/CSV/JSON) e emite o formato seleccionado.
 * Não executa lógica de download nem chamada HTTP — responsabilidade do container.
 */
@Component({
  selector: 'app-report-export-menu',
  standalone: true,
  template: `
    <div class="report-export-menu" style="display:flex; gap:6px; flex-wrap:wrap; align-items:center">
      @for (opt of options; track opt.format) {
        <button
          class="btn sm"
          [class.primary]="isPrimary(opt.format)"
          type="button"
          [disabled]="disabled || isLoading(opt.format) || !isAvailable(opt.format)"
          [attr.aria-label]="opt.label"
          [attr.title]="tooltipFor(opt)"
          (click)="onSelect(opt.format)"
        >
          @if (isLoading(opt.format)) {
            <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
          } @else {
            <i [class]="opt.icon" aria-hidden="true"></i>
          }
          <span style="margin-left:6px">{{ opt.shortLabel }}</span>
          @if (!isAvailable(opt.format)) {
            <span class="badge amber" style="margin-left:6px; font-size:9px; padding:2px 5px">Em breve</span>
          }
        </button>
      }
      @if (compact) {
        <span class="mini" style="opacity:.65; margin-left:4px">Formatos: {{ availableFormatsText }}</span>
      }
    </div>
    @if (helpText) {
      <p class="mini" style="margin:6px 0 0; opacity:.65">{{ helpText }}</p>
    }
  `,
})
export class ReportExportMenuComponent {
  @Input() availableFormats: readonly ExportFormat[] = ['PDF', 'EXCEL', 'CSV', 'JSON'];
  @Input() disabled = false;
  @Input() loadingFormat: ExportFormat | null = null;
  /** Quando true, PDF/EXCEL têm destaque primary; caso contrário todos secondary */
  @Input() compact = false;
  @Input() helpText: string | null = null;

  @Output() export = new EventEmitter<ExportFormat>();

  readonly options: readonly ExportOption[] = EXPORT_OPTIONS;

  isAvailable(format: ExportFormat): boolean {
    return this.availableFormats.includes(format);
  }

  isLoading(format: ExportFormat): boolean {
    return this.loadingFormat === format;
  }

  isPrimary(format: ExportFormat): boolean {
    if (this.compact) return false;
    return format === 'PDF' || format === 'EXCEL';
  }

  tooltipFor(opt: ExportOption): string {
    if (!this.isAvailable(opt.format)) return `${opt.label} — ainda não disponível · ${opt.description}`;
    if (this.isLoading(opt.format)) return `${opt.label} — a gerar ficheiro...`;
    return `${opt.label} · ${opt.description}`;
  }

  get availableFormatsText(): string {
    return this.availableFormats.join(' · ');
  }

  onSelect(format: ExportFormat): void {
    if (this.disabled) return;
    if (this.loadingFormat !== null) return;
    if (!this.isAvailable(format)) return;
    this.export.emit(format);
  }
}
