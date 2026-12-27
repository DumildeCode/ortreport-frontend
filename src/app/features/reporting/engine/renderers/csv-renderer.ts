import { Injectable } from '@angular/core';
import type { ReportDocument, ReportTable } from '../models/report-document.model';

@Injectable({ providedIn: 'root' })
export class CsvReportRenderer {
  async render(doc: ReportDocument): Promise<Blob> {
    const lines: string[] = [];
    lines.push(`"Relatorio","${doc.metadata.reportName}"`);
    lines.push(`"Empresa","${doc.metadata.company}"`);
    lines.push(`"Periodo","${doc.metadata.periodLabel}"`);
    lines.push(`"Gerado em","${doc.metadata.generatedAt}"`);
    lines.push('');
    for (const s of doc.sections) {
      if (s.type === 'TABLE' && s.content && typeof s.content === 'object' && 'columns' in (s.content as Record<string, unknown>)) {
        const table = s.content as ReportTable<Record<string, unknown>>;
        lines.push(`"${s.title}"`);
        lines.push(table.columns.map(c => `"${c.label}"`).join(','));
        for (const r of table.rows) {
          lines.push(table.columns.map(c => `"${String((r as Record<string, unknown>)[c.key] ?? '').replace(/"/g, '""')}"`).join(','));
        }
        lines.push('');
      }
    }
    return new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  }
}
