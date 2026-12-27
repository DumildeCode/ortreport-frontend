import { Injectable, inject } from '@angular/core';
import type { ReportExportFormat } from '../models/report-document.model';
import { PdfReportRenderer } from './pdf-renderer';
import { WordReportRenderer } from './word-renderer';
import { ExcelReportRenderer } from './excel-renderer';
import { CsvReportRenderer } from './csv-renderer';
import { XmlReportRenderer } from './xml-renderer';
import type { ReportDocument } from '../models/report-document.model';

@Injectable({ providedIn: 'root' })
export class ReportRendererFactory {
  private readonly pdf = inject(PdfReportRenderer);
  private readonly word = inject(WordReportRenderer);
  private readonly excel = inject(ExcelReportRenderer);
  private readonly csv = inject(CsvReportRenderer);
  private readonly xml = inject(XmlReportRenderer);

  get(format: ReportExportFormat): { render(doc: ReportDocument): Promise<Blob> } {
    switch (format) {
      case 'PDF': return this.pdf;
      case 'DOCX': return this.word;
      case 'XLSX': return this.excel;
      case 'CSV': return this.csv;
      case 'XML': return this.xml;
      default: return this.pdf;
    }
  }

  capability(format: ReportExportFormat): { supportsCover: boolean; supportsPageNumbers: boolean; supportsCharts: boolean } {
    if (format === 'PDF') return { supportsCover: true, supportsPageNumbers: true, supportsCharts: true };
    if (format === 'DOCX') return { supportsCover: true, supportsPageNumbers: true, supportsCharts: false };
    if (format === 'XLSX') return { supportsCover: false, supportsPageNumbers: false, supportsCharts: false };
    return { supportsCover: false, supportsPageNumbers: false, supportsCharts: false };
  }
}
