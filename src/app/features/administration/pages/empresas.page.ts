import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { HasPermissionDirective } from '../../../core/directives/has-permission.directive';
import { AdministrationFacade } from '../facades/administration-facade.service';
import { CompaniesApiService } from '../services/companies-api.service';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-admin-empresas-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule, HasPermissionDirective],
  template: `
    <app-page-header title="Empresas" moduleLabel="Administração" description="Gestão das empresas da plataforma" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-building"></i> Empresas ({{ filtered().length }})</h3>
        <div style="display:flex; gap:8px">
          <button class="btn sm" type="button" (click)="facade.loadCompanies()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          <button *appHasPermission="'USER_MANAGE'" class="btn sm primary" type="button" (click)="showCreate = true"><i class="fa-solid fa-plus"></i> Nova Empresa</button>
        </div>
      </div>
      <div class="filter-bar">
        <div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Pesquisar por nome ou NIF..." [(ngModel)]="query" /></div>
      </div>
      @if (facade.companies().loading) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (facade.companies().error; as err) {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar as empresas</h4><p>{{ err.message }}</p></div>
          <button class="btn sm" type="button" (click)="facade.loadCompanies()">Tentar novamente</button>
        </div>
      }
      @if (!facade.companies().loading && !facade.companies().error) {
        @if (filtered().length === 0) {
          <p class="mini" style="text-align:center; padding:18px">Nenhuma empresa encontrada.</p>
        } @else {
          <div class="table-wrap"><table>
            <thead><tr><th>ID</th><th>Nome</th><th>NIF</th><th>Email</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              @for (c of filtered(); track c.id) {
                <tr>
                  <td>{{ c.id }}</td><td><b>{{ c.name }}</b><div class="mini">{{ c.socialName ?? '' }}</div></td>
                  <td><span class="code">{{ c.nif ?? '—' }}</span></td><td>{{ c.email ?? '—' }}</td>
                  <td><span class="badge" [class]="c.status === 1 ? 'green' : 'gray'">{{ c.status === 1 ? 'Activa' : 'Inactiva' }}</span></td>
                  <td style="white-space:nowrap">
                    <button *appHasPermission="'USER_MANAGE'" class="btn sm" type="button" (click)="startEdit(c.id, c.name)">Editar</button>
                    <button *appHasPermission="'USER_MANAGE'" class="btn sm danger" type="button" (click)="remove(c.id)">Eliminar</button>
                  </td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      }
      @if (mutationError()) { <p class="mini" style="color:var(--red); margin-top:8px">{{ mutationError()!.message }}</p> }
    </div>

    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate = false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-plus"></i> Nova Empresa</h3><button class="modal-close" type="button" (click)="showCreate = false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Nome *</label><input type="text" [(ngModel)]="formName" placeholder="ORT Digital Solutions, Lda" /></div>
            <div class="form-group"><label>NIF</label><input type="text" [(ngModel)]="formNif" placeholder="5418000000" /></div>
            <div class="form-group"><label>Email</label><input type="email" [(ngModel)]="formEmail" placeholder="geral@empresa.ao" /></div>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showCreate = false">Cancelar</button><button class="btn primary" type="button" (click)="create()" [disabled]="!formName.trim() || creating()">Criar</button></div>
        </div>
      </div>
    }
  `,
})
export class EmpresasPage implements OnInit {
  readonly facade = inject(AdministrationFacade);
  private readonly api = inject(CompaniesApiService);
  query = '';
  showCreate = false;
  formName = '';
  formNif = '';
  formEmail = '';
  creating = signal<boolean>(false);
  mutationError = signal<FrontendApiError | null>(null);
  editId = signal<number | null>(null);

  filtered = computed(() => {
    const data = this.facade.companies().data ?? [];
    const q = this.query.toLowerCase().trim();
    if (!q) return data;
    return data.filter((c) => c.name.toLowerCase().includes(q) || (c.nif ?? '').includes(q));
  });

  ngOnInit(): void { this.facade.loadCompanies(); }

  create(): void {
    this.creating.set(true);
    this.mutationError.set(null);
    this.api.create({ name: this.formName.trim(), nif: this.formNif.trim() || undefined, email: this.formEmail.trim() || undefined }).subscribe({
      next: () => { this.creating.set(false); this.showCreate = false; this.formName = ''; this.formNif = ''; this.formEmail = ''; this.facade.loadCompanies(); },
      error: (e: unknown) => { this.creating.set(false); this.mutationError.set(parseApiError(e)); },
    });
  }

  startEdit(id: number, currentName: string): void {
    const next = prompt('Novo nome da empresa:', currentName);
    if (!next || !next.trim() || next.trim() === currentName) return;
    this.mutationError.set(null);
    this.api.update(id, { name: next.trim() }).subscribe({
      next: () => this.facade.loadCompanies(),
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }

  remove(id: number): void {
    if (!confirm(`Eliminar empresa #${id}?`)) return;
    this.mutationError.set(null);
    this.api.remove(id).subscribe({
      next: () => this.facade.loadCompanies(),
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }
}
