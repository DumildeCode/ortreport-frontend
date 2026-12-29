import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../core/services/session.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { UsersAdminApiService } from '../../administration/services/users-admin-api.service';
import { AdminUser } from '../../administration/models/admin.model';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-perfil-page',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <div style="max-width:800px; margin: 0 auto; padding: 24px">
      <h1 style="font-size:22px; font-weight:800; margin-bottom:8px">Meu Perfil</h1>
      <p class="mini" style="margin-bottom:24px">Os seus dados pessoais.</p>

      <div class="card" style="display:flex; flex-wrap:wrap; gap:16px; align-items:center; padding:20px">
        <div style="width:64px; height:64px; border-radius:16px; background:var(--blue); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:20px; flex-shrink:0">
          {{ session.user()?.avatar ?? 'U' }}
        </div>
        <div style="flex:1; min-width:0">
          <h3 style="font-size:16px; font-weight:700">{{ session.user()?.name ?? 'Utilizador' }}</h3>
          <p class="mini" style="margin-top:2px">{{ session.user()?.email }}</p>
          <p class="mini" style="margin-top:2px; color:var(--muted)">{{ session.user()?.role }} · {{ session.company()?.name ?? 'Sem empresa' }}</p>
          <span class="badge green" style="margin-top:6px; display:inline-block">ACTIVO</span>
        </div>
        <a routerLink="/configuracoes/seguranca" class="btn sm"><i class="fa-solid fa-shield-halved"></i> Segurança</a>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-head"><h3><i class="fa-solid fa-user"></i> Dados Pessoais</h3><button class="btn sm" type="button" (click)="editing.set(!editing())">{{ editing() ? 'Cancelar' : 'Editar nome' }}</button></div>
        @if (loading()) { <div class="skeleton sk-line"></div> }
        @if (loadError()) { <p class="mini" style="color:var(--red)">{{ loadError()!.message }} <button class="btn sm" type="button" (click)="load()">Tentar novamente</button></p> }
        @if (me()) {
          <div class="detail-grid">
            <div class="detail-item"><div class="mini">Nome</div><b>{{ me()!.name }}</b></div>
            <div class="detail-item"><div class="mini">Email</div><b>{{ me()!.email }}</b></div>
            <div class="detail-item"><div class="mini">ID</div><b>{{ me()!.id }}</b></div>
            <div class="detail-item"><div class="mini">Role</div><b>{{ me()!.role }}</b></div>
            <div class="detail-item"><div class="mini">Idioma</div><b>{{ me()!.language ?? '—' }}</b></div>
            <div class="detail-item"><div class="mini">Tema</div><b>{{ me()!.theme ?? '—' }}</b></div>
          </div>
          @if (editing()) {
            <div class="form-group" style="margin-top:12px"><label>Novo nome *</label><input type="text" [(ngModel)]="editName" placeholder="Nome completo" /></div>
            <div style="margin-top:8px; display:flex; gap:8px">
              <button class="btn sm primary" type="button" (click)="save()" [disabled]="!editName.trim() || saving()">Guardar</button>
            </div>
            @if (saveError()) { <p class="mini" style="color:var(--red); margin-top:6px">{{ saveError()!.message }}</p> }
            @if (saved()) { <p class="mini" style="color:var(--green); margin-top:6px">Nome actualizado. Sessão local será actualizada no próximo login.</p> }
          }
        }
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-head"><h3><i class="fa-solid fa-building"></i> Empresas associadas</h3></div>
        @for (c of companyCtx.availableCompanies(); track c.id) {
          <div class="alert-item" style="margin-bottom:8px" [style.border-color]="c.id === companyCtx.activeCompany()?.id ? 'var(--blue)' : ''" [style.background]="c.id === companyCtx.activeCompany()?.id ? 'var(--blue-soft)' : ''">
            <div class="ai-icon" [class]="c.id === companyCtx.activeCompany()?.id ? 'blue' : 'gray'"><i class="fa-solid fa-building"></i></div>
            <div style="flex:1; min-width:0"><h4>{{ c.name }}</h4><p class="mini">NIF {{ c.nif }} · {{ c.regime }}</p></div>
            @if (c.id === companyCtx.activeCompany()?.id) { <span class="badge blue">Activa</span> }
          </div>
        }
        @if (companyCtx.availableCompanies().length === 0) {
          <p class="mini" style="text-align:center; padding:12px">Nenhuma empresa associada — contacte o administrador.</p>
        }
      </div>
    </div>
  `,
})
export class PerfilPage implements OnInit {
  readonly session = inject(SessionService);
  readonly companyCtx = inject(CompanyContextService);
  private readonly api = inject(UsersAdminApiService);
  me = signal<AdminUser | null>(null);
  loading = signal<boolean>(false);
  saving = signal<boolean>(false);
  editing = signal<boolean>(false);
  saved = signal<boolean>(false);
  editName = '';
  loadError = signal<FrontendApiError | null>(null);
  saveError = signal<FrontendApiError | null>(null);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.api.getMe().subscribe({
      next: (u) => { this.loading.set(false); this.me.set(u); this.editName = u.name; },
      error: (e: unknown) => { this.loading.set(false); this.loadError.set(parseApiError(e)); },
    });
  }

  save(): void {
    const current = this.me();
    if (!current || !this.editName.trim()) return;
    this.saving.set(true);
    this.saveError.set(null);
    this.saved.set(false);
    this.api.update(current.id, {
      name: this.editName.trim(),
      location: current.location ?? 'Luanda',
      language: current.language ?? 'pt',
      theme: current.theme ?? 0,
      subscriber: false,
    }).subscribe({
      next: () => { this.saving.set(false); this.saved.set(true); this.editing.set(false); this.load(); },
      error: (e: unknown) => { this.saving.set(false); this.saveError.set(parseApiError(e)); },
    });
  }
}
