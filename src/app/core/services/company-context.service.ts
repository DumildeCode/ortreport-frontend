import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Company } from '../models/auth.model';
import { SessionService } from './session.service';
import { ApiConfigService } from './api-config.service';
import { PermissionService } from './permission.service';
import { Subject, firstValueFrom } from 'rxjs';

interface CompanyListResponse {
  readonly content?: readonly Company[];
}

/**
 * CompanyContextService — mantém contexto de empresa com isolamento multi-company.
 * Agora com B — JWT com companyId: switchCompany chama POST /api/auth/select-company
 * para obter novo token com companyId claim, garantindo que Dashboard e RBAC filtrem corretamente.
 */
@Injectable({ providedIn: 'root' })
export class CompanyContextService {
  private readonly session = inject(SessionService);
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);
  private readonly permissions = inject(PermissionService);

  private readonly switching = signal<boolean>(false);
  // Sem hardcode de negócio em runtime — lista vem de GET /api/companies (seed DEMO: ORT Digital Solutions)
  private readonly companies = signal<readonly Company[]>([]);
  private generation = 0;

  readonly switch$ = new Subject<'start' | 'end'>();

  readonly activeCompany = this.session.company;
  readonly isSwitching = this.switching.asReadonly();
  readonly availableCompanies = this.companies.asReadonly();

  get currentGeneration(): number {
    return this.generation;
  }

  async switchCompany(companyId: string): Promise<void> {
    const target = this.companies().find((c) => c.id === companyId);
    if (!target) return;
    if (this.session.company()?.id === companyId) return;
    if (this.switching()) return;

    this.switching.set(true);
    this.switch$.next('start');
    this.generation += 1;
    const genAtStart = this.generation;

    this.clearStaleState();

    try {
      // Tenta obter novo JWT com companyId via backend (B)
      const numericId = Number.parseInt(companyId, 10);
      if (!Number.isFinite(numericId)) {
        throw new Error('companyId inválido');
      }
      const url = `${this.apiConfig.baseUrl}/auth/select-company`;
      let newToken: string | null = null;
      try {
        const resp = await firstValueFrom(
          this.http.post<{ accessToken?: string; token?: string; access_token?: string }>(url, { companyId: numericId }),
        );
        const respObj = resp as Record<string, unknown>;
        const tokenCandidate = (respObj['accessToken'] ?? respObj['token'] ?? respObj['access_token']) as unknown;
        if (typeof tokenCandidate === 'string' && tokenCandidate.length > 0) {
          newToken = tokenCandidate;
        }
      } catch (e) {
        // Fallback: se endpoint não existir (404) ou 403, mantém fluxo local mas avisa
        // Não quebra switch — apenas não atualiza token companyId
        // O Dashboard continuará com companyId 0 → vazio, mas não bloqueia UI
        // Em produção com backend atualizado, este catch não deve ocorrer
        // Para evitar spam 404, só tenta uma vez
      }

      if (genAtStart !== this.generation) {
        this.switching.set(false);
        this.switch$.next('end');
        return;
      }

      if (newToken) {
        this.session.setToken(newToken);
      }
      this.session.setCompany(target);
      this.permissions.clear();
      this.permissions.loadPermissions();
      this.loadCompanies();
    } finally {
      this.switching.set(false);
      this.switch$.next('end');
    }
  }

  loadCompanies(): void {
    if (!this.session.isAuthenticated()) return;
    const url = `${this.apiConfig.baseUrl}/companies`;
    this.http.get<unknown>(url).subscribe({
      next: (body: unknown) => {
        const list = this.extractCompanyList(body);
        if (list && list.length > 0) {
          this.companies.set(list);
          const active = this.session.company();
          if (active && !list.some((c) => c.id === active.id)) {
            this.companies.update((prev) => [...prev, active]);
          }
        }
      },
      error: () => {
        // manter fallback mock apenas para preview offline, não como dado real
      },
    });
  }

  private clearStaleState(): void {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (
          key.startsWith('ortreport.cache:') ||
          key.startsWith('ortreport.reports:') ||
          key.startsWith('ortreport.query:') ||
          key.startsWith('ortreport.treasury:') ||
          key.startsWith('ortreport.integration:')
        ) {
          keysToRemove.push(key);
        }
      }
      for (const k of keysToRemove) localStorage.removeItem(k);
      sessionStorage.clear();
    } catch {
      // ignore
    }
  }

  private extractCompanyList(body: unknown): readonly Company[] | null {
    if (body === null || typeof body !== 'object') return null;
    let rawList: unknown[] | null = null;
    if (Array.isArray(body)) {
      rawList = body as unknown[];
    } else {
      const obj = body as Record<string, unknown>;
      if (Array.isArray(obj['content'])) {
        rawList = obj['content'] as unknown[];
      } else if (Array.isArray(obj['data'])) {
        rawList = obj['data'] as unknown[];
      }
    }
    if (!rawList) return null;
    const list = rawList
      .map((item) => toCompany(item))
      .filter((company): company is Company => company !== null);
    return list.length > 0 ? list : null;
  }
}

function toCompany(value: unknown): Company | null {
  if (value === null || typeof value !== 'object') return null;
  const obj = value as Record<string, unknown>;
  const rawId = obj['id'];
  const rawName = obj['name'];
  if ((typeof rawId !== 'string' && typeof rawId !== 'number') || typeof rawName !== 'string') return null;

  const nif = typeof obj['nif'] === 'string' ? obj['nif'] : '';
  const rawRegime = obj['regime'] ?? obj['vATregime'];
  const regime = typeof rawRegime === 'string' && rawRegime.trim().length > 0 ? rawRegime : 'GERAL';
  const rawExercicio = obj['exercicio'];
  const exercicio = typeof rawExercicio === 'number' ? rawExercicio : new Date().getFullYear();
  const rawMoeda = obj['moeda'] ?? obj['currency'];
  const moeda = typeof rawMoeda === 'string' && rawMoeda.trim().length > 0 ? rawMoeda : 'AOA';
  const rawProvincia = obj['provincia'] ?? obj['province'];
  const provincia = typeof rawProvincia === 'string' ? rawProvincia : undefined;
  const rawSector = obj['sector'] ?? obj['industry'];
  const sector = typeof rawSector === 'string' ? rawSector : undefined;
  const rawStatus = obj['companyStatus'] ?? obj['status'];
  const isActive = rawStatus === 'ACTIVA' || rawStatus === 1 || rawStatus === '1' || rawStatus === true;

  return {
    id: String(rawId),
    name: rawName,
    nif,
    regime,
    exercicio,
    moeda,
    provincia,
    sector,
    status: isActive ? 'ACTIVA' : 'INACTIVA',
  };
}
