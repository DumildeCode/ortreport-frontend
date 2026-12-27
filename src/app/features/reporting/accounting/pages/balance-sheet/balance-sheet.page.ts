import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import { ReportExportService } from '../../../engine/report-export.service';
import { ReportGenerationEngine } from '../../../engine/builder/report-generation-engine';
import type { BalanceSheetReport, BalanceSheetSection, ReportPeriod } from '../../models/reporting-accounting.model';
import type { ReportDocument } from '../../../engine/models/report-document.model';

@Component({
  selector: 'app-balance-sheet-page',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header
      title="Balanço"
      moduleLabel="Reporting → Contabilidade"
      description="Posição financeira — Activo, Passivo e Capital Próprio (PGC Angola)"
    />

    <!-- Barra de controlo -->
    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }}</span>
      @if (showComparative()) {
        <span class="badge violet">Comparativo: {{ comparativePeriod().label }}</span>
      }
      <label style="display:flex; align-items:center; gap:6px; font-size:12px; font-weight:600; cursor:pointer">
        <input type="checkbox" [checked]="showComparative()" (change)="toggleComparative($event)" />
        Comparativo 2025 / 2026
      </label>
      <span style="flex:1"></span>
      <button class="btn sm" type="button" (click)="load()">Actualizar</button>
      <button class="btn sm" type="button" (click)="exportFile('PDF')">Exportar PDF</button>
      <button class="btn sm" type="button" (click)="exportFile('EXCEL')">Exportar Excel</button>
    </div>

    @if (loading()) {
      <div class="skeleton sk-line"></div>
      <div class="skeleton sk-line"></div>
      <div class="skeleton sk-card"></div>
    }

    @if (error()) {
      <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
        <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div><h4>Erro ao carregar</h4><p>{{ error() }}</p></div>
      </div>
    }

    @if (report(); as r) {
      <div class="card">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px">
          <h3><i class="fa-solid fa-scale-balanced"></i> Balanço — {{ r.metadata.period.label }}</h3>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap">
            <span class="mini">Gerado em {{ r.metadata.generatedAt.slice(0, 19).replace('T', ' ') }}</span>
            <span class="badge" [class]="r.balanced ? 'green' : 'red'">{{ r.balanced ? 'EQUILIBRADO' : 'NÃO EQUILIBRADO' }}</span>
          </div>
        </div>

        <!-- Activo -->
        <h4 style="margin:16px 0 8px; font-size:12px; font-weight:800; letter-spacing:.04em; color:var(--blue)">ACTIVO</h4>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rubrica</th>
                <th style="text-align:right">{{ period().label }}</th>
                @if (showComparative() && r.comparative) {
                  <th style="text-align:right">{{ comparativePeriod().label }}</th>
                }
                <th style="text-align:right">Contas</th>
              </tr>
            </thead>
            <tbody>
              <!-- Activo Não Corrente -->
              <tr style="background:var(--blue-soft)">
                <td [attr.colspan]="showComparative() && r.comparative ? 4 : 3"><b>{{ r.activo.naoCorrente.name }}</b> <span class="mini">— Total: {{ fmt(r.activo.naoCorrente.total) }}</span></td>
              </tr>
              @for (line of r.activo.naoCorrente.lines; track line.name) {
                <tr>
                  <td>{{ line.name }}</td>
                  <td style="text-align:right">{{ fmt(line.value) }}</td>
                  @if (showComparative() && r.comparative) {
                    <td style="text-align:right">{{ fmt(comparativeLineValue('activo', 'naoCorrente', line.name)) }}</td>
                  }
                  <td style="text-align:right">
                    @for (code of line.accountCodes; track code) {
                      <a
                        class="badge gray"
                        style="cursor:pointer; text-decoration:none; margin-left:4px"
                        [routerLink]="['/reporting/accounting/trial-balance']"
                        [queryParams]="{ accountCode: code, start: period().startDate, end: period().endDate }"
                        [attr.aria-label]="'Ver movimentos da conta ' + code"
                        >{{ code }}</a
                      >
                    }
                  </td>
                </tr>
              }

              <!-- Activo Corrente -->
              <tr style="background:var(--blue-soft)">
                <td [attr.colspan]="showComparative() && r.comparative ? 4 : 3"><b>{{ r.activo.corrente.name }}</b> <span class="mini">— Total: {{ fmt(r.activo.corrente.total) }}</span></td>
              </tr>
              @for (line of r.activo.corrente.lines; track line.name) {
                <tr>
                  <td>{{ line.name }}</td>
                  <td style="text-align:right">{{ fmt(line.value) }}</td>
                  @if (showComparative() && r.comparative) {
                    <td style="text-align:right">{{ fmt(comparativeLineValue('activo', 'corrente', line.name)) }}</td>
                  }
                  <td style="text-align:right">
                    @for (code of line.accountCodes; track code) {
                      <a
                        class="badge gray"
                        style="cursor:pointer; text-decoration:none; margin-left:4px"
                        [routerLink]="['/reporting/accounting/trial-balance']"
                        [queryParams]="{ accountCode: code, start: period().startDate, end: period().endDate }"
                        [attr.aria-label]="'Ver movimentos da conta ' + code"
                        >{{ code }}</a
                      >
                    }
                  </td>
                </tr>
              }

              <tr style="font-weight:800; background:var(--surface-soft, #f8fafc)">
                <td>Total Activo</td>
                <td style="text-align:right">{{ fmt(r.activo.total) }}</td>
                @if (showComparative() && r.comparative) {
                  <td style="text-align:right">{{ fmt(r.comparative.activo.total) }}</td>
                }
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Capital Próprio -->
        <h4 style="margin:16px 0 8px; font-size:12px; font-weight:800; letter-spacing:.04em; color:var(--green-ink, #0a7a42)">CAPITAL PRÓPRIO</h4>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rubrica</th>
                <th style="text-align:right">{{ period().label }}</th>
                @if (showComparative() && r.comparative) {
                  <th style="text-align:right">{{ comparativePeriod().label }}</th>
                }
                <th style="text-align:right">Contas</th>
              </tr>
            </thead>
            <tbody>
              <tr style="background:var(--green-soft, #e6f4ea)">
                <td [attr.colspan]="showComparative() && r.comparative ? 4 : 3"><b>{{ r.capitalProprio.name }}</b> <span class="mini">— Total: {{ fmt(r.capitalProprio.total) }}</span></td>
              </tr>
              @for (line of r.capitalProprio.lines; track line.name) {
                <tr>
                  <td>{{ line.name }}</td>
                  <td style="text-align:right">{{ fmt(line.value) }}</td>
                  @if (showComparative() && r.comparative) {
                    <td style="text-align:right">{{ fmt(comparativeLineValue('capitalProprio', '', line.name)) }}</td>
                  }
                  <td style="text-align:right">
                    @for (code of line.accountCodes; track code) {
                      <a
                        class="badge gray"
                        style="cursor:pointer; text-decoration:none; margin-left:4px"
                        [routerLink]="['/reporting/accounting/trial-balance']"
                        [queryParams]="{ accountCode: code, start: period().startDate, end: period().endDate }"
                        >{{ code }}</a
                      >
                    }
                  </td>
                </tr>
              }
              <tr style="font-weight:800">
                <td>Total Capital Próprio</td>
                <td style="text-align:right">{{ fmt(r.capitalProprio.total) }}</td>
                @if (showComparative() && r.comparative) {
                  <td style="text-align:right">{{ fmt(r.comparative.capitalProprio.total) }}</td>
                }
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Passivo -->
        <h4 style="margin:16px 0 8px; font-size:12px; font-weight:800; letter-spacing:.04em; color:var(--violet-ink, #6b21a8)">PASSIVO</h4>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rubrica</th>
                <th style="text-align:right">{{ period().label }}</th>
                @if (showComparative() && r.comparative) {
                  <th style="text-align:right">{{ comparativePeriod().label }}</th>
                }
                <th style="text-align:right">Contas</th>
              </tr>
            </thead>
            <tbody>
              <tr style="background:var(--violet-soft, #f3e8ff)">
                <td [attr.colspan]="showComparative() && r.comparative ? 4 : 3"><b>{{ r.passivo.naoCorrente.name }}</b> <span class="mini">— Total: {{ fmt(r.passivo.naoCorrente.total) }}</span></td>
              </tr>
              @for (line of r.passivo.naoCorrente.lines; track line.name) {
                <tr>
                  <td>{{ line.name }}</td>
                  <td style="text-align:right">{{ fmt(line.value) }}</td>
                  @if (showComparative() && r.comparative) {
                    <td style="text-align:right">{{ fmt(comparativeLineValue('passivo', 'naoCorrente', line.name)) }}</td>
                  }
                  <td style="text-align:right">
                    @for (code of line.accountCodes; track code) {
                      <a class="badge gray" style="cursor:pointer; text-decoration:none; margin-left:4px" [routerLink]="['/reporting/accounting/trial-balance']" [queryParams]="{ accountCode: code }">{{ code }}</a>
                    }
                  </td>
                </tr>
              }
              <tr style="background:var(--violet-soft, #f3e8ff)">
                <td [attr.colspan]="showComparative() && r.comparative ? 4 : 3"><b>{{ r.passivo.corrente.name }}</b> <span class="mini">— Total: {{ fmt(r.passivo.corrente.total) }}</span></td>
              </tr>
              @for (line of r.passivo.corrente.lines; track line.name) {
                <tr>
                  <td>{{ line.name }}</td>
                  <td style="text-align:right">{{ fmt(line.value) }}</td>
                  @if (showComparative() && r.comparative) {
                    <td style="text-align:right">{{ fmt(comparativeLineValue('passivo', 'corrente', line.name)) }}</td>
                  }
                  <td style="text-align:right">
                    @for (code of line.accountCodes; track code) {
                      <a class="badge gray" style="cursor:pointer; text-decoration:none; margin-left:4px" [routerLink]="['/reporting/accounting/trial-balance']" [queryParams]="{ accountCode: code }">{{ code }}</a>
                    }
                  </td>
                </tr>
              }
              <tr style="font-weight:800">
                <td>Total Passivo</td>
                <td style="text-align:right">{{ fmt(r.passivo.total) }}</td>
                @if (showComparative() && r.comparative) {
                  <td style="text-align:right">{{ fmt(r.comparative.passivo.total) }}</td>
                }
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Totais finais -->
        <div class="card" style="margin-top:16px; display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:12px; background:var(--surface-soft, #f8fafc)">
          <div>
            <div class="mini" style="font-weight:700; opacity:.7">Total Activo</div>
            <div style="font-size:18px; font-weight:800">{{ fmt(r.activo.total) }}</div>
            @if (showComparative() && r.comparative) {
              <div class="mini">{{ comparativePeriod().label }}: {{ fmt(r.comparative.activo.total) }}</div>
            }
          </div>
          <div>
            <div class="mini" style="font-weight:700; opacity:.7">Total Capital Próprio + Passivo</div>
            <div style="font-size:18px; font-weight:800">{{ fmt(r.totalCapitalPassivo) }}</div>
            @if (showComparative() && r.comparative) {
              <div class="mini">{{ comparativePeriod().label }}: {{ fmt(r.comparative.totalCapitalPassivo) }}</div>
            }
          </div>
          <div style="display:flex; align-items:center; justify-content:flex-end">
            <span class="badge" [class]="r.balanced ? 'green' : 'red'" style="font-size:12px; padding:6px 10px">
              {{ r.balanced ? 'Balanço equilibrado' : 'Diferença: ' + fmt(r.activo.total - r.totalCapitalPassivo) }}
            </span>
          </div>
        </div>
        <p class="mini" style="margin-top:8px; opacity:.7">
          Clique no código da conta para drill-down ao livro razão / movimentos. A exportação em PDF/Excel segue o mesmo modelo de impressão.
        </p>
      </div>
    }
  `,
})
export class BalanceSheetPage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);
  private readonly exporter = inject(ReportExportService);
  private readonly engine = inject(ReportGenerationEngine);

  readonly period = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    exercise: 2026,
    currency: 'Kz',
  });

  readonly comparativePeriod = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2025',
    startDate: '2025-01-01',
    endDate: '2025-12-31',
    exercise: 2025,
    currency: 'Kz',
  });

  readonly showComparative = signal<boolean>(true);

  readonly report = signal<BalanceSheetReport | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly hasComparative = computed<boolean>(() => this.report()?.comparative !== null && this.report()?.comparative !== undefined);

  ngOnInit(): void {
    this.load();
  }

  toggleComparative(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.showComparative.set(target.checked);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const comparative: ReportPeriod | null = this.showComparative() ? this.comparativePeriod() : null;
    this.facade.getBalanceSheet(this.period(), comparative).subscribe({
      next: (r: BalanceSheetReport) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar balanço';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  comparativeLineValue(
    section: 'activo' | 'capitalProprio' | 'passivo',
    subsection: string,
    lineName: string
  ): number {
    const comp: BalanceSheetReport | null | undefined = this.report()?.comparative;
    if (!comp) return 0;
    let sec: BalanceSheetSection | null = null;
    if (section === 'activo') {
      sec = subsection === 'naoCorrente' ? comp.activo.naoCorrente : comp.activo.corrente;
    } else if (section === 'capitalProprio') {
      sec = comp.capitalProprio;
    } else if (section === 'passivo') {
      sec = subsection === 'naoCorrente' ? comp.passivo.naoCorrente : comp.passivo.corrente;
    }
    if (!sec) return 0;
    const found = sec.lines.find((l) => l.name === lineName);
    return found ? found.value : 0;
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' Kz';
  }

  async exportFile(format: string): Promise<void> {
    const r = this.report();
    if (!r) return;
    const fmt = format as unknown as import('../../../engine/models/report-document.model').ReportExportFormat;
    const definition = {
      id: 'balance-sheet',
      name: `Balanço — ${this.period().label}`,
      type: 'BALANCE_SHEET',
      orientation: 'PORTRAIT' as const,
      pageSize: 'A4' as const,
      brand: { companyName: r.metadata.company, primaryColor: '#1b75bb', secondaryColor: '#0f5c99', fontFamily: 'Inter', footerText: 'ORTReport', coverStyle: 'FINANCIAL' as const },
      cover: false, toc: false, header: true, footer: true, pageNumbers: true, backCover: false,
      supportedFormats: ['PDF', 'XLSX', 'CSV'] as const,
      detailLevel: 'NORMAL' as const,
      sections: [{ id: 'balanco', title: 'Balanço', subtitle: `${this.period().label} — ${r.metadata.company}`, order: 1, visible: true, type: 'TABLE' as const, content: { columns: [{ key: 'rubrica', label: 'Rubrica', format: 'TEXT' as const, align: 'left' as const }, { key: 'valor', label: 'Valor', format: 'CURRENCY' as const, align: 'right' as const }], rows: [{ rubrica: 'Activo', valor: r.activo.total }, { rubrica: 'Capital Próprio', valor: r.capitalProprio.total }, { rubrica: 'Passivo', valor: r.passivo.total }], totals: null, showHeader: true, repeatHeader: true } }],
    };
    const doc: ReportDocument = this.engine.build(definition, { company: r.metadata.company, reportName: definition.name, reportType: definition.type, exercise: r.metadata.exercise, periodLabel: r.metadata.period.label, startDate: r.metadata.period.startDate, endDate: r.metadata.period.endDate, currency: r.metadata.period.currency, generatedAt: new Date().toISOString() }, definition.brand, {});
    const { blob, fileName } = await this.exporter.export(doc, fmt);
    this.exporter.download(blob, fileName);
  }
}
