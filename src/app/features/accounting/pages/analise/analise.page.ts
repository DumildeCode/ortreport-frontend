import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ReleasesApiService } from '../../services/releases-api.service';
import { BlancetesApiService } from '../../services/blancetes-api.service';
import { ExercisesApiService } from '../../services/exercises-api.service';
import { CompanyContextService } from '../../../../core/services/company-context.service';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { Exercise } from '../../models/exercise.model';
import type { Release } from '../../models/release.model';
import type { Blancete } from '../../models/blancete.model';
import { isBlanceteDefinitive } from '../../models/blancete.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

interface AnalysisCheck {
  readonly title: string;
  readonly detail: string;
  readonly severity: string;
  readonly icon: string;
}

@Component({
  selector: 'app-analise-page',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header title="Análise / Equilíbrio" moduleLabel="Contabilidade" description="Verificação de equilíbrio, diferenças e conferência contabilística" />

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-chart-line"></i> Conferência</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <a class="btn sm primary" routerLink="/accounting/balancetes"><i class="fa-solid fa-scale-balanced"></i> Balancetes</a>
          <a class="btn sm" routerLink="/accounting/movimentos/new"><i class="fa-solid fa-plus"></i> Novo Movimento</a>
          <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <div class="mini" style="font-weight:700">Exercício</div>
          @if (exercises().length) {
            <select [value]="selectedExerciseId() ?? ''" (change)="onExercise($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px; margin-top:6px; max-width:100%">
              @for (e of exercises(); track e.id) { <option [value]="e.id">{{ e.name }} ({{ e.fiscalYear }}) - {{ e.status }}</option> }
            </select>
          } @else { <p class="mini">Sem exercícios</p> }
        </div>
        <div>
          <div class="mini" style="font-weight:700">Filtros</div>
          <p class="mini" style="margin-top:6px">Conferência dos movimentos do exercício seleccionado.</p>
        </div>
      </div>
    </div>

    @if (releasesState().kind === 'loading' || blancetesState().kind === 'loading') {
      <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
    }

    @if (releasesState().kind === 'error') {
      <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
        <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro ao carregar movimentos</h4><p>{{ releasesState().message! }}</p></div>
      </div>
    }
    @if (blancetesState().kind === 'error') {
      <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
        <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div><div><h4>Erro ao carregar balancetes</h4><p>{{ blancetesState().message! }}</p></div>
      </div>
    }

    <div class="grid-3">
      <div class="card" style="text-align:center"><div class="mini">Movimentos</div><div style="font-size:22px; font-weight:800; margin-top:6px">{{ releasesCountLabel() }}</div></div>
      <div class="card" style="text-align:center"><div class="mini">Desequilibrados</div><div style="font-size:22px; font-weight:800; margin-top:6px" [style.color]="unbalancedCount() > 0 ? 'var(--red)' : 'var(--green)'">{{ unbalancedCount() }}</div></div>
      <div class="card" style="text-align:center"><div class="mini">Balancetes</div><div style="font-size:22px; font-weight:800; margin-top:6px">{{ blancetesCountLabel() }}</div></div>
    </div>

    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-triangle-exclamation"></i> Possíveis inconsistências</h3></div>
      @if (checks().length === 0) {
        <p class="mini" style="text-align:center; padding:12px">Sem problemas detectados nos movimentos carregados.</p>
      } @else {
        @for (c of checks(); track c.title) {
          <div class="alert-item">
            <div class="ai-icon" [class]="c.severity"><i class="fa-solid" [class.fa-scale-unbalanced]="c.icon === 'balance'" [class.fa-triangle-exclamation]="c.icon === 'warn'" [class.fa-file-lines]="c.icon === 'doc'"></i></div>
            <div><h4>{{ c.title }}</h4><p>{{ c.detail }}</p></div>
          </div>
        }
      }
    </div>

    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-list"></i> Movimentos recentes</h3></div>
      @if (releasesState().kind === 'success') {
        @if (releasesState().data!.length === 0) {
          <p class="mini" style="text-align:center; padding:12px">Nenhum movimento registado neste exercício.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>N.º</th><th>Data</th><th>Débito</th><th>Crédito</th><th>Diferença</th><th>Estado</th></tr></thead>
              <tbody>
                @for (r of releasesState().data!.slice(0, 10); track r.id) {
                  <tr>
                    <td><b>{{ r.number }}</b></td>
                    <td>{{ r.documentDate }}</td>
                    <td style="text-align:right">{{ fmt(r.totalDebit) }}</td>
                    <td style="text-align:right">{{ fmt(r.totalCredit) }}</td>
                    <td style="text-align:right; font-weight:700; color: r.totalDebit === r.totalCredit ? 'var(--green)' : 'var(--red)'">{{ fmt(diff(r)) }}</td>
                    <td><span class="badge" [class]="statusBadge(r.status)">{{ statusLabel(r.status) }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        <p class="mini" style="margin-top:8px">A diferença é calculada entre o total de débitos e o total de créditos.</p>
      }
    </div>

    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-scale-balanced"></i> Balancetes gerados</h3><a class="btn sm" routerLink="/accounting/balancetes">Gerir balancetes</a></div>
      @if (blancetesState().kind === 'success') {
        @if (blancetesState().data!.length === 0) {
          <p class="mini" style="text-align:center; padding:12px">Nenhum balancete gerado.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Estado</th><th>Linhas</th><th>Gerado por</th><th>Criado em</th></tr></thead>
              <tbody>
                @for (b of blancetesState().data!; track b.id) {
                  <tr>
                    <td><b>BL-{{ b.id }}</b></td>
                    <td><span class="badge" [class]="isDefinitive(b) ? 'green' : 'amber'">{{ isDefinitive(b) ? 'DEFINITIVO' : 'PROVISÓRIO' }}</span></td>
                    <td>{{ b.lines.length }}</td>
                    <td>{{ b.generatedBy ?? '-' }}</td>
                    <td>{{ b.createdAt }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    <div class="card" style="border-color:var(--violet)">
      <div class="card-head"><h3><i class="fa-solid fa-circle-info"></i> Demonstrações Financeiras</h3></div>
      <p class="mini">O Balanço, a DRE, a DFC e as Notas encontram-se no módulo <b>Reporting</b>.</p>
      <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap">
        <a class="btn sm" routerLink="/reporting/accounting/balance-sheet">Balanço</a>
        <a class="btn sm" routerLink="/reporting/accounting/income-statement">Demonstração de Resultados</a>
        <a class="btn sm" routerLink="/reporting/accounting/cash-flow">Fluxos de Caixa</a>
        <a class="btn sm" routerLink="/reporting/accounting/dashboard">Dashboard</a>
      </div>
    </div>
  `,
})
export class AnalisePage implements OnInit {
  private readonly releasesApi = inject(ReleasesApiService);
  private readonly blancetesApi = inject(BlancetesApiService);
  private readonly exercisesApi = inject(ExercisesApiService);
  private readonly companyCtx = inject(CompanyContextService);

  exercises = signal<readonly Exercise[]>([]);
  selectedExerciseId = signal<number | null>(null);
  releasesState = signal<LoadState<readonly Release[]>>({ kind: 'loading' });
  blancetesState = signal<LoadState<readonly Blancete[]>>({ kind: 'loading' });

  unbalancedCount = computed<number>(() => {
    const s = this.releasesState();
    if (s.kind !== 'success') return 0;
    return s.data.filter((r) => Number(r.totalDebit) !== Number(r.totalCredit)).length;
  });

  checks = computed<readonly AnalysisCheck[]>(() => {
    const list: AnalysisCheck[] = [];
    const s = this.releasesState();
    if (s.kind !== 'success') return list;
    const unbalanced = s.data.filter((r) => Number(r.totalDebit) !== Number(r.totalCredit));
    if (unbalanced.length) list.push({ title: 'Partidas desequilibradas', detail: `${unbalanced.length} movimentos com diferença ≠ 0 (usando backend totals).`, severity: 'red', icon: 'balance' });
    const drafts = s.data.filter((r) => r.status === 0);
    if (drafts.length > 5) list.push({ title: 'Rascunhos antigos', detail: `${drafts.length} movimentos em rascunho.`, severity: 'amber', icon: 'warn' });
    const noDoc = s.data.filter((r) => !r.documentNumber);
    if (noDoc.length) list.push({ title: 'Movimentos sem documento', detail: `${noDoc.length} movimentos sem número de documento.`, severity: 'blue', icon: 'doc' });
    return list;
  });

  releasesCountLabel = computed<string>(() => {
    const s = this.releasesState();
    return s.kind === 'success' ? String(s.data.length) : '-';
  });

  blancetesCountLabel = computed<string>(() => {
    const s = this.blancetesState();
    return s.kind === 'success' ? String(s.data.length) : '-';
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.exercisesApi.list().subscribe({
      next: (data) => {
        this.exercises.set(data);
        const current = this.selectedExerciseId();
        const keep = current !== null ? data.find((e) => e.id === current) ?? null : null;
        const sel = keep ?? data.find((e) => e.selected === 1) ?? data[0] ?? null;
        if (sel) {
          this.selectedExerciseId.set(sel.id);
          this.loadForExercise(sel.id);
        } else {
          this.releasesState.set({ kind: 'success', data: [] });
        }
      },
      error: (err: unknown) => this.releasesState.set({ kind: 'error', message: this.messageOf(err) }),
    });
    this.loadBlancetes();
  }

  private loadBlancetes(): void {
    this.blancetesState.set({ kind: 'loading' });
    const rawCompanyId = this.companyCtx.activeCompany()?.id;
    const companyId = rawCompanyId !== undefined ? Number(rawCompanyId) : Number.NaN;
    this.blancetesApi.list(Number.isFinite(companyId) ? { idCompany: companyId } : {}).subscribe({
      next: (data) => this.blancetesState.set({ kind: 'success', data }),
      error: (err: unknown) => this.blancetesState.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  loadForExercise(id: number): void {
    this.releasesState.set({ kind: 'loading' });
    this.releasesApi.list({ idExercicie: id, page: 0, pageSize: 100 }).subscribe({
      next: (data) => this.releasesState.set({ kind: 'success', data }),
      error: (err: unknown) => this.releasesState.set({ kind: 'error', message: this.messageOf(err) }),
    });
  }

  onExercise(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const id = Number(target.value);
    if (!Number.isFinite(id)) return;
    this.selectedExerciseId.set(id);
    this.loadForExercise(id);
  }

  isDefinitive(b: Blancete): boolean { return isBlanceteDefinitive(b.stateLabel, b.idState); }
  diff(r: Release): number { return Number(r.totalDebit) - Number(r.totalCredit); }
  statusLabel(status: number): string {
    if (status === 1) return 'CONFIRMADO';
    if (status === 2) return 'CANCELADO';
    if (status === 3) return 'ANULADO';
    return 'RASCUNHO';
  }
  statusBadge(status: number): string {
    if (status === 1) return 'green';
    if (status === 2) return 'gray';
    if (status === 3) return 'red';
    return 'amber';
  }
  fmt(v: number | string): string {
    const n = typeof v === 'string' ? Number(v) : v;
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0) + ' Kz';
  }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    return 'Erro ao processar análise.';
  }
}
