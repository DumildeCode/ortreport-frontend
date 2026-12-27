import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { HasPermissionDirective } from '../../../core/directives/has-permission.directive';
import { AdministrationFacade } from '../facades/administration-facade.service';
import { UsersAdminApiService } from '../services/users-admin-api.service';
import { RolesApiService } from '../services/roles-api.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { AdminUser } from '../models/admin.model';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-admin-utilizadores-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule, HasPermissionDirective],
  template: `
    <app-page-header title="Utilizadores" moduleLabel="Administração" description="Gestão de utilizadores, funções por empresa e activação de contas" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-users"></i> Utilizadores ({{ filtered().length }})</h3>
        <button class="btn sm" type="button" (click)="facade.loadUsers()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
      </div>
      <div class="filter-bar">
        <div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Pesquisar por nome ou email..." [(ngModel)]="query" /></div>
        <span class="mini">Empresa: <b>{{ companyCtx.activeCompany()?.name ?? '—' }}</b> (id {{ companyId() }})</span>
      </div>
      @if (facade.users().loading) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (facade.users().error; as err) {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar os utilizadores</h4><p>{{ err.message }}</p>@if (err.status === 403) { <p class="mini">Não tem permissão para gerir utilizadores.</p> }</div>
          <button class="btn sm" type="button" (click)="facade.loadUsers()">Tentar novamente</button>
        </div>
      }
      @if (!facade.users().loading && !facade.users().error) {
        @if (filtered().length === 0) { <p class="mini" style="text-align:center; padding:18px">Nenhum utilizador encontrado.</p> }
        @else {
          <div class="table-wrap"><table>
            <thead><tr><th>ID</th><th>Nome</th><th>Email</th><th>Role</th><th></th></tr></thead>
            <tbody>
              @for (u of filtered(); track u.id) {
                <tr [style.background]="selected()?.id === u.id ? 'var(--blue-soft)' : ''" (click)="select(u)" class="clickable">
                  <td>{{ u.id }}</td><td><b>{{ u.name }}</b></td><td>{{ u.email }}</td>
                  <td><span class="badge blue">{{ u.role }}</span></td>
                  <td style="white-space:nowrap" (click)="$event.stopPropagation()">
                    <button *appHasPermission="'USER_MANAGE'" class="btn sm" type="button" (click)="activate(u.id)">Activar</button>
                    <button *appHasPermission="'USER_MANAGE'" class="btn sm danger" type="button" (click)="deactivate(u.id)">Desactivar</button>
                  </td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      }
      @if (mutationError()) { <p class="mini" style="color:var(--red); margin-top:8px">{{ mutationError()!.message }}</p> }
    </div>

    @if (selected(); as sel) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head"><h3><i class="fa-solid fa-user"></i> {{ sel.name }} · {{ sel.email }}</h3><button class="btn sm" type="button" (click)="selected.set(null)">Fechar</button></div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px">
          <button *appHasPermission="'USER_MANAGE'" class="btn sm" type="button" (click)="loadRoles(sel.id)">Ver roles</button>
          <button *appHasPermission="'USER_MANAGE'" class="btn sm" type="button" (click)="loadPermissions(sel.id)">Ver permissões efectivas</button>
        </div>
        @if (rolesLoading()) { <div class="skeleton sk-line"></div> }
        @if (userRoles().length > 0) {
          <p class="mini" style="font-weight:700">Roles em {{ companyCtx.activeCompany()?.name }}:</p>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin:6px 0">
            @for (r of userRoles(); track r.id) {
              <span class="badge blue">{{ r.name }} <button type="button" (click)="removeRole(sel.id, r.id)" style="margin-left:6px; border:none; background:transparent; cursor:pointer" title="Remover">×</button></span>
            }
          </div>
        }
        @if (userPermissions()) {
          <p class="mini" style="font-weight:700">Permissões efectivas ({{ userPermissions()!.permissions.length }}):</p>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px">
            @for (p of userPermissions()!.permissions; track p) { <span class="badge gray" style="font-size:10px">{{ p }}</span> }
          </div>
          <p class="mini" style="margin-top:6px; color:var(--muted)">Roles: {{ userPermissions()!.roles.join(', ') || '—' }}</p>
        }
        <div class="form-row" style="margin-top:12px">
          <div class="form-group"><label>Atribuir role (empresa {{ companyId() }})</label>
            <div style="display:flex; gap:8px">
              <select [(ngModel)]="assignRoleId">
                <option [ngValue]="null">— seleccionar —</option>
                @for (r of facade.roles().data ?? []; track r.id) { <option [ngValue]="r.id">{{ r.name }} ({{ r.id }})</option> }
              </select>
              <button *appHasPermission="'USER_MANAGE'" class="btn sm primary" type="button" (click)="assignRole(sel.id)" [disabled]="assignRoleId === null">Atribuir</button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class UtilizadoresPage implements OnInit {
  readonly facade = inject(AdministrationFacade);
  private readonly api = inject(UsersAdminApiService);
  private readonly rolesApi = inject(RolesApiService);
  readonly companyCtx = inject(CompanyContextService);
  query = '';
  selected = signal<AdminUser | null>(null);
  userRoles = signal<{ readonly id: number; readonly name: string }[]>([]);
  rolesLoading = signal<boolean>(false);
  userPermissions = signal<{ readonly roles: readonly string[]; readonly permissions: readonly string[] } | null>(null);
  assignRoleId: number | null = null;
  mutationError = signal<FrontendApiError | null>(null);

  companyId = computed<number>(() => {
    const raw = this.companyCtx.activeCompany()?.id ?? '1';
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) ? n : 1;
  });

  filtered = computed(() => {
    const data = this.facade.users().data ?? [];
    const q = this.query.toLowerCase().trim();
    if (!q) return data;
    return data.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  });

  ngOnInit(): void { this.facade.loadUsers(); this.facade.loadRoles(); }

  select(u: AdminUser): void { this.selected.set(u); this.userRoles.set([]); this.userPermissions.set(null); }

  activate(id: number): void {
    this.mutationError.set(null);
    this.api.activate(id).subscribe({ next: () => this.facade.loadUsers(), error: (e: unknown) => this.mutationError.set(parseApiError(e)) });
  }

  deactivate(id: number): void {
    const reason = prompt('Motivo da desactivação (opcional):') ?? undefined;
    this.mutationError.set(null);
    this.api.deactivate(id, reason || undefined).subscribe({ next: () => this.facade.loadUsers(), error: (e: unknown) => this.mutationError.set(parseApiError(e)) });
  }

  loadRoles(userId: number): void {
    this.rolesLoading.set(true);
    this.api.getRoles(userId, this.companyId()).subscribe({
      next: (roles) => { this.rolesLoading.set(false); this.userRoles.set(roles.map((r) => ({ id: r.id, name: r.name }))); },
      error: (e: unknown) => { this.rolesLoading.set(false); this.mutationError.set(parseApiError(e)); },
    });
  }

  loadPermissions(userId: number): void {
    this.api.getPermissions(userId, this.companyId()).subscribe({
      next: (v) => this.userPermissions.set({ roles: v.roles, permissions: v.permissions }),
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }

  assignRole(userId: number): void {
    if (this.assignRoleId === null) return;
    this.mutationError.set(null);
    this.api.assignRole(userId, this.companyId(), this.assignRoleId).subscribe({
      next: () => { this.assignRoleId = null; this.loadRoles(userId); },
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }

  removeRole(userId: number, roleId: number): void {
    if (!confirm('Remover role?')) return;
    this.api.removeRole(userId, this.companyId(), roleId).subscribe({
      next: () => this.loadRoles(userId),
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }
}
