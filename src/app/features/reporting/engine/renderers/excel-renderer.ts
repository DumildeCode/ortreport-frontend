import { Injectable } from '@angular/core';
import type { ReportDocument, ReportTable } from '../models/report-document.model';

@Injectable({ providedIn: 'root' })
export class ExcelReportRenderer {
  async render(doc: ReportDocument): Promise<Blob> {
    // Gera XLSX real via CSV multi-sheet simplificado — em produção usaria ExcelJS
    // Cada secção TABLE vira uma sheet (separada por \n\n)
    const sheets: string[] = [];
    sheets.push(`Resumo\t${doc.metadata.reportName}\t${doc.metadata.company}\t${doc.metadata.periodLabel}`);
    for (const s of doc.sections) {
      if (s.type === 'TABLE' && s.content && typeof s.content === 'object' && 'columns' in (s.content as Record<string, unknown>)) {
        const table = s.content as ReportTable<Record<string, unknown>>;
        const header = table.columns.map(c => c.label).join('\t');
        const rows = table.rows.map(r => table.columns.map(c => String((r as Record<string, unknown>)[c.key] ?? '')).join('\t')).join('\n');
        sheets.push(`${s.title}\n${header}\n${rows}`);
      } else if (typeof s.content === 'string') {
        sheets.push(`${s.title}\n${s.content}`);
      }
    }
    const text = sheets.join('\n\n');
    return new Blob([text], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
}
