import { Component, signal, inject, OnInit } from '@angular/core';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import { ReportExportService } from '../../../engine/report-export.service';
import { ReportGenerationEngine } from '../../../engine/builder/report-generation-engine';
import type { ReportPeriod, TrialBalanceReport } from '../../models/reporting-accounting.model';
import type { ReportDocument, ReportExportFormat } from '../../../engine/models/report-document.model';

@Component({
  selector: 'app-trial-balance-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Balancete" moduleLabel="Reporting → Contabilidade" description="Resumo dos movimentos e saldos por conta" />
    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }}</span>
      <button class="btn sm" type="button" (click)="load()">Actualizar</button>
      <button class="btn sm" type="button" (click)="export('PDF')" [disabled]="exporting()"><i class="fa-solid" [class.fa-file-pdf]="!exporting()" [class.fa-spinner]="exporting()" [class.fa-spin]="exporting()"></i> {{ exporting() ? 'A gerar...' : 'Exportar PDF' }}</button>
      <button class="btn sm" type="button" (click)="export('XLSX')" [disabled]="exporting()">Excel</button>
      <button class="btn sm" type="button" (click)="export('CSV')" [disabled]="exporting()">CSV</button>
    </div>
    @if (exporting()) {
      <div class="card" style="text-align:center; padding:16px">
        <div style="width:32px; height:32px; border:3px solid var(--border); border-top-color:var(--blue); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 8px"></div>
        <p class="mini">A gerar {{ exportingFormat() }}...</p>
      </div>
      <style>@keyframes spin { to { transform: rotate(360deg) } }</style>
    }
    @if (loading()) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
    @if (error()) { <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)"><div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro</h4><p>{{ error() }}</p></div></div> }
    @if (report(); as r) {
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-table"></i> Balancete</h3><span class="mini">Gerado em {{ r.metadata.generatedAt.slice(0,19) }}</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Conta</th><th>Descrição</th><th style="text-align:right">Saldo Inicial</th><th style="text-align:right">Débito</th><th style="text-align:right">Crédito</th><th style="text-align:right">Saldo Final</th></tr></thead>
            <tbody>
              @for (l of r.lines; track l.accountCode) {
                <tr>
                  <td><b>{{ l.accountCode }}</b></td><td>{{ l.accountName }}</td>
                  <td style="text-align:right">{{ fmt(l.initialDebit - l.initialCredit) }}</td>
                  <td style="text-align:right">{{ fmt(l.periodDebit) }}</td>
                  <td style="text-align:right">{{ fmt(l.periodCredit) }}</td>
                  <td style="text-align:right"><b>{{ fmt(l.finalDebit - l.finalCredit) }}</b></td>
                </tr>
              }
            </tbody>
            <tfoot><tr><td colspan="3" style="text-align:right"><b>Total</b></td><td style="text-align:right"><b>{{ fmt(r.total.debit) }}</b></td><td style="text-align:right"><b>{{ fmt(r.total.credit) }}</b></td><td style="text-align:right"><span class="badge" [class]="r.total.balanced ? 'green' : 'red'">{{ r.total.balanced ? 'EQUILIBRADO' : 'NÃO EQUILIBRADO' }}</span></td></tr></tfoot>
          </table>
        </div>
      </div>
    }
  `,
})
export class TrialBalancePage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);
  private readonly exporter = inject(ReportExportService);
  private readonly engine = inject(ReportGenerationEngine);
  period = signal<ReportPeriod>({ type: 'ANNUAL', label: 'Exercício 2026', startDate: '2026-01-01', endDate: '2026-12-31', exercise: 2026, currency: 'Kz' });
  report = signal<TrialBalanceReport | null>(null);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  exporting = signal<boolean>(false);
  exportingFormat = signal<string>('');
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set(null);
    this.facade.getTrialBalance(this.period()).subscribe({ next: (r) => { this.report.set(r); this.loading.set(false); }, error: (e: unknown) => { this.error.set(e instanceof Error ? e.message : 'Erro'); this.loading.set(false); } });
  }
  fmt(v: number): string { return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v) + ' Kz'; }
  async export(fmt: ReportExportFormat): Promise<void> {
    const r = this.report();
    if (!r) return;
    this.exporting.set(true); this.exportingFormat.set(fmt);
    try {
      const definition = {
        id: 'trial-balance',
        name: `Balancete — ${this.period().label}`,
        type: 'TRIAL_BALANCE',
        orientation: 'LANDSCAPE' as const,
        pageSize: 'A4' as const,
        brand: { companyName: r.metadata.company, primaryColor: '#1b75bb', secondaryColor: '#0f5c99', fontFamily: 'Inter', footerText: 'ORTReport', coverStyle: 'FINANCIAL' as const },
        cover: false, toc: false, header: true, footer: true, pageNumbers: true, backCover: false,
        supportedFormats: ['PDF', 'XLSX', 'CSV'] as const,
        detailLevel: 'NORMAL' as const,
        sections: [{ id: 'balancete', title: 'Balancete', subtitle: `${this.period().label} — ${r.metadata.company}`, order: 1, visible: true, type: 'TABLE' as const, content: { columns: [{ key: 'accountCode', label: 'Conta', format: 'TEXT' as const, align: 'left' as const }, { key: 'accountName', label: 'Descrição', format: 'TEXT' as const, align: 'left' as const }, { key: 'finalDebit', label: 'Saldo', format: 'CURRENCY' as const, align: 'right' as const }], rows: r.lines.map(l => ({ accountCode: l.accountCode, accountName: l.accountName, finalDebit: l.finalDebit - l.finalCredit })), totals: null, showHeader: true, repeatHeader: true } }],
      };
      const doc: ReportDocument = this.engine.build(definition, { company: r.metadata.company, reportName: definition.name, reportType: definition.type, exercise: r.metadata.exercise, periodLabel: r.metadata.period.label, startDate: r.metadata.period.startDate, endDate: r.metadata.period.endDate, currency: r.metadata.period.currency, generatedAt: new Date().toISOString() }, definition.brand, {});
      const { blob, fileName } = await this.exporter.export(doc, fmt);
      this.exporter.download(blob, fileName);
    } finally {
      this.exporting.set(false);
    }
  }
}
