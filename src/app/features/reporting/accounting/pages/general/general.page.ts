import { Component, signal, inject, computed } from '@angular/core';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { ReportExportService } from '../../../engine/report-export.service';
import { ReportGenerationEngine } from '../../../engine/builder/report-generation-engine';
import { ReportPaginationEngine } from '../../../engine/pagination/report-pagination-engine';
import type { ReportDefinition, ReportDocument, ReportSection } from '../../../engine/models/report-document.model';
import { MockAccountingReportingProvider } from '../../providers/mock-accounting-reporting.provider';
import { MockPgcaBalance2025 } from '../../../pgca/models/pgca-mocks';
import { MockPgcaDre2025 } from '../../../pgca/models/pgca-income-mocks';

type GenerationState = 'IDLE' | 'PREPARING' | 'GENERATING' | 'BUILDING_TABLES' | 'BUILDING_CHARTS' | 'PAGINATING' | 'READY' | 'FAILED';

@Component({
  selector: 'app-general-report-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Relatório Geral" moduleLabel="Reporting → Contabilidade" description="Relatório completo — selecione o que entra, visualize e exporte com loader bonito" />
    
    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">Exemplo: Relatório Anual 2025</span>
      <span class="badge gray">Kamba Comércio, Lda. · 2025-01-01 → 2025-12-31 · Kz</span>
      <span class="badge violet">Gerado em {{ now }}</span>
      <button class="btn sm" type="button" (click)="toggleAll(true)">Selecionar tudo</button>
      <button class="btn sm" type="button" (click)="toggleAll(false)">Limpar</button>
      <button class="btn sm primary" type="button" (click)="generate()" [disabled]="state() !== 'IDLE' && state() !== 'READY' && state() !== 'FAILED'">
        @if (state()==='IDLE' || state()==='READY' || state()==='FAILED') { <span>Gerar relatório</span> }
        @if (state()!=='IDLE' && state()!=='READY' && state()!=='FAILED') { <span><i class="fa-solid fa-spinner fa-spin"></i> {{ stateLabel() }}</span> }
      </button>
    </div>

    <div style="display:grid; grid-template-columns: 320px 1fr; gap:16px; align-items:start">
      <!-- LEFT: Seletor -->
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-sliders"></i> O que entra no relatório</h3></div>
        @for (s of sections(); track s.id) {
          <label style="display:flex; gap:8px; align-items:center; padding:8px; border:1px solid var(--border); border-radius:8px; margin-bottom:8px; cursor:pointer" [style.opacity]="s.id.startsWith('balancete') ? '0.9' : '1'" [style.background]="s.id.startsWith('balancete') ? 'var(--amber-soft)' : ''">
            <input type="checkbox" [checked]="s.visible" (change)="toggle(s.id)" [disabled]="s.id.startsWith('balancete')" />
            <span style="flex:1">
              <b style="font-size:12px">{{ s.title }}</b>
              <span class="mini" style="display:block">{{ s.subtitle }} @if (s.id.startsWith('balancete')) { <b style="color:var(--amber-ink)">· sempre no final</b> }</span>
            </span>
            <span class="badge" [class]="s.visible ? 'green' : 'gray'">{{ s.visible ? 'ON' : 'OFF' }}</span>
          </label>
        }
        <p class="mini" style="margin-top:8px">Desmarque para excluir do preview e do export. <b>Balancetes (Geral, Analítico, Terceiros) sempre no final — nunca podem faltar.</b></p>
      </div>

      <!-- RIGHT: Preview + Loader -->
      <div>
        @if (state() !== 'IDLE' && state() !== 'READY' && state() !== 'FAILED') {
          <div class="card" style="text-align:center; padding:32px">
            <div style="width:48px; height:48px; border:3px solid var(--border); border-top-color:var(--blue); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 12px"></div>
            <h4 style="font-weight:800">{{ stateLabel() }}</h4>
            <p class="mini">{{ stateDesc() }}</p>
            <div class="progress" style="height:6px; margin-top:12px"><div [style.width.%]="progress()"></div></div>
            <p class="mini" style="margin-top:6px">{{ progress() }}% — {{ previewPage() }} / {{ totalPages() }} páginas</p>
          </div>
          <style>@keyframes spin { to { transform: rotate(360deg) } }</style>
        }

        @if (state() === 'FAILED') {
          <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
            <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Não foi possível gerar o relatório</h4><p class="mini">{{ error() }}</p></div>
            <button class="btn sm" type="button" (click)="generate()">Tentar novamente</button>
          </div>
        }

        @if (doc(); as d) {
          <div class="card" style="padding:0; overflow:hidden">
            <div style="background:var(--surface-2); padding:10px 14px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; border-bottom:1px solid var(--border)">
              <b style="font-size:12px">{{ d.definition.name }}</b>
              <span class="mini">{{ d.metadata.periodLabel }} · {{ d.metadata.company }}</span>
              <span style="flex:1"></span>
              <button class="btn sm" type="button" (click)="export('PDF')"><i class="fa-solid fa-file-pdf"></i> PDF</button>
              <button class="btn sm" type="button" (click)="export('XLSX')"><i class="fa-solid fa-file-excel"></i> Excel</button>
              <button class="btn sm" type="button" (click)="export('DOCX')"><i class="fa-solid fa-file-word"></i> Word</button>
              <button class="btn sm" type="button" (click)="export('CSV')">CSV</button>
              <button class="btn sm" type="button" (click)="export('XML')">XML</button>
            </div>
            <!-- Preview fiel ao documento — paginado como PDF (capa/índice/cada secção em página própria) -->
            <div style="background:#e5e7eb; padding:12px; border-radius:8px">
              <div style="display:flex; gap:8px; align-items:center; margin-bottom:8px">
                <button class="btn sm" type="button" (click)="prevPage()" [disabled]="previewPage()===1">‹ Anterior</button>
                <span class="badge blue">Página {{ previewPage() }} de {{ totalPages() }}</span>
                <button class="btn sm" type="button" (click)="nextPage()" [disabled]="previewPage()===totalPages()">Seguinte ›</button>
                <span class="mini" style="margin-left:auto">Preview = PDF — paginação editorial idêntica</span>
              </div>
              @if (paginated()[previewPage()-1]; as page) {
                <div style="background:white; color:#111; font-family: 'Inter', system-ui, sans-serif; min-height:420px; border:1px solid #d1d5db; border-radius:8px; overflow:hidden; box-shadow: var(--shadow)">
                  @if (page.isCover) {
                    <div style="text-align:center; padding:48px 20px; background: linear-gradient(135deg, #1b75bb, #0f5c99); color:white; height:100%">
                      <img src="logo-ligth.png" alt="logo" style="height:32px; margin-bottom:12px; filter: brightness(0) invert(1)" />
                      <div style="font-size:10px; letter-spacing:2px; opacity:.8">ORTReport</div>
                      <h1 style="font-size:26px; font-weight:900; margin:16px 0 4px">RELATÓRIO ANUAL</h1>
                      <h2 style="font-size:16px; font-weight:700;">CONTABILIDADE — {{ d.metadata.exercise }}</h2>
                      <p style="margin-top:10px; font-size:11px; opacity:.9">{{ d.metadata.company }} · {{ d.metadata.periodLabel }}</p>
                      <p style="font-size:9px; opacity:.7; margin-top:8px">Gerado em {{ d.metadata.generatedAt.slice(0,19) }} · {{ d.brand.footerText }}</p>
                    </div>
                  } @else if (page.isToc) {
                    <div style="padding:16px 20px">
                      <h3 style="font-size:12px; font-weight:800; margin-bottom:10px; color:#1b75bb">Índice</h3>
                      @for (s of d.sections; track s.id) {
                        <div style="display:flex; gap:8px; font-size:11px; padding:4px 0; border-bottom:1px dotted #ddd">
                          <span>{{ s.order }}. {{ s.title }}</span>
                          <span style="flex:1; border-bottom:1px dotted #ccc"></span>
                          <span>{{ paginated().findIndex(p => p.sections[0]?.id === s.id) + 1 }}</span>
                        </div>
                      }
                    </div>
                  } @else if (page.isBackCover) {
                    <div style="text-align:center; padding:48px 20px; background:#0f2942; color:white; height:100%">
                      <div style="font-size:12px; font-weight:800; letter-spacing:2px">ORTReport</div>
                      <p style="margin-top:12px; font-size:11px">{{ d.metadata.company }}</p>
                      <p style="font-size:10px; opacity:.7">{{ d.metadata.periodLabel }} — {{ d.metadata.exercise }}</p>
                      <p style="font-size:9px; opacity:.5; margin-top:20px">www.ortreport.ao · Gerado por ORTReport</p>
                    </div>
                  } @else {
                    @for (s of page.sections; track s.id) {
                      <div style="padding:16px 20px">
                        <div style="font-size:10px; font-weight:800; color:#1b75bb; letter-spacing:1px">{{ padOrder(s.order) }}</div>
                        <h3 style="font-size:14px; font-weight:900; margin:2px 0 4px">{{ s.title.toUpperCase() }}</h3>
                        @if (s.subtitle) { <p style="font-size:10px; opacity:.6; margin-bottom:10px; font-style:italic">{{ s.subtitle }}</p> }
                        @if (s.content && typeof s.content === 'string') { <p style="font-size:11px; line-height:1.6">{{ s.content }}</p> }
                        @if (s.content && typeof s.content === 'object' && 'columns' in $any(s.content)) {
                          <div style="font-size:9px; font-weight:700; display:grid; grid-template-columns: repeat(auto-fit, minmax(70px, 1fr)); gap:4px; padding:6px; background:#f0f4f9; border:1px solid #e3e8ef; margin-top:8px">
                            @for (c of $any(s.content).columns; track c.key) { <span>{{ c.label }}</span> }
                          </div>
                          <div style="font-size:9px; display:grid; grid-template-columns: repeat(auto-fit, minmax(70px, 1fr)); gap:4px; padding:6px; border:1px solid #e3e8ef; border-top:none">
                            @for (r of $any(s.content).rows.slice(0,8); track $index) {
                              @for (c of $any(s.content).columns; track c.key) { <span>{{ r[c.key] }}</span> }
                            }
                          </div>
                          @if ($any(s.content).rows.length > 8) { <p style="font-size:9px; font-style:italic; opacity:.6; margin-top:4px">... continuação — {{ $any(s.content).rows.length - 8 }} linhas restantes</p> }
                        }
                      </div>
                    }
                  }
                  <div style="text-align:center; padding:8px; font-size:9px; opacity:.5; border-top:1px solid #eee; background:#fafbfc">
                    {{ d.brand.footerText }} · Página {{ page.pageNumber }} de {{ totalPages() }} · {{ d.metadata.generatedAt.slice(0,19) }}
                  </div>
                </div>
              }
            </div>
          </div>
        } @else if (state() === 'IDLE') {
          <div class="card" style="text-align:center; padding:24px">
            <p class="mini">Selecione as secções à esquerda e clique em <b>Gerar relatório</b>. Exemplo já vem com tudo ligado — é só gerar.</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class GeneralPage {
  private readonly engine = inject(ReportGenerationEngine);
  private readonly exporter = inject(ReportExportService);
  private readonly pagination = inject(ReportPaginationEngine);
  private readonly mockProvider = inject(MockAccountingReportingProvider);

  now = new Date().toLocaleString('pt-PT');

  // Definição 100% PGCA — Decreto 82/01 — 4 demonstrações obrigatórias + 49 Notas
  private baseDefinition: ReportDefinition = {
    id: 'pgca-annual-2025',
    name: 'Demonstrações Financeiras — PGCA 2025',
    type: 'ANNUAL',
    orientation: 'PORTRAIT',
    pageSize: 'A4',
    brand: { companyName: 'Kamba Comércio, Lda.', primaryColor: '#1b75bb', secondaryColor: '#0f5c99', fontFamily: 'Inter', footerText: 'ORTReport — PGCA Decreto 82/01 — Kz', coverStyle: 'FINANCIAL' },
    cover: true,
    toc: true,
    header: true,
    footer: true,
    pageNumbers: true,
    backCover: true,
    supportedFormats: ['PDF', 'DOCX', 'XLSX', 'CSV', 'XML'],
    detailLevel: 'NORMAL',
    sections: [
      { id: 'pgca-identificacao', title: 'Identificação', subtitle: 'Entidade, período, moeda e grandeza (PGCA 6)', order: 1, visible: true, type: 'TEXT', content: 'Entidade: Kamba Comércio, Lda. · Período: 01/01/2025 → 31/12/2025 (12 meses) · Moeda: Kz · Grandeza: Kz · Exercício: 2025 vs 2024' },
      { id: 'pgca-balanco', title: 'Balanço', subtitle: 'Posição patrimonial e financeira em 31/12/2025 — PGCA', order: 2, visible: true, type: 'TABLE', pageBreakBefore: true, content: MockPgcaBalance2025 },
      { id: 'pgca-dre-natureza', title: 'Demonstração de Resultados por Natureza', subtitle: 'Vendas → Resultado líquido do exercício (19 rubricas + Notas 22–35)', order: 3, visible: true, type: 'TABLE', pageBreakBefore: true, content: MockPgcaDre2025 },
      { id: 'pgca-dfc-directa', title: 'Demonstração de Fluxos de Caixa — Método Directo', subtitle: 'Operacional, Investimento, Financiamento', order: 4, visible: true, type: 'TABLE', pageBreakBefore: true, content: 'PGCA DFC Directa — Recebimentos de clientes, Pagamentos a fornecedores, Juros pagos, Impostos pagos → Caixa líquida operacional. Ver Notas 43–49.' },
      { id: 'pgca-notas-01-04', title: 'Notas às Contas — 1 a 4', subtitle: 'Actividade, Políticas, Alterações, Corpóreas (PGCA)', order: 5, visible: true, type: 'NOTE', pageBreakBefore: true, content: 'Notas 1–4 com quadros 4.1/4.2/4.3 PGCA — Composição e movimentos' },
      { id: 'pgca-notas-05-12', title: 'Notas 5 a 12 — Activos e Capital', subtitle: 'Incorpóreas, Subsidiárias, Financeiros, Existências, Disponibilidades, Capital', order: 6, visible: true, type: 'NOTE', pageBreakBefore: true, content: 'Notas 5–12 com quadros PGCA' },
      { id: 'pgca-notas-13-21', title: 'Notas 13 a 21 — Capital e Passivo', subtitle: 'Reservas, Transitados, Empréstimos, Provisões', order: 7, visible: true, type: 'NOTE', pageBreakBefore: true, content: 'Notas 13–21' },
      { id: 'pgca-notas-22-35', title: 'Notas 22 a 35 — Resultados', subtitle: 'Vendas, Serviços, Custos, Financeiros, Extraordinários, Imposto', order: 8, visible: true, type: 'NOTE', pageBreakBefore: true, content: 'Notas 22–35' },
      { id: 'pgca-notas-36-49', title: 'Notas 36 a 49 — Outras e DFC', subtitle: 'Contingências, Eventos pós-balanço, Fluxos de caixa', order: 9, visible: true, type: 'NOTE', pageBreakBefore: true, content: 'Notas 36–49' },
      // Balancetes SEMPRE no final — todos os tipos, nunca podem faltar
      { id: 'balancete-geral', title: 'Balancete Geral', subtitle: 'Saldos por conta — Geral (PGCA Classes 1–8)', order: 10, visible: true, type: 'TABLE', pageBreakBefore: true, content: { columns: [{ key: 'code', label: 'Conta', format: 'TEXT', align: 'left' }, { key: 'saldo', label: 'Saldo', format: 'CURRENCY', align: 'right' }], rows: [{ code: '11', saldo: 1500000 }, { code: '21', saldo: 900000 }, { code: '32', saldo: -800000 }], totals: null, showHeader: true, repeatHeader: true } },
      { id: 'balancete-analitico', title: 'Balancete Analítico', subtitle: 'Saldos por subconta', order: 11, visible: true, type: 'TABLE', pageBreakBefore: true, content: { columns: [{ key: 'code', label: 'Conta', format: 'TEXT', align: 'left' }, { key: 'saldo', label: 'Saldo', format: 'CURRENCY', align: 'right' }], rows: [{ code: '11.1.1', saldo: 800000 }, { code: '21.1.1.01', saldo: 500000 }], totals: null, showHeader: true, repeatHeader: true } },
      { id: 'balancete-terceiros', title: 'Balancete de Terceiros', subtitle: 'Clientes e Fornecedores', order: 12, visible: true, type: 'TABLE', pageBreakBefore: true, content: { columns: [{ key: 'code', label: 'Conta', format: 'TEXT', align: 'left' }, { key: 'saldo', label: 'Saldo', format: 'CURRENCY', align: 'right' }], rows: [{ code: '21.1', saldo: 900000 }, { code: '32.1', saldo: -800000 }], totals: null, showHeader: true, repeatHeader: true } },
      { id: 'anexos', title: 'Anexos', subtitle: 'Detalhe de contas e metodologia PGCA', order: 13, visible: true, type: 'APPENDIX', content: 'Anexo: Lista de Contas PGCA — Classes 0–9 com hierarquia' },
    ],
  };

  sections = signal<readonly ReportSection[]>(this.baseDefinition.sections);
  state = signal<GenerationState>('IDLE');
  progress = signal<number>(0);
  previewPage = signal<number>(1);
  totalPages = signal<number>(1);
  error = signal<string | null>(null);
  doc = signal<ReportDocument | null>(null);
  paginated = signal<readonly import('../../../engine/pagination/report-pagination-engine').PaginatedPage[]>([]);

  stateLabel = computed<string>(() => {
    switch (this.state()) {
      case 'PREPARING': return 'Preparando...';
      case 'GENERATING': return 'Gerando...';
      case 'BUILDING_TABLES': return 'Construindo tabelas...';
      case 'BUILDING_CHARTS': return 'Construindo gráficos...';
      case 'PAGINATING': return 'Paginando...';
      case 'READY': return 'Pronto';
      case 'FAILED': return 'Falhou';
      default: return 'Pronto para gerar';
    }
  });
  stateDesc = computed<string>(() => {
    switch (this.state()) {
      case 'PREPARING': return 'A recolher dados de Accounting/Reporting...';
      case 'GENERATING': return 'A montar secções visíveis...';
      case 'BUILDING_TABLES': return 'A renderizar tabelas com cabeçalho repetido...';
      case 'BUILDING_CHARTS': return 'A preparar gráficos + tabelas de suporte...';
      case 'PAGINATING': return 'A numerar páginas e gerar índice...';
      default: return '';
    }
  });

  toggle(id: string): void {
    if (id.startsWith('balancete')) return; // nunca pode faltar
    this.sections.update(list => list.map(s => s.id === id ? { ...s, visible: !s.visible } : s));
  }
  toggleAll(visible: boolean): void {
    this.sections.update(list => list.map(s => s.id.startsWith('balancete') ? { ...s, visible: true } : ({ ...s, visible })));
  }

  prevPage(): void { this.previewPage.update(p => Math.max(1, p - 1)); }
  nextPage(): void { this.previewPage.update(p => Math.min(this.totalPages(), p + 1)); }
  padOrder(n: number): string { return String(n).padStart(2, '0'); }

  async generate(): Promise<void> {
    this.state.set('PREPARING'); this.progress.set(8); this.previewPage.set(1); this.error.set(null);
    await this.pause(400);
    this.state.set('GENERATING'); this.progress.set(22);
    await this.pause(500);
    this.state.set('BUILDING_TABLES'); this.progress.set(48);
    await this.pause(500);
    this.state.set('BUILDING_CHARTS'); this.progress.set(72);
    await this.pause(400);
    this.state.set('PAGINATING'); this.progress.set(88);
    await this.pause(500);
    try {
      // REGRA: Balancetes sempre no final, todos os tipos, nunca podem faltar — força visível e reordena
      const userSections = this.sections();
      const nonBalancete = userSections.filter(s => !s.id.startsWith('balancete'));
      const balancetes = this.baseDefinition.sections.filter(s => s.id.startsWith('balancete')).map((s, idx) => ({ ...s, order: 100 + idx, visible: true }));
      const orderedSections = [...nonBalancete.filter(s => s.visible), ...balancetes].map((s, idx) => ({ ...s, order: idx + 1 }));
      const definition: ReportDefinition = { ...this.baseDefinition, sections: orderedSections };
      const metadata = { company: 'Kamba Comércio, Lda.', reportName: definition.name, reportType: definition.type, exercise: 2025, periodLabel: 'Exercício 2025', startDate: '2025-01-01', endDate: '2025-12-31', currency: 'Kz', generatedAt: new Date().toISOString(), generatedBy: 'ORTReport' };
      const brand = definition.brand;
      // Usa engine real — mesmo documento para preview e export
      const doc = this.engine.build(definition, metadata as unknown as ReportDocument['metadata'], brand, {});
      const pages = this.pagination.paginate(doc);
      this.doc.set(doc);
      this.paginated.set(pages);
      this.totalPages.set(pages.length);
      this.previewPage.set(1);
      this.progress.set(100);
      this.state.set('READY');
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : 'Falha ao gerar');
      this.state.set('FAILED');
    }
  }

  async export(format: 'PDF' | 'DOCX' | 'XLSX' | 'CSV' | 'XML'): Promise<void> {
    const d = this.doc();
    if (!d) { await this.generate(); }
    const doc = this.doc();
    if (!doc) return;
    const { blob, fileName } = await this.exporter.export(doc, format as unknown as import('../../../engine/models/report-document.model').ReportExportFormat);
    this.exporter.download(blob, fileName);
  }

  private pause(ms: number): Promise<void> { return new Promise(res => setTimeout(res, ms)); }
}
