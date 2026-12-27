import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { DashboardDataProvider } from './dashboard-data-provider';
import { HttpDashboardDataProvider } from './http-dashboard-data.provider';
import { MainDashboard, MainDashboardApi, isMainDashboardApi } from '../models/dashboard.model';
import { mapMainDashboardApi } from '../mappers/dashboard.mapper';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { FrontendApiError } from '../../../core/errors/api-error.types';
import { parseApiError } from '../../../core/errors/api-error.mapper';

type LoadState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'success'; readonly data: MainDashboard; readonly lastUpdated: string }
  | { readonly kind: 'error'; readonly error: FrontendApiError };

@Injectable({ providedIn: 'root' })
export class DashboardFacade {
  private readonly dataProvider: DashboardDataProvider = inject(HttpDashboardDataProvider);
  private readonly companyContext = inject(CompanyContextService);

  private readonly state = signal<LoadState>({ kind: 'idle' });
  private readonly refreshingSignal = signal<boolean>(false);
  private currentSub: Subscription | null = null;
  private generation = 0;

  readonly dashboard = computed<MainDashboard | null>(() => {
    const s = this.state();
    return s.kind === 'success' ? s.data : null;
  });

  readonly isLoading = computed<boolean>(() => this.state().kind === 'loading');
  readonly isRefreshing = computed<boolean>(() => this.refreshingSignal());
  readonly error = computed<FrontendApiError | null>(() => {
    const s = this.state();
    return s.kind === 'error' ? s.error : null;
  });
  readonly lastUpdated = computed<string | null>(() => {
    const s = this.state();
    return s.kind === 'success' ? s.lastUpdated : null;
  });

  constructor() {
    // Reage a troca de empresa — limpa estado e recarrega para nova empresa
    // Usa switch$ para detecção, mas também observa activeCompany via efeito
    this.companyContext.switch$.subscribe((evt) => {
      if (evt === 'start') {
        this.cancelObsoleteRequest();
        // Limpa dados da empresa anterior imediatamente (não mostrar stale)
        this.state.set({ kind: 'idle' });
      }
      if (evt === 'end') {
        void this.loadDashboard();
      }
    });
  }

  loadDashboard(): void {
    // Deduplicação: não disparar se já loading para mesma geração
    if (this.state().kind === 'loading' && !this.refreshingSignal()) return;
    this.cancelObsoleteRequest();
    this.generation += 1;
    const gen = this.generation;
    this.state.set({ kind: 'loading' });
    this.refreshingSignal.set(false);

    const sub = this.dataProvider.getMainDashboard().subscribe({
      next: (api: MainDashboardApi) => {
        if (gen !== this.generation) return; // stale response protection
        if (!isMainDashboardApi(api)) {
          const err = parseApiError(new Error('Não foi possível interpretar os dados. Tente novamente.'));
          this.state.set({ kind: 'error', error: err });
          return;
        }
        const mapped = mapMainDashboardApi(api);
        this.state.set({ kind: 'success', data: mapped, lastUpdated: new Date().toISOString() });
      },
      error: (err: unknown) => {
        if (gen !== this.generation) return;
        const fe = parseApiError(err);
        this.state.set({ kind: 'error', error: fe });
      },
    });
    this.currentSub = sub;
  }

  refresh(): void {
    // Evitar duplo clique produzir N requests
    if (this.isLoading() || this.isRefreshing()) return;
    this.cancelObsoleteRequest();
    this.generation += 1;
    const gen = this.generation;
    this.refreshingSignal.set(true);
    // Manter dados antigos visíveis durante refresh (não limpar para loading)
    const sub = this.dataProvider.getMainDashboard().subscribe({
      next: (api: MainDashboardApi) => {
        if (gen !== this.generation) return;
        if (!isMainDashboardApi(api)) {
          const err = parseApiError(new Error('Não foi possível interpretar os dados. Tente novamente.'));
          this.state.set({ kind: 'error', error: err });
          this.refreshingSignal.set(false);
          return;
        }
        const mapped = mapMainDashboardApi(api);
        this.state.set({ kind: 'success', data: mapped, lastUpdated: new Date().toISOString() });
        this.refreshingSignal.set(false);
      },
      error: (err: unknown) => {
        if (gen !== this.generation) return;
        const fe = parseApiError(err);
        this.state.set({ kind: 'error', error: fe });
        this.refreshingSignal.set(false);
      },
    });
    this.currentSub = sub;
  }

  clear(): void {
    this.cancelObsoleteRequest();
    this.state.set({ kind: 'idle' });
    this.refreshingSignal.set(false);
  }

  private cancelObsoleteRequest(): void {
    if (this.currentSub) {
      this.currentSub.unsubscribe();
      this.currentSub = null;
    }
  }
}
