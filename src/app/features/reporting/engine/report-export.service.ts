import { Injectable, inject } from '@angular/core';
import type { ReportDocument, ReportExportFormat } from './models/report-document.model';
import { ReportRendererFactory } from './renderers/renderer-factory';

@Injectable({ providedIn: 'root' })
export class ReportExportService {
  private readonly factory = inject(ReportRendererFactory);

  async export(doc: ReportDocument, format: ReportExportFormat): Promise<{ readonly blob: Blob; readonly fileName: string }> {
    const renderer = this.factory.get(format);
    const blob = await renderer.render(doc);
    const safeName = this.safeFileName(doc);
    const ext = format.toLowerCase();
    return { blob, fileName: `${safeName}.${ext}` };
  }

  download(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private safeFileName(doc: ReportDocument): string {
    const base = `ORTReport_${doc.metadata.reportName.replace(/\s+/g, '_')}_${doc.metadata.periodLabel.replace(/\s+/g, '_')}_${doc.metadata.exercise}`;
    return base.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 80);
  }
}
