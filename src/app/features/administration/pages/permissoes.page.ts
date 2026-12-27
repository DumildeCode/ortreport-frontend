import { Component, OnInit, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AdministrationFacade } from '../facades/administration-facade.service';
import { PermissionCatalogEntry } from '../models/admin.model';

@Component({
  selector: 'app-admin-permissoes-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule],
  template: `
    <app-page-header title="Permissões" moduleLabel="Administração" description="Catálogo de permissões por módulo e operação" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-key"></i> Catálogo ({{ filtered().length }})</h3>
        <button class="btn sm" type="button" (click)="facade.loadPermissions()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
      </div>
      <div class="filter-bar"><div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Pesquisar por código, módulo..." [(ngModel)]="query" /></div></div>
      @if (facade.permissions().loading) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (facade.permissions().error; as err) {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar as permissões</h4><p>{{ err.message }}</p></div>
          <button class="btn sm" type="button" (click)="facade.loadPermissions()">Tentar novamente</button>
        </div>
      }
      @if (!facade.permissions().loading && !facade.permissions().error) {
        @for (group of grouped(); track group.module) {
          <h4 style="font-size:12px; font-weight:800; margin:14px 0 8px; text-transform:uppercase; letter-spacing:0.04em">{{ group.module }} ({{ group.items.length }})</h4>
          <div class="table-wrap"><table>
            <thead><tr><th>Código</th><th>Nome</th><th>Acção</th><th>Descrição</th></tr></thead>
            <tbody>
              @for (p of group.items; track p.id) {
                <tr><td><span class="code">{{ p.code }}</span></td><td>{{ p.name }}</td><td><span class="badge blue">{{ p.action }}</span></td><td class="mini">{{ p.description ?? '—' }}</td></tr>
              }
            </tbody>
          </table></div>
        }
        @if (filtered().length === 0) { <p class="mini" style="text-align:center; padding:18px">Nenhuma permissão encontrada.</p> }
      }
    </div>
    <div class="card" style="margin-top:16px">
      <div class="card-head"><h3><i class="fa-solid fa-table"></i> Matriz Role × Módulo</h3></div>
      <p class="mini">Gerir atribuições em <b>Roles</b> e <b>Utilizadores</b>. A matriz é derivada do catálogo + roles reais, sem permissões fictícias.</p>
      <div class="table-wrap" style="margin-top:10px"><table>
        <thead><tr><th>Role</th><th>Empresa</th><th>Nº permissões</th><th>Detalhe</th></tr></thead>
        <tbody>
          @for (r of facade.roles().data ?? []; track r.id) {
            <tr><td><b>{{ r.name }}</b></td><td>{{ r.companyId ?? 'global' }}</td><td>{{ r.permissions.length }}</td><td class="mini">{{ r.permissions.slice(0, 6).join(', ') }}{{ r.permissions.length > 6 ? '…' : '' }}</td></tr>
          }
        </tbody>
      </table></div>
    </div>
  `,
})
export class PermissoesPage implements OnInit {
  readonly facade = inject(AdministrationFacade);
  query = '';
  filtered = computed(() => {
    const data = this.facade.permissions().data ?? [];
    const q = this.query.toLowerCase().trim();
    if (!q) return data;
    return data.filter((p) => p.code.toLowerCase().includes(q) || p.module.toLowerCase().includes(q) || p.name.toLowerCase().includes(q));
  });
  grouped = computed<readonly { readonly module: string; readonly items: readonly PermissionCatalogEntry[] }[]>(() => {
    const groups = new Map<string, PermissionCatalogEntry[]>();
    for (const p of this.filtered()) {
      const arr = groups.get(p.module) ?? [];
      arr.push(p);
      groups.set(p.module, arr);
    }
    return [...groups.entries()].map(([module, items]) => ({ module, items }));
  });
  ngOnInit(): void { this.facade.loadPermissions(); this.facade.loadRoles(); }
}
