/**
 * Report Document Model — neutro de formato, alimenta PDF/DOCX/XLSX/CSV/XML
 * Mesma definição funciona com MOCK e API REAL, gera Preview e Documento Final
 */

export type ReportPageSize = 'A4' | 'A3' | 'LETTER';
export type ReportOrientation = 'PORTRAIT' | 'LANDSCAPE' | 'AUTO';
export type ReportPageNumberFormat = 'ARABIC' | 'ROMAN';
export type ReportExportFormat = 'PDF' | 'DOCX' | 'XLSX' | 'CSV' | 'XML';
export type ReportDetailLevel = 'SUMMARY' | 'NORMAL' | 'DETAILED';
export type ReportValueFormat = 'TEXT' | 'NUMBER' | 'CURRENCY' | 'PERCENTAGE' | 'DATE' | 'DATETIME';

export interface ReportBrandProfile {
  readonly logo?: string;
  readonly companyName: string;
  readonly primaryColor: string;
  readonly secondaryColor: string;
  readonly fontFamily: string;
  readonly footerText?: string;
  readonly coverStyle: 'CORPORATE' | 'MINIMAL' | 'EXECUTIVE' | 'FINANCIAL';
}

export interface ReportMetadata {
  readonly company: string;
  readonly reportName: string;
  readonly reportType: string;
  readonly exercise: number;
  readonly periodLabel: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly currency: string;
  readonly generatedAt: string;
  readonly generatedBy?: string;
  readonly version?: string;
}

export interface ReportColumn<T> {
  readonly key: keyof T & string;
  readonly label: string;
  readonly format: ReportValueFormat;
  readonly width?: number;
  readonly align: 'left' | 'right' | 'center';
}

export interface ReportTable<T> {
  readonly columns: readonly ReportColumn<T>[];
  readonly rows: readonly T[];
  readonly totals?: Partial<T> | null;
  readonly showHeader: boolean;
  readonly repeatHeader: boolean;
}

export interface ReportKpi {
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly variation?: string;
  readonly description?: string;
}

export interface ReportChart {
  readonly type: 'BAR' | 'LINE' | 'PIE' | 'AREA';
  readonly title: string;
  readonly data: readonly { readonly label: string; readonly value: number }[];
}

export type ReportSectionType = 'TEXT' | 'TABLE' | 'CHART' | 'KPI' | 'IMAGE' | 'SUMMARY' | 'NOTE' | 'PAGE_BREAK' | 'TOC' | 'APPENDIX';

export interface ReportSection {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly order: number;
  readonly visible: boolean;
  readonly type: ReportSectionType;
  readonly orientation?: ReportOrientation;
  readonly pageBreakBefore?: boolean;
  readonly pageBreakAfter?: boolean;
  readonly content: unknown; // ReportTable | ReportChart | string | etc.
}

export interface ReportDefinition {
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly orientation: ReportOrientation;
  readonly pageSize: ReportPageSize;
  readonly brand: ReportBrandProfile;
  readonly sections: readonly ReportSection[];
  readonly cover: boolean;
  readonly toc: boolean;
  readonly header: boolean;
  readonly footer: boolean;
  readonly pageNumbers: boolean;
  readonly backCover: boolean;
  readonly supportedFormats: readonly ReportExportFormat[];
  readonly detailLevel: ReportDetailLevel;
}

export interface ReportDocument {
  readonly definition: ReportDefinition;
  readonly metadata: ReportMetadata;
  readonly brand: ReportBrandProfile;
  readonly sections: readonly ReportSection[];
  readonly pageCount?: number;
}

export interface ReportExportOptions {
  readonly format: ReportExportFormat;
  readonly orientation?: ReportOrientation;
  readonly includeCover: boolean;
  readonly includeToc: boolean;
  readonly includeHeader: boolean;
  readonly includeFooter: boolean;
  readonly detailLevel: ReportDetailLevel;
}

export interface FormatCapability {
  readonly supportsCover: boolean;
  readonly supportsPageNumbers: boolean;
  readonly supportsCharts: boolean;
  readonly supportsToc: boolean;
  readonly supportsLandscape: boolean;
}
