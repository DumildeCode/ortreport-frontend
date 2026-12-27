import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { HasPermissionDirective } from '../../../core/directives/has-permission.directive';
import { AdministrationFacade } from '../facades/administration-facade.service';
import { RolesApiService } from '../services/roles-api.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { PermissionCatalogEntry } from '../models/admin.model';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-admin-roles-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule, HasPermissionDirective],
  template: `
    <app-page-header title="Roles" moduleLabel="Administração" description="Funções por empresa e respectivas permissões" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-user-shield"></i> Roles ({{ filtered().length }})</h3>
        <div style="display:flex; gap:8px">
          <button class="btn sm" type="button" (click)="facade.loadRoles()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          <button *appHasPermission="'ROLE_MANAGE'" class="btn sm primary" type="button" (click)="showCreate = true"><i class="fa-solid fa-plus"></i> Novo Role</button>
        </div>
      </div>
      <div class="filter-bar"><div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Pesquisar..." [(ngModel)]="query" /></div></div>
      @if (facade.roles().loading) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (facade.roles().error; as err) {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar as funções</h4><p>{{ err.message }}</p></div>
          <button class="btn sm" type="button" (click)="facade.loadRoles()">Tentar novamente</button>
        </div>
      }
      @if (!facade.roles().loading && !facade.roles().error) {
        @if (filtered().length === 0) { <p class="mini" style="text-align:center; padding:18px">Nenhuma função. Crie uma nova função.</p> }
        @else {
          <div class="table-wrap"><table>
            <thead><tr><th>ID</th><th>Nome</th><th>Descrição</th><th>Sistema</th><th>Permissões</th><th></th></tr></thead>
            <tbody>
              @for (r of filtered(); track r.id) {
                <tr [style.background]="selectedId() === r.id ? 'var(--blue-soft)' : ''" (click)="select(r.id)" class="clickable">
                  <td>{{ r.id }}</td><td><b>{{ r.name }}</b><div class="mini">empresa {{ r.companyId ?? 'global' }}</div></td>
                  <td>{{ r.description ?? '—' }}</td>
                  <td>@if (r.isSystemRole === 1) { <span class="badge gray">Sistema</span> } @else { <span class="mini">—</span> }</td>
                  <td>{{ r.permissions.length }}</td>
                  <td><button *appHasPermission="'ROLE_MANAGE'" class="btn sm" type="button" (click)="$event.stopPropagation(); startRename(r.id, r.name)">Renomear</button></td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      }
      @if (mutationError()) { <p class="mini" style="color:var(--red); margin-top:8px">{{ mutationError()!.message }}</p> }
    </div>

    @if (selectedId() !== null) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head"><h3><i class="fa-solid fa-key"></i> Permissões do role #{{ selectedId() }}</h3><button class="btn sm" type="button" (click)="selectedId.set(null)">Fechar</button></div>
        @if (rolePermsLoading()) { <div class="skeleton sk-line"></div> }
        @else {
          <p class="mini">Seleccione as permissões do catálogo e grave. As funções de sistema não podem ser modificadas.</p>
          <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:6px; margin-top:10px; max-height:320px; overflow:auto">
            @for (p of catalogue(); track p.id) {
              <label style="display:flex; gap:8px; align-items:center; font-size:12px; border:1px solid var(--border); border-radius:8px; padding:6px 8px">
                <input type="checkbox" [checked]="checkedIds().includes(p.id)" (change)="toggle(p.id)" />
                <span><b>{{ p.code }}</b><br /><span class="mini">{{ p.module }} · {{ p.action }}</span></span>
              </label>
            }
          </div>
          <div style="margin-top:12px; display:flex; gap:8px">
            <button *appHasPermission="'ROLE_MANAGE'" class="btn sm primary" type="button" (click)="save()" [disabled]="saving()">Gravar permissões</button>
          </div>
        }
      </div>
    }

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-plus"></i> Novo Role</h3><button class="modal-close" type="button" (click)="showCreate = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Nome *</label><input type="text" [(ngModel)]="formName" placeholder="ACCOUNTANT" /></div>
            <div class="form-group"><label>Descrição</label><input type="text" [(ngModel)]="formDesc" placeholder="Contabilista" /></div>
            <p class="mini">Empresa: <b>{{ companyId() }}</b> (contexto actual)</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreate = false">Cancelar</button><button class="btn primary" type="button" (click)="create()" [disabled]="!formName.trim() || creating()">Criar</button></div>
        </div>
      </div>
    }
  `,
})
export class RolesPage implements OnInit {
  readonly facade = inject(AdministrationFacade);
  private readonly api = inject(RolesApiService);
  private readonly companyCtx = inject(CompanyContextService);
  query = '';
  showCreate = false;
  formName = '';
  formDesc = '';
  creating = signal<boolean>(false);
  saving = signal<boolean>(false);
  mutationError = signal<FrontendApiError | null>(null);
  selectedId = signal<number | null>(null);
  catalogue = signal<readonly PermissionCatalogEntry[]>([]);
  checkedIds = signal<readonly number[]>([]);
  rolePermsLoading = signal<boolean>(false);

  companyId = computed<number>(() => {
    const raw = this.companyCtx.activeCompany()?.id ?? '1';
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) ? n : 1;
  });

  filtered = computed(() => {
    const data = this.facade.roles().data ?? [];
    const q = this.query.toLowerCase().trim();
    if (!q) return data;
    return data.filter((r) => r.name.toLowerCase().includes(q));
  });

  ngOnInit(): void { this.facade.loadRoles(); this.facade.loadPermissions(); }

  create(): void {
    this.creating.set(true);
    this.mutationError.set(null);
    this.api.create({ name: this.formName.trim().toUpperCase(), description: this.formDesc.trim() || undefined, companyId: this.companyId() }).subscribe({
      next: () => { this.creating.set(false); this.showCreate = false; this.formName = ''; this.formDesc = ''; this.facade.loadRoles(); },
      error: (e: unknown) => { this.creating.set(false); this.mutationError.set(parseApiError(e)); },
    });
  }

  startRename(id: number, current: string): void {
    const next = prompt('Novo nome:', current);
    if (!next || !next.trim() || next.trim() === current) return;
    this.api.update(id, { name: next.trim() }).subscribe({
      next: () => this.facade.loadRoles(),
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }

  select(id: number): void {
    this.selectedId.set(id);
    this.rolePermsLoading.set(true);
    this.api.getPermissions(id).subscribe({
      next: (list) => {
        this.rolePermsLoading.set(false);
        const catalogue = this.facade.permissions().data ?? [];
        this.catalogue.set(catalogue);
        const codes = new Set(list.map((p) => p.code));
        this.checkedIds.set(catalogue.filter((c) => codes.has(c.code)).map((c) => c.id));
      },
      error: (e: unknown) => { this.rolePermsLoading.set(false); this.mutationError.set(parseApiError(e)); },
    });
  }

  toggle(id: number): void {
    const cur = this.checkedIds();
    this.checkedIds.set(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }

  save(): void {
    const id = this.selectedId();
    if (id === null) return;
    this.saving.set(true);
    this.api.assignPermissions(id, this.checkedIds()).subscribe({
      next: () => { this.saving.set(false); this.facade.loadRoles(); },
      error: (e: unknown) => { this.saving.set(false); this.mutationError.set(parseApiError(e)); },
    });
  }
}
