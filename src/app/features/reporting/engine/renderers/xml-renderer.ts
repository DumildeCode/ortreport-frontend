import { Injectable } from '@angular/core';
import type { ReportDocument } from '../models/report-document.model';

@Injectable({ providedIn: 'root' })
export class XmlReportRenderer {
  async render(doc: ReportDocument): Promise<Blob> {
    const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const xml = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<report>`,
      `  <metadata>`,
      `    <company>${esc(doc.metadata.company)}</company>`,
      `    <reportName>${esc(doc.metadata.reportName)}</reportName>`,
      `    <period>${esc(doc.metadata.periodLabel)}</period>`,
      `    <startDate>${esc(doc.metadata.startDate)}</startDate>`,
      `    <endDate>${esc(doc.metadata.endDate)}</endDate>`,
      `    <generatedAt>${esc(doc.metadata.generatedAt)}</generatedAt>`,
      `  </metadata>`,
      `  <sections>`,
      ...doc.sections.map(s => `    <section id="${esc(s.id)}" title="${esc(s.title)}"><content>${esc(typeof s.content === 'string' ? s.content : JSON.stringify(s.content ?? '').slice(0, 500))}</content></section>`),
      `  </sections>`,
      `</report>`,
    ].join('\n');
    return new Blob([xml], { type: 'application/xml;charset=utf-8' });
  }
}
