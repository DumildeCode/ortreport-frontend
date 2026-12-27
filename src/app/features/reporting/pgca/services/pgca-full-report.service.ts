import { Injectable, inject } from '@angular/core';
import { MockPgcaBalance2025 } from '../models/pgca-mocks';
import { MockPgcaDre2025 } from '../models/pgca-income-mocks';
import { PGCA_NOTES_ALL } from '../notes/pgca-note-registry';
import type { ReportDocument } from '../../engine/models/report-document.model';
import { ReportGenerationEngine } from '../../engine/builder/report-generation-engine';

@Injectable({ providedIn: 'root' })
export class PgcaFullReportService {
  private readonly engine = inject(ReportGenerationEngine);

  async generateAnnual2025(): Promise<ReportDocument> {
    const definition = {
      id: 'pgca-annual-2025',
      name: 'Relatório Anual — PGCA 2025',
      type: 'ANNUAL' as const,
      orientation: 'PORTRAIT' as const,
      pageSize: 'A4' as const,
      brand: { companyName: 'Kamba Comércio, Lda.', primaryColor: '#1b75bb', secondaryColor: '#0f5c99', fontFamily: 'Inter', footerText: 'ORTReport — PGCA Decreto 82/01', coverStyle: 'FINANCIAL' as const },
      cover: true, toc: true, header: true, footer: true, pageNumbers: true, backCover: true,
      supportedFormats: ['PDF', 'DOCX', 'XLSX'] as const,
      detailLevel: 'NORMAL' as const,
      sections: [
        { id: 'balanco', title: 'Balanço', subtitle: 'Posição financeira em 31/12/2025', order: 1, visible: true, type: 'TABLE' as const, pageBreakBefore: true, content: MockPgcaBalance2025 },
        { id: 'dre', title: 'Demonstração de Resultados por Natureza', subtitle: 'Vendas → Resultado líquido', order: 2, visible: true, type: 'TABLE' as const, pageBreakBefore: true, content: MockPgcaDre2025 },
        ...PGCA_NOTES_ALL.map((note, idx) => ({
          id: `nota-${note.number}`,
          title: `Nota ${note.number} — ${note.title}`,
          subtitle: note.category,
          order: 3 + idx,
          visible: note.applicable,
          type: 'NOTE' as const,
          pageBreakBefore: true,
          content: note.content,
        })),
      ],
    };
    const metadata = {
      company: 'Kamba Comércio, Lda.',
      reportName: definition.name,
      reportType: definition.type,
      exercise: 2025,
      periodLabel: 'Exercício 2025',
      startDate: '2025-01-01',
      endDate: '2025-12-31',
      currency: 'Kz',
      generatedAt: new Date().toISOString(),
      generatedBy: 'ORTReport',
    };
    return this.engine.build(definition, metadata as unknown as ReportDocument['metadata'], definition.brand, {});
  }
}
