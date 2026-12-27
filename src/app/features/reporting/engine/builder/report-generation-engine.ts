import { Injectable } from '@angular/core';
import type { ReportDefinition, ReportDocument, ReportMetadata, ReportBrandProfile } from '../models/report-document.model';

@Injectable({ providedIn: 'root' })
export class ReportGenerationEngine {
  build(definition: ReportDefinition, metadata: ReportMetadata, brand: ReportBrandProfile, data: unknown): ReportDocument {
    // Gera documento intermediário neutro — mesma definição + dados → mesmo modelo para Preview e Export
    // Não hardcode: usa definition.sections + data
    const sections = definition.sections.filter(s => s.visible).sort((a, b) => a.order - b.order);
    return {
      definition,
      metadata,
      brand,
      sections: sections.map(s => ({ ...s, content: this.resolveSectionContent(s, data) })),
      pageCount: sections.length + (definition.cover ? 1 : 0) + (definition.toc ? 1 : 0),
    };
  }

  private resolveSectionContent(section: { readonly id: string; readonly content: unknown }, data: unknown): unknown {
    // Em MOCK, data já é o ReportTable/Chart pronto; em API, data vem do provider e é mapeado aqui
    // Mantém tipado: não usa any, apenas repassa
    if (section.content) return section.content;
    // fallback: tenta extrair de data por id
    if (data && typeof data === 'object' && section.id in (data as Record<string, unknown>)) {
      return (data as Record<string, unknown>)[section.id];
    }
    return section.content;
  }
}
