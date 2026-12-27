import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { CompaniesApiService } from '../services/companies-api.service';
import { UsersAdminApiService } from '../services/users-admin-api.service';
import { RolesApiService } from '../services/roles-api.service';
import { PermissionsApiService } from '../services/permissions-api.service';
import { AuditApiService } from '../services/audit-api.service';
import { SessionsApiService } from '../services/sessions-api.service';
import { AdminCompany, AdminUser, AdminRole, PermissionCatalogEntry, AuditLogEntry, SessionEntry } from '../models/admin.model';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { FrontendApiError } from '../../../core/errors/api-error.types';
import { parseApiError } from '../../../core/errors/api-error.mapper';

export interface AdminListState<T> {
  readonly data: readonly T[] | null;
  readonly loading: boolean;
  readonly error: FrontendApiError | null;
}

function idleState<T>(): AdminListState<T> {
  return { data: null, loading: false, error: null };
}

@Injectable({ providedIn: 'root' })
export class AdministrationFacade {
  private readonly companiesApi = inject(CompaniesApiService);
  private readonly usersApi = inject(UsersAdminApiService);
  private readonly rolesApi = inject(RolesApiService);
  private readonly permissionsApi = inject(PermissionsApiService);
  private readonly auditApi = inject(AuditApiService);
  private readonly sessionsApi = inject(SessionsApiService);
  private readonly companyCtx = inject(CompanyContextService);

  private readonly companiesState = signal<AdminListState<AdminCompany>>(idleState());
  private readonly usersState = signal<AdminListState<AdminUser>>(idleState());
  private readonly rolesState = signal<AdminListState<AdminRole>>(idleState());
  private readonly permissionsState = signal<AdminListState<PermissionCatalogEntry>>(idleState());
  private readonly auditState = signal<AdminListState<AuditLogEntry>>(idleState());
  private readonly sessionsState = signal<AdminListState<SessionEntry>>(idleState());

  readonly companies = computed(() => this.companiesState());
  readonly users = computed(() => this.usersState());
  readonly roles = computed(() => this.rolesState());
  readonly permissions = computed(() => this.permissionsState());
  readonly audit = computed(() => this.auditState());
  readonly sessions = computed(() => this.sessionsState());

  private subs: Subscription[] = [];
  private generation = 0;

  constructor() {
    this.companyCtx.switch$.subscribe((evt) => {
      if (evt === 'start') {
        this.cancelAll();
        this.generation += 1;
        this.companiesState.set(idleState());
        this.usersState.set(idleState());
        this.rolesState.set(idleState());
        this.auditState.set(idleState());
        this.sessionsState.set(idleState());
      }
      if (evt === 'end') {
        void this.loadAll();
      }
    });
  }

  loadAll(): void {
    this.loadCompanies();
    this.loadUsers();
    this.loadRoles();
    this.loadPermissions();
    this.loadAudit();
  }

  loadCompanies(): void {
    const gen = this.generation;
    this.companiesState.set({ data: null, loading: true, error: null });
    const sub = this.companiesApi.list().subscribe({
      next: (data) => { if (gen === this.generation) this.companiesState.set({ data, loading: false, error: null }); },
      error: (e: unknown) => { if (gen === this.generation) this.companiesState.set({ data: null, loading: false, error: parseApiError(e) }); },
    });
    this.subs.push(sub);
  }

  loadUsers(): void {
    const gen = this.generation;
    this.usersState.set({ data: null, loading: true, error: null });
    const sub = this.usersApi.list().subscribe({
      next: (data) => { if (gen === this.generation) this.usersState.set({ data, loading: false, error: null }); },
      error: (e: unknown) => { if (gen === this.generation) this.usersState.set({ data: null, loading: false, error: parseApiError(e) }); },
    });
    this.subs.push(sub);
  }

  loadRoles(): void {
    const gen = this.generation;
    this.rolesState.set({ data: null, loading: true, error: null });
    const sub = this.rolesApi.list().subscribe({
      next: (data) => { if (gen === this.generation) this.rolesState.set({ data, loading: false, error: null }); },
      error: (e: unknown) => { if (gen === this.generation) this.rolesState.set({ data: null, loading: false, error: parseApiError(e) }); },
    });
    this.subs.push(sub);
  }

  loadPermissions(): void {
    const gen = this.generation;
    this.permissionsState.set({ data: null, loading: true, error: null });
    const sub = this.permissionsApi.list().subscribe({
      next: (data) => { if (gen === this.generation) this.permissionsState.set({ data, loading: false, error: null }); },
      error: (e: unknown) => { if (gen === this.generation) this.permissionsState.set({ data: null, loading: false, error: parseApiError(e) }); },
    });
    this.subs.push(sub);
  }

  loadAudit(page = 0, pageSize = 20): void {
    const gen = this.generation;
    this.auditState.set({ data: null, loading: true, error: null });
    const sub = this.auditApi.list(page, pageSize).subscribe({
      next: (data) => { if (gen === this.generation) this.auditState.set({ data, loading: false, error: null }); },
      error: (e: unknown) => { if (gen === this.generation) this.auditState.set({ data: null, loading: false, error: parseApiError(e) }); },
    });
    this.subs.push(sub);
  }

  loadMySessions(): void {
    const gen = this.generation;
    this.sessionsState.set({ data: null, loading: true, error: null });
    const sub = this.sessionsApi.mySessions().subscribe({
      next: (data) => { if (gen === this.generation) this.sessionsState.set({ data, loading: false, error: null }); },
      error: (e: unknown) => { if (gen === this.generation) this.sessionsState.set({ data: null, loading: false, error: parseApiError(e) }); },
    });
    this.subs.push(sub);
  }

  loadSessionsByUser(userId: number): void {
    const gen = this.generation;
    this.sessionsState.set({ data: null, loading: true, error: null });
    const sub = this.sessionsApi.byUser(userId).subscribe({
      next: (data) => { if (gen === this.generation) this.sessionsState.set({ data, loading: false, error: null }); },
      error: (e: unknown) => { if (gen === this.generation) this.sessionsState.set({ data: null, loading: false, error: parseApiError(e) }); },
    });
    this.subs.push(sub);
  }

  private cancelAll(): void {
    for (const s of this.subs) s.unsubscribe();
    this.subs = [];
  }
}
