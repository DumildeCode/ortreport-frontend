import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { Permission, ROLE_PERMISSIONS, isPermission } from '../models/permission.model';
import { SessionService } from './session.service';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly session = inject(SessionService);
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  private readonly overridePermissions = signal<readonly Permission[] | null>(null);
  private readonly loadedPermissions = signal<readonly Permission[] | null>(null);
  private readonly loadingSignal = signal<boolean>(false);

  readonly isLoading = this.loadingSignal.asReadonly();

  readonly permissions = computed<readonly Permission[]>(() => {
    const override = this.overridePermissions();
    if (override !== null) return override;
    const loaded = this.loadedPermissions();
    if (loaded !== null) return loaded;
    const user = this.session.user();
    if (!user) return [];
    return ROLE_PERMISSIONS[user.role] ?? [];
  });

  hasPermission(permission: Permission): boolean {
    return this.permissions().includes(permission);
  }

  hasAnyPermission(perms: readonly Permission[]): boolean {
    if (perms.length === 0) return true;
    const mine = this.permissions();
    return perms.some((p) => mine.includes(p));
  }

  hasAllPermissions(perms: readonly Permission[]): boolean {
    if (perms.length === 0) return true;
    const mine = this.permissions();
    return perms.every((p) => mine.includes(p));
  }

  canAccessModule(required: Permission | undefined): boolean {
    if (!required) return true;
    return this.hasPermission(required);
  }

  setOverride(perms: readonly Permission[] | null): void {
    this.overridePermissions.set(perms);
  }

  clear(): void {
    this.loadedPermissions.set(null);
    this.overridePermissions.set(null);
    try {
      localStorage.removeItem('ortreport.permissions');
    } catch {
      // ignore
    }
  }

  /**
   * Carrega permissões efectivas do backend.
   * Caminho feliz: GET /api/users/{id}/permissions?companyId=...
   * Quando user.id não é numérico (JWT sem claim userId → fallback "U-email"),
   * busca id real via GET /api/users/me antes.
   * Se token não contém companyId claim (backend actual gera só email/role),
   * o checkCompanyAccess do backend falhará com 403 → evitar chamada e usar fallback ROLE.
   * Falha silenciosa mantém ROLE_PERMISSIONS e/ou cache.
   */
  loadPermissions(): void {
    const user = this.session.user();
    const company = this.session.company();
    const token = this.session.token();
    if (!user || !token) {
      this.loadedPermissions.set(null);
      return;
    }
    if (!company) {
      const cached = this.restoreCached();
      if (cached) this.loadedPermissions.set(cached);
      return;
    }
    // Se token não tem companyId claim, backend checkCompanyAccess falhará → usar fallback sem HTTP
    const tokenCompanyId = this.getCompanyIdFromToken(token);
    if (tokenCompanyId === null || tokenCompanyId === 0) {
      const cached = this.restoreCached();
      if (cached) this.loadedPermissions.set(cached);
      // Não fazer request que resultaria em 403 previsível
      return;
    }
    // Evitar chamadas paralelas
    if (this.loadingSignal()) return;

    const candidateId = this.extractNumericUserId(user.id);
    if (candidateId !== null) {
      this.fetchPermissions(candidateId, company.id);
      return;
    }
    // id não numérico → resolver via /api/users/me
    this.loadingSignal.set(true);
    const meUrl = `${this.apiConfig.baseUrl}/users/me`;
    this.http.get<unknown>(meUrl).pipe(
      map((body: unknown): string | null => {
        if (body === null || typeof body !== 'object') return null;
        const obj = body as Record<string, unknown>;
        const idRaw = obj['id'];
        if (typeof idRaw === 'number') return String(idRaw);
        if (typeof idRaw === 'string' && /^\d+$/.test(idRaw.trim())) return idRaw.trim();
        // Algumas APIs retornam id dentro de data
        const data = obj['data'];
        if (data !== null && typeof data === 'object') {
          const d = data as Record<string, unknown>;
          const did = d['id'];
          if (typeof did === 'number') return String(did);
          if (typeof did === 'string' && /^\d+$/.test(did.trim())) return did.trim();
        }
        return null;
      }),
      catchError(() => of(null)),
    ).subscribe({
      next: (resolvedId) => {
        if (resolvedId !== null) {
          this.fetchPermissions(resolvedId, company.id);
        } else {
          // Não conseguiu resolver id → manter fallback ROLE_PERMISSIONS silenciosamente
          this.loadingSignal.set(false);
          const cached = this.restoreCached();
          if (cached) this.loadedPermissions.set(cached);
        }
      },
      error: () => {
        this.loadingSignal.set(false);
      },
    });
  }

  private getCompanyIdFromToken(token: string): number | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const json = atob(padded);
      const parsed: unknown = JSON.parse(json);
      if (parsed === null || typeof parsed !== 'object') return null;
      const obj = parsed as Record<string, unknown>;
      const cid = obj['companyId'] ?? obj['company_id'] ?? obj['company_id'] ?? obj['cid'];
      if (typeof cid === 'number') return cid;
      if (typeof cid === 'string' && /^\d+$/.test(cid.trim())) return parseInt(cid.trim(), 10);
      return null;
    } catch {
      return null;
    }
  }

  private fetchPermissions(numericUserId: string, companyId: string): void {
    this.loadingSignal.set(true);
    const url = `${this.apiConfig.baseUrl}/users/${encodeURIComponent(numericUserId)}/permissions?companyId=${encodeURIComponent(companyId)}`;
    this.http.get<unknown>(url).pipe(
      map((body: unknown): readonly Permission[] | null => {
        if (body === null || typeof body !== 'object') return null;
        const obj = body as Record<string, unknown>;
        const permsRaw = obj['permissions'];
        if (Array.isArray(permsRaw)) {
          const filtered = permsRaw.filter((p): p is string => typeof p === 'string' && isPermission(p)) as Permission[];
          return filtered;
        }
        if (Array.isArray(body)) {
          const arr = body as unknown[];
          const filtered = arr.filter((p): p is string => typeof p === 'string' && isPermission(p)) as Permission[];
          return filtered.length > 0 ? filtered : null;
        }
        return null;
      }),
      catchError(() => {
        const cached = this.restoreCached();
        if (cached) return of(cached);
        return of(null);
      }),
    ).subscribe({
      next: (perms) => {
        this.loadingSignal.set(false);
        if (perms && perms.length > 0) {
          this.loadedPermissions.set(perms);
          this.cachePermissions(perms);
        } else {
          const cached = this.restoreCached();
          if (cached) this.loadedPermissions.set(cached);
          else this.loadedPermissions.set(null);
        }
      },
      error: () => {
        this.loadingSignal.set(false);
      },
    });
  }

  private extractNumericUserId(rawId: string): string | null {
    const trimmed = rawId.trim();
    if (/^\d+$/.test(trimmed)) return trimmed;
    // Tentar extrair dígitos de formatos tipo "U-001" → "001" → "1"
    const digits = trimmed.replace(/[^0-9]/g, '');
    if (digits.length > 0 && /^\d+$/.test(digits)) {
      // Remover zeros à esquerda mas manter pelo menos "0"
      const normalized = String(parseInt(digits, 10));
      return normalized;
    }
    // Caso contenha email (ex: "U-admin@admin.ao") → não é numérico, requer fetch /me
    return null;
  }

  private cachePermissions(perms: readonly Permission[]): void {
    try {
      localStorage.setItem('ortreport.permissions', JSON.stringify(perms));
    } catch {
      // ignore
    }
  }

  private restoreCached(): readonly Permission[] | null {
    try {
      const raw = localStorage.getItem('ortreport.permissions');
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      const filtered = (parsed as unknown[]).filter((p): p is string => typeof p === 'string' && isPermission(p)) as Permission[];
      return filtered.length > 0 ? filtered : null;
    } catch {
      return null;
    }
  }
}
