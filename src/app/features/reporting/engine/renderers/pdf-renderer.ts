import { Injectable, inject } from '@angular/core';
import type { ReportDocument } from '../models/report-document.model';
import { ReportPaginationEngine } from '../pagination/report-pagination-engine';
import jsPDF from 'jspdf';

@Injectable({ providedIn: 'root' })
export class PdfReportRenderer {
  private readonly pagination = inject(ReportPaginationEngine);

  async render(doc: ReportDocument): Promise<Blob> {
    // Usa ReportPaginationEngine para paginação editorial profissional
    const pages = this.pagination.paginate(doc);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const margin = 15;

    for (let pageIdx = 0; pageIdx < pages.length; pageIdx++) {
      const page = pages[pageIdx];
      if (pageIdx > 0) pdf.addPage();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let y = margin;

      if (page.isCover) {
        // CAPA — página exclusiva isolada
        pdf.setFillColor(27, 117, 187);
        pdf.rect(0, 0, pageWidth, 70, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.setFont('helvetica', 'bold');
        pdf.text('RELATÓRIO', pageWidth / 2, 30, { align: 'center' });
        pdf.setFontSize(16);
        pdf.text(doc.metadata.reportName.toUpperCase(), pageWidth / 2, 42, { align: 'center' });
        pdf.setFontSize(11);
        pdf.text(`${doc.metadata.company}`, pageWidth / 2, 52, { align: 'center' });
        pdf.setFontSize(9);
        pdf.text(`${doc.metadata.periodLabel} — ${doc.metadata.exercise}`, pageWidth / 2, 60, { align: 'center' });
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(8);
        pdf.text(`Gerado em ${new Date(doc.metadata.generatedAt).toLocaleString('pt-PT')}`, pageWidth / 2, 85, { align: 'center' });
        pdf.setFontSize(7);
        pdf.setTextColor(100, 100, 100);
        pdf.text(doc.brand.footerText ?? 'ORTReport', pageWidth / 2, pageHeight - 15, { align: 'center' });
        continue;
      }

      if (page.isToc) {
        // ÍNDICE — página exclusiva isolada
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(27, 117, 187);
        pdf.text('Índice', margin, y);
        y += 10;
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(0, 0, 0);
        const visibleSections = doc.sections.filter(s => s.visible);
        visibleSections.forEach((s) => {
          const pageNum = pages.findIndex(p => p.sections.some(sec => sec.id === s.id)) + 1;
          pdf.text(`${s.order}. ${s.title}`, margin, y);
          pdf.text(`${pageNum}`, pageWidth - margin, y, { align: 'right' });
          // linha pontilhada
          const titleWidth = pdf.getTextWidth(`${s.order}. ${s.title}`);
          const dotsWidth = pageWidth - margin * 2 - titleWidth - pdf.getTextWidth(`${pageNum}`) - 4;
          if (dotsWidth > 0) {
            pdf.setFontSize(6);
            pdf.setTextColor(180, 180, 180);
            pdf.text('.'.repeat(Math.floor(dotsWidth / 1.5)), margin + titleWidth + 2, y);
            pdf.setFontSize(8);
            pdf.setTextColor(0, 0, 0);
          }
          y += 6;
        });
        continue;
      }

      if (page.isBackCover) {
        // CONTRACAPA — última página exclusiva isolada
        pdf.setFillColor(15, 41, 66);
        pdf.rect(0, 0, pageWidth, pageHeight, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text('ORTReport', pageWidth / 2, pageHeight / 2 - 10, { align: 'center' });
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.text(doc.metadata.company, pageWidth / 2, pageHeight / 2, { align: 'center' });
        pdf.text(`${doc.metadata.periodLabel} — ${doc.metadata.exercise}`, pageWidth / 2, pageHeight / 2 + 8, { align: 'center' });
        pdf.setFontSize(7);
        pdf.setTextColor(180, 180, 180);
        pdf.text('www.ortreport.ao  •  Gerado por ORTReport', pageWidth / 2, pageHeight - 20, { align: 'center' });
        continue;
      }

      // Secções normais — cada item selecionado inicia em nova página (START_NEW_PAGE)
      for (const section of page.sections) {
        // Header da secção
        pdf.setFontSize(13);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(27, 117, 187);
        pdf.text(`${String(section.order).padStart(2, '0')}`, margin, y);
        y += 6;
        pdf.setFontSize(14);
        pdf.text(section.title.toUpperCase(), margin, y);
        y += 7;
        if (section.subtitle) {
          pdf.setFontSize(8);
          pdf.setFont('helvetica', 'italic');
          pdf.setTextColor(100, 100, 100);
          pdf.text(section.subtitle, margin, y);
          y += 8;
        } else {
          y += 2;
        }
        pdf.setDrawColor(27, 117, 187);
        pdf.setLineWidth(0.5);
        pdf.line(margin, y, pageWidth - margin, y);
        y += 8;

        pdf.setTextColor(0, 0, 0);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);

        if (typeof section.content === 'string') {
          const lines = pdf.splitTextToSize(section.content as string, pageWidth - margin * 2);
          for (const line of lines) {
            pdf.text(line, margin, y);
            y += 4;
          }
        } else if (section.content && typeof section.content === 'object' && 'columns' in (section.content as Record<string, unknown>)) {
          const table = section.content as unknown as { columns: { label: string; key: string }[]; rows: Record<string, unknown>[] };
          // Header com repetição e keep-with-next
          pdf.setFont('helvetica', 'bold');
          pdf.setFillColor(240, 244, 249);
          pdf.rect(margin, y - 4, pageWidth - margin * 2, 7, 'F');
          let x = margin + 2;
          const colWidth = (pageWidth - margin * 2) / table.columns.length;
          for (const col of table.columns) {
            pdf.text(col.label, x, y);
            x += colWidth;
          }
          y += 7;
          pdf.setFont('helvetica', 'normal');
          let rowsOnPage = 0;
          for (const row of table.rows) {
            if (y > pageHeight - 18) break; // Deixa resto para próxima página da mesma secção (continuação)
            x = margin + 2;
            for (const col of table.columns) {
              const val = String((row as Record<string, unknown>)[col.key] ?? '');
              pdf.text(val.length > 22 ? val.slice(0, 22) : val, x, y);
              x += colWidth;
            }
            y += 5;
            rowsOnPage++;
            if (rowsOnPage >= 22) break; // limita por página para paginação controlada
          }
          if (table.rows.length > rowsOnPage) {
            pdf.setFont('helvetica', 'italic');
            pdf.setFontSize(7);
            pdf.setTextColor(100, 100, 100);
            pdf.text(`... continuação na página ${page.pageNumber + 1} — ${table.rows.length - rowsOnPage} linhas restantes`, margin, y + 2);
          }
        }
      }
    }

    // Numeração: capa sem número, conteúdo 1..N, contracapa sem número visível
    const totalPages = pdf.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      const p = pages[i - 1];
      if (p.isCover || p.isBackCover) continue;
      pdf.setPage(i);
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      const pageLabel = p.isToc ? `i` : `${i - 1}`;
      pdf.text(`${doc.brand.footerText} — Página ${pageLabel} de ${totalPages - 2}`, pdf.internal.pageSize.getWidth() / 2, pdf.internal.pageSize.getHeight() - 8, { align: 'center' });
    }

    return pdf.output('blob');
  }
}
