import { Injectable } from '@angular/core';
import type { ReportDocument, ReportSection } from '../models/report-document.model';

export type PageBreakReason = 'COVER_END' | 'TOC_END' | 'SECTION_START' | 'LANDSCAPE_START' | 'CONTENT_OVERFLOW' | 'TABLE_OVERFLOW' | 'APPENDIX_START' | 'BACK_COVER_START';

export interface PaginatedPage {
  readonly pageNumber: number;
  readonly sections: readonly ReportSection[];
  readonly isCover: boolean;
  readonly isToc: boolean;
  readonly isBackCover: boolean;
  readonly orientation: 'PORTRAIT' | 'LANDSCAPE';
  readonly breakReason: PageBreakReason;
}

@Injectable({ providedIn: 'root' })
export class ReportPaginationEngine {
  paginate(doc: ReportDocument): readonly PaginatedPage[] {
    this.validate(doc);
    const pages: PaginatedPage[] = [];
    let pageNum = 1;

    // PAGE 1 — CAPA isolada
    if (doc.definition.cover) {
      pages.push({ pageNumber: pageNum++, sections: [], isCover: true, isToc: false, isBackCover: false, orientation: 'PORTRAIT', breakReason: 'COVER_END' });
    }

    // PAGE 2 — ÍNDICE isolado
    if (doc.definition.toc) {
      pages.push({ pageNumber: pageNum++, sections: [], isCover: false, isToc: true, isBackCover: false, orientation: 'PORTRAIT', breakReason: 'TOC_END' });
    }

    // Cada secção selecionada = nova página (ou múltiplas se conteúdo longo)
    const visibleSections = doc.sections.filter(s => s.visible).sort((a, b) => a.order - b.order);
    for (const section of visibleSections) {
      // Força nova página para cada item principal
      const orientation = section.orientation === 'AUTO' ? (section.type === 'TABLE' && this.isWideTable(section) ? 'LANDSCAPE' : 'PORTRAIT') : (section.orientation ?? 'PORTRAIT');
      // Simula quebra por conteúdo longo: se tabela com muitas linhas, divide em múltiplas páginas
      const pageCount = this.estimatePageCount(section);
      for (let i = 0; i < pageCount; i++) {
        pages.push({
          pageNumber: pageNum++,
          sections: [section],
          isCover: false,
          isToc: false,
          isBackCover: false,
          orientation: orientation as 'PORTRAIT' | 'LANDSCAPE',
          breakReason: i === 0 ? 'SECTION_START' : 'CONTENT_OVERFLOW',
        });
      }
    }

    // Última página — CONTRACAPA isolada
    if (doc.definition.backCover) {
      pages.push({ pageNumber: pageNum++, sections: [], isCover: false, isToc: false, isBackCover: true, orientation: 'PORTRAIT', breakReason: 'BACK_COVER_START' });
    }

    // Normalização: nunca página vazia, nunca duplo break sem conteúdo
    return this.normalize(pages);
  }

  private validate(doc: ReportDocument): void {
    if (doc.definition.cover && doc.sections.some(s => s.order === 1 && s.id === 'cover')) {
      throw new Error('COVER_NOT_FIRST — capa deve ser page 1');
    }
    if (doc.definition.backCover) {
      const last = doc.sections[doc.sections.length - 1];
      if (last && last.id === 'backCover') throw new Error('BACK_COVER_NOT_LAST — contracapa deve ser última página');
    }
  }

  private normalize(pages: readonly PaginatedPage[]): readonly PaginatedPage[] {
    // Remove páginas vazias por excesso de breaks e renumera
    return pages.filter((p, idx, arr) => {
      if (idx > 0 && p.breakReason === arr[idx - 1].breakReason && p.sections.length === 0 && arr[idx - 1].sections.length === 0) return false;
      return true;
    }).map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
  }

  private isWideTable(section: ReportSection): boolean {
    if (section.type !== 'TABLE' || !section.content || typeof section.content !== 'object') return false;
    const table = section.content as unknown as { columns: unknown[] };
    return Array.isArray(table.columns) && table.columns.length > 5;
  }

  private estimatePageCount(section: ReportSection): number {
    if (section.type !== 'TABLE' || !section.content || typeof section.content !== 'object') return 1;
    const table = section.content as unknown as { rows: unknown[] };
    const rows = Array.isArray(table.rows) ? table.rows.length : 0;
    if (rows <= 25) return 1;
    return Math.ceil(rows / 25);
  }
}
