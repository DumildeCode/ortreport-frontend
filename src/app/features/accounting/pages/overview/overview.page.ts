﻿import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { CompanyContextService } from '../../../../core/services/company-context.service';
import { ExercisesApiService } from '../../services/exercises-api.service';
import { ReleasesApiService } from '../../services/releases-api.service';
import { BlancetesApiService } from '../../services/blancetes-api.service';
import { AccountingContextBarComponent } from '../../components/accounting-context-bar/accounting-context-bar.component';
import type { Exercise } from '../../models/exercise.model';
import type { Release } from '../../models/release.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-accounting-overview-page',
  standalone: true,
  imports: [PageHeaderComponent, AccountingContextBarComponent, RouterLink],
  template: `
    <app-page-header title="Visão Geral" moduleLabel="Contabilidade" description="Visão consolidada da contabilidade" />

    <app-accounting-context-bar [exercise]="activeExercise()" [companyName]="companyName()">
      <a class="btn sm" routerLink="/accounting/exercicios">Exercícios</a>
      <a class="btn sm primary" routerLink="/accounting/lancamentos">Novo Movimento</a>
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
        <div class="value">{{ totalReleases() ?? '—' }}</div>
        <div class="delta neutral">{{ activeExerciseLabel() }}</div>
      </div>
      <div class="kpi g">
        <div class="icon"><i class="fa-solid fa-check-double"></i></div>
        <div class="label">Confirmados</div>
        <div class="value">{{ confirmedCount() ?? '—' }}</div>
      </div>
      <div class="kpi a">
        <div class="icon"><i class="fa-solid fa-pencil"></i></div>
        <div class="label">Rascunhos</div>
        <div class="value">{{ draftCount() ?? '—' }}</div>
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
              <div class="ai-icon" [class]="a.severity"><i class="fa-solid" [class.fa-pencil]="a.icon==='draft'" [class.fa-scale-unbalanced]="a.icon==='balance'" [class.fa-calendar]="a.icon==='exercise'"></i></div>
              <div><h4>{{ a.title }}</h4><p>{{ a.detail }}</p></div>
            </div>
          }
        }
      </div>
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-bolt"></i> Atalhos</h3></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
          <a class="btn" routerLink="/accounting/lancamentos"><i class="fa-solid fa-plus"></i> Novo Movimento</a>
          <a class="btn" routerLink="/accounting/lancamentos"><i class="fa-solid fa-list"></i> Consultar Movimentos</a>
          <a class="btn" routerLink="/accounting/plano"><i class="fa-solid fa-sitemap"></i> Plano de Contas</a>
          <a class="btn" routerLink="/accounting/balancetes"><i class="fa-solid fa-scale-balanced"></i> Balancete</a>
          <a class="btn" routerLink="/accounting/exercicios"><i class="fa-solid fa-calendar"></i> Exercício</a>
          <a class="btn" routerLink="/accounting/analise"><i class="fa-solid fa-chart-line"></i> Análise</a>
        </div>
        <p class="mini" style="margin-top:12px">Atalhos respeitam permissões — se não tiver ACCOUNTING_WRITE não verá Novo Movimento.</p>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-clock"></i> Últimos movimentos</h3><a class="btn sm" routerLink="/accounting/lancamentos">Ver todos</a></div>
      @if (releasesState().kind === 'loading') {
        <div class="skeleton sk-line" style="height:14px"></div><div class="skeleton sk-line" style="height:14px"></div>
      }
      @if (releasesState().kind === 'error') {
        <p class="mini" style="color:var(--red)">{{ releasesState().message! }}</p>
      }
      @if (releasesState().kind === 'success' && releasesState().data!.length === 0) {
        <p class="mini">Nenhum movimento encontrado.</p>
      }
      @if (releasesState().kind === 'success' && releasesState().data!.length > 0) {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nº</th><th>Data</th><th>Descrição</th><th>Estado</th></tr></thead>
            <tbody>
              @for (r of releasesState().data!.slice(0,5); track r.id) {
                <tr><td><b>{{ r.number }}</b></td><td>{{ r.documentDate }}</td><td>{{ r.description ?? '—' }}</td><td><span class="badge" [class]="r.status===1 ? 'green' : 'amber'">{{ r.status===1 ? 'CONFIRMADO' : 'RASCUNHO' }}</span></td></tr>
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
    if (s.kind !== 'success') return null;
    return s.data!.length;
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

  balanceteStateLabel = signal<string>('—');

  alerts = computed<readonly { readonly title: string; readonly detail: string; readonly severity: string; readonly icon: string }[]>(() => {
    const drafts = this.draftCount();
    const list: { title: string; detail: string; severity: string; icon: string }[] = [];
    if (drafts !== null && drafts > 0) {
      list.push({ title: 'Movimentos em rascunho', detail: `${drafts} movimentos aguardam confirmação.`, severity: 'amber', icon: 'draft' });
    }
    const ex = this.activeExercise();
    if (ex && ex.allowsReleases !== 1) {
      list.push({ title: 'Exercício bloqueado', detail: `Exercício ${ex.fiscalYear} não permite movimentos.`, severity: 'red', icon: 'exercise' });
    }
    return list;
  });

  ngOnInit(): void {
    this.reload();
  }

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
            error: (err: unknown) => this.releasesState.set({ kind: 'error', message: this.toMessage(err) }),
          });
        } else {
          this.releasesState.set({ kind: 'success', data: [] });
        }
      },
      error: (err: unknown) => this.exerciseState.set({ kind: 'error', message: this.toMessage(err) }),
    });
    this.blancetesApi.list().subscribe({
      next: (bl) => this.balanceteStateLabel.set(bl.length ? 'PROVISÓRIO' : '—'),
      error: () => this.balanceteStateLabel.set('—'),
    });
  }

  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string') return m;
    }
    return 'Erro ao carregar dados.';
  }
}
