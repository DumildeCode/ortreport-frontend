import { Component, inject, OnInit, signal } from '@angular/core';

import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { AccountingReportingFacade } from '../../providers/accounting-reporting-facade';
import type { JournalReport, ReportPeriod } from '../../models/reporting-accounting.model';
import { JournalTableComponent } from './components/journal-table/journal-table.component';

@Component({
  selector: 'app-journal-page',
  standalone: true,
  imports: [PageHeaderComponent, JournalTableComponent],
  template: `
    <app-page-header
      title="Livro Diário"
      moduleLabel="Reporting → Contabilidade"
      description="Registo cronológico de todos os lançamentos contabilísticos do período"
    />

    <div class="card" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
      <span class="badge blue">{{ period().label }} · {{ period().startDate }} → {{ period().endDate }}</span>
      <span class="badge gray">{{ period().currency }}</span>
      @if (report(); as r) {
        <span class="badge violet">{{ r.lines.length }} lançamentos</span>
        
      }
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
          <h3><i class="fa-solid fa-book"></i> Diário — {{ r.metadata.period.label }}</h3>
          <span class="mini">Gerado em {{ r.metadata.generatedAt.slice(0, 19).replace('T', ' ') }} · {{ r.metadata.currency }} · Ordenação cronológica</span>
        </div>

        <app-journal-table [lines]="r.lines" [currency]="r.metadata.currency" />

        <p class="mini" style="margin-top:8px; opacity:.7">
          Colunas: Data · Número · Diário · Documento · Descrição · Débito · Crédito. Ordenação cronológica por data e número de lançamento.
        </p>
      </div>
    }
  `,
})
export class JournalPage implements OnInit {
  private readonly facade = inject(AccountingReportingFacade);

  readonly period = signal<ReportPeriod>({
    type: 'ANNUAL',
    label: 'Exercício 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    exercise: 2026,
    currency: 'Kz',
  });

  readonly report = signal<JournalReport | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.facade.getJournal(this.period()).subscribe({
      next: (r: JournalReport) => {
        this.report.set(r);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        const msg: string = e instanceof Error ? e.message : 'Erro ao carregar livro diário';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  exportFile(format: string): void {
    console.log(
      `Exportar ${format} — placeholder. Backend: /api/reports/export?reportType=JOURNAL&format=${format}&start=${this.period().startDate}&end=${this.period().endDate}`
    );
  }
}
