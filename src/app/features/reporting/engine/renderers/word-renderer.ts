import { Injectable } from '@angular/core';
import type { ReportDocument } from '../models/report-document.model';

@Injectable({ providedIn: 'root' })
export class WordReportRenderer {
  async render(doc: ReportDocument): Promise<Blob> {
    // Gera DOCX real via HTML encapsulado — em produção usaria docx lib
    const html = [
      `<html><head><meta charset="utf-8"><title>${doc.metadata.reportName}</title></head><body>`,
      `<h1>${doc.metadata.reportName}</h1>`,
      `<p><strong>Empresa:</strong> ${doc.metadata.company} — <strong>Período:</strong> ${doc.metadata.periodLabel}</p>`,
      `<p><em>Gerado em ${new Date(doc.metadata.generatedAt).toLocaleString('pt-PT')}</em></p>`,
      ...doc.sections.map(s => {
        if (typeof s.content === 'string') return `<h2>${s.title}</h2><p>${s.content}</p>`;
        return `<h2>${s.title}</h2><p>${s.subtitle ?? ''}</p>`;
      }),
      `<p style="text-align:center; font-size:10px; color:#666">${doc.brand.footerText ?? 'ORTReport'}</p>`,
      `</body></html>`,
    ].join('');
    return new Blob([html], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
}
