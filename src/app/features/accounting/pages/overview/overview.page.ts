import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { CompanyContextService } from '../../../../core/services/company-context.service';
import { ExercisesApiService } from '../../services/exercises-api.service';
import { ReleasesApiService } from '../../services/releases-api.service';
import { BlancetesApiService } from '../../services/blancetes-api.service';
import { AccountingContextBarComponent } from '../../components/accounting-context-bar/accounting-context-bar.component';
import { parseApiError } from '../../../../core/errors/api-error.mapper';
import type { Exercise } from '../../models/exercise.model';
import type { Release } from '../../models/release.model';
import type { Blancete } from '../../models/blancete.model';
import { isBlanceteDefinitive } from '../../models/blancete.model';

type LoadState<T> =
  | { readonly kind: 'loading'; readonly data?: T; readonly message?: string }
  | { readonly kind: 'success'; readonly data: T; readonly message?: string }
  | { readonly kind: 'error'; readonly message: string; readonly data?: T };

interface OverviewAlert {
  readonly title: string;
  readonly detail: string;
  readonly severity: string;
  readonly icon: string;
}

@Component({
  selector: 'app-accounting-overview-page',
  standalone: true,
  imports: [PageHeaderComponent, AccountingContextBarComponent, RouterLink],
  template: `
    <app-page-header title="Visão Geral" moduleLabel="Contabilidade" description="Visão consolidada da contabilidade" />

    <app-accounting-context-bar [exercise]="activeExercise()" [companyName]="companyName()">
      <a class="btn sm" routerLink="/accounting/exercicios">Exercícios</a>
      <a class="btn sm primary" routerLink="/accounting/movimentos/new">Novo Movimento</a>
    </app-accounting-context-bar>

    @if (exerciseState().kind === 'loading') {
      <div class="kpis">
        @for (i of [1,2,3,4]; track i) {
          <div class="kpi"><div class="skeleton sk-line" style="height:16px; width:60%"></div><div class="skeleton sk-line" style="height:22px; width:40%"></div></div>
        }
      </div>
    }
    @if (exerciseState().kind === 'error') {
      <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
        <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div><h4>Não foi possível carregar a contabilidade</h4><p>{{ exerciseState().message! }}</p></div>
        <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
      </div>
    }

    <div class="kpis">
      <div class="kpi">
        <div class="icon"><i class="fa-solid fa-pen-to-square"></i></div>
        <div class="label">Total de movimentos</div>
        <div class="value">{{ totalReleases() ?? '-' }}</div>
        <div class="delta neutral">{{ activeExerciseLabel() }}</div>
      </div>
      <div class="kpi g">
        <div class="icon"><i class="fa-solid fa-check-double"></i></div>
        <div class="label">Confirmados</div>
        <div class="value">{{ confirmedCount() ?? '-' }}</div>
      </div>
      <div class="kpi a">
        <div class="icon"><i class="fa-solid fa-pencil"></i></div>
        <div class="label">Rascunhos</div>
        <div class="value">{{ draftCount() ?? '-' }}</div>
      </div>
      <div class="kpi r">
        <div class="icon"><i class="fa-solid fa-scale-balanced"></i></div>
        <div class="label">Balancete actual</div>
        <div class="value">{{ balanceteStateLabel() }}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-triangle-exclamation"></i> Alertas</h3></div>
        @if (alerts().length === 0) {
          <div style="text-align:center; padding:18px"><p class="mini">Sem alertas críticos. Contabilidade equilibrada.</p></div>
        } @else {
          @for (a of alerts(); track a.title) {
            <div class="alert-item" style="margin-bottom:8px">
              <div class="ai-icon" [class]="a.severity"><i class="fa-solid" [class.fa-pencil]="a.icon === 'draft'" [class.fa-scale-unbalanced]="a.icon === 'balance'" [class.fa-calendar]="a.icon === 'exercise'"></i></div>
              <div><h4>{{ a.title }}</h4><p>{{ a.detail }}</p></div>
            </div>
          }
        }
      </div>
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-bolt"></i> Atalhos</h3></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
          <a class="btn" routerLink="/accounting/movimentos/new"><i class="fa-solid fa-plus"></i> Novo Movimento</a>
          <a class="btn" routerLink="/accounting/movimentos"><i class="fa-solid fa-list"></i> Movimentos</a>
          <a class="btn" routerLink="/accounting/plano"><i class="fa-solid fa-sitemap"></i> Plano de Contas</a>
          <a class="btn" routerLink="/accounting/contas"><i class="fa-solid fa-table-list"></i> Contas</a>
          <a class="btn" routerLink="/accounting/exercicios"><i class="fa-solid fa-calendar"></i> Exercícios</a>
          <a class="btn" routerLink="/accounting/diarios"><i class="fa-solid fa-book-open"></i> Diários</a>
          <a class="btn" routerLink="/accounting/tipos-documento"><i class="fa-solid fa-file-lines"></i> Tipos de Documento</a>
          <a class="btn" routerLink="/accounting/tipos-lancamento"><i class="fa-solid fa-tags"></i> Tipos de Lançamento</a>
          <a class="btn" routerLink="/accounting/moedas"><i class="fa-solid fa-coins"></i> Moedas</a>
          <a class="btn" routerLink="/accounting/balancetes"><i class="fa-solid fa-scale-balanced"></i> Balancetes</a>
          <a class="btn" routerLink="/accounting/analise"><i class="fa-solid fa-chart-line"></i> Análise / Equilíbrio</a>
        </div>
        <p class="mini" style="margin-top:12px">Os atalhos de criação respeitam as permissões do utilizador (ACCOUNTING_WRITE).</p>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-clock"></i> Últimos movimentos</h3><a class="btn sm" routerLink="/accounting/movimentos">Ver todos</a></div>
      @if (releasesState().kind === 'loading') {
        <div class="skeleton sk-line" style="height:14px"></div><div class="skeleton sk-line" style="height:14px"></div>
      }
      @if (releasesState().kind === 'error') {
        <p class="mini" style="color:var(--red)">{{ releasesState().message! }}</p>
      }
      @if (releasesState().kind === 'success' && releasesState().data!.length === 0) {
        <p class="mini">Nenhum movimento encontrado. Use <b>Novo Movimento</b> para registar o primeiro lançamento.</p>
      }
      @if (releasesState().kind === 'success' && releasesState().data!.length > 0) {
        <div class="table-wrap">
          <table>
            <thead><tr><th>N.º</th><th>Data</th><th>Descrição</th><th>Estado</th></tr></thead>
            <tbody>
              @for (r of releasesState().data!.slice(0, 5); track r.id) {
                <tr><td><b>{{ r.number }}</b></td><td>{{ r.documentDate }}</td><td>{{ r.description ?? '-' }}</td><td><span class="badge" [class]="releaseBadge(r.status)">{{ releaseLabel(r.status) }}</span></td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class OverviewPage implements OnInit {
  private readonly exercisesApi = inject(ExercisesApiService);
  private readonly releasesApi = inject(ReleasesApiService);
  private readonly blancetesApi = inject(BlancetesApiService);
  private readonly companyCtx = inject(CompanyContextService);

  exerciseState = signal<LoadState<readonly Exercise[]>>({ kind: 'loading' });
  releasesState = signal<LoadState<readonly Release[]>>({ kind: 'loading' });
  blancetes = signal<readonly Blancete[]>([]);

  activeExercise = computed<Exercise | null>(() => {
    const s = this.exerciseState();
    if (s.kind !== 'success') return null;
    const selected = s.data.find((e) => e.selected === 1);
    if (selected) return selected;
    return s.data[0] ?? null;
  });

  companyName = computed<string | null>(() => this.companyCtx.activeCompany()?.name ?? null);

  activeExerciseLabel = computed<string>(() => {
    const ex = this.activeExercise();
    if (!ex) return 'sem exercício';
    return `exercício ${ex.fiscalYear}`;
  });

  totalReleases = computed<number | null>(() => {
    const s = this.releasesState();
    return s.kind === 'success' ? s.data.length : null;
  });

  confirmedCount = computed<number | null>(() => {
    const s = this.releasesState();
    if (s.kind !== 'success') return null;
    return s.data.filter((r) => r.status === 1).length;
  });

  draftCount = computed<number | null>(() => {
    const s = this.releasesState();
    if (s.kind !== 'success') return null;
    return s.data.filter((r) => r.status === 0).length;
  });

  balanceteStateLabel = computed<string>(() => {
    const list = this.blancetes();
    if (list.length === 0) return '-';
    const latest = list[0];
    return isBlanceteDefinitive(latest.stateLabel, latest.idState) ? 'DEFINITIVO' : 'PROVISÓRIO';
  });

  alerts = computed<readonly OverviewAlert[]>(() => {
    const drafts = this.draftCount();
    const list: OverviewAlert[] = [];
    if (drafts !== null && drafts > 0) {
      list.push({ title: 'Movimentos em rascunho', detail: `${drafts} movimentos aguardam confirmação.`, severity: 'amber', icon: 'draft' });
    }
    const ex = this.activeExercise();
    if (ex && ex.allowsReleases !== 1) {
      list.push({ title: 'Exercício bloqueado', detail: `Exercício ${ex.fiscalYear} não permite movimentos.`, severity: 'red', icon: 'exercise' });
    }
    return list;
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.exerciseState.set({ kind: 'loading' });
    this.releasesState.set({ kind: 'loading' });
    this.exercisesApi.list().subscribe({
      next: (data) => {
        this.exerciseState.set({ kind: 'success', data });
        const active = data.find((e) => e.selected === 1) ?? data[0];
        if (active) {
          this.releasesApi.list({ idExercicie: active.id, page: 0, pageSize: 20 }).subscribe({
            next: (releases) => this.releasesState.set({ kind: 'success', data: releases }),
            error: (err: unknown) => this.releasesState.set({ kind: 'error', message: this.messageOf(err) }),
          });
        } else {
          this.releasesState.set({ kind: 'success', data: [] });
        }
      },
      error: (err: unknown) => this.exerciseState.set({ kind: 'error', message: this.messageOf(err) }),
    });
    const rawCompanyId = this.companyCtx.activeCompany()?.id;
    const companyId = rawCompanyId !== undefined ? Number(rawCompanyId) : Number.NaN;
    this.blancetesApi.list(Number.isFinite(companyId) ? { idCompany: companyId } : {}).subscribe({
      next: (bl) => this.blancetes.set(bl),
      error: () => this.blancetes.set([]),
    });
  }

  releaseLabel(status: number): string {
    if (status === 1) return 'CONFIRMADO';
    if (status === 2) return 'CANCELADO';
    if (status === 3) return 'ANULADO';
    return 'RASCUNHO';
  }

  releaseBadge(status: number): string {
    if (status === 1) return 'green';
    if (status === 2) return 'gray';
    if (status === 3) return 'red';
    return 'amber';
  }

  private messageOf(err: unknown): string {
    const parsed = parseApiError(err);
    if (parsed.message) return parsed.message;
    return 'Erro ao carregar dados.';
  }
}
