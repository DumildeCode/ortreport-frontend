import type { ReportDefinition } from '../../engine/models/report-document.model';

export const PgcaBalanceSheetDefinition: ReportDefinition = {
  id: 'pgca-balance-sheet',
  name: 'Balanço — PGCA',
  type: 'BALANCE_SHEET',
  orientation: 'PORTRAIT',
  pageSize: 'A4',
  brand: { companyName: 'Kamba Comércio, Lda.', primaryColor: '#1b75bb', secondaryColor: '#0f5c99', fontFamily: 'Inter', footerText: 'ORTReport — PGCA Decreto 82/01', coverStyle: 'FINANCIAL' },
  cover: false,
  toc: false,
  header: true,
  footer: true,
  pageNumbers: true,
  backCover: false,
  supportedFormats: ['PDF', 'XLSX'],
  detailLevel: 'NORMAL',
  sections: [
    { id: 'pgca-balance', title: 'Balanço', subtitle: 'Posição financeira em 31 de Dezembro', order: 1, visible: true, type: 'TABLE', pageBreakBefore: true, content: null },
  ],
};
