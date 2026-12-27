import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ThemeService } from '../../../core/services/theme.service';
import { UsersAdminApiService } from '../../administration/services/users-admin-api.service';
import { AdminUser } from '../../administration/models/admin.model';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-config-preferencias-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule],
  template: `
    <div style="max-width:800px; margin: 0 auto; padding: 24px">
      <app-page-header title="Preferências" moduleLabel="Configurações" description="Idioma e tema da sua conta" />
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-sliders"></i> Idioma e Tema</h3></div>
        @if (loading()) { <div class="skeleton sk-line"></div> }
        @if (error(); as err) {
          <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
            <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
            <div><h4>Não foi possível carregar as preferências</h4><p>{{ err.message }}</p></div>
          </div>
        }
        @if (me(); as u) {
          <div class="form-row">
            <div class="form-group"><label>Idioma (pt/en)</label>
              <select [(ngModel)]="language">
                <option value="pt">Português (pt)</option>
                <option value="en">English (en)</option>
              </select>
              <p class="mini">Idioma actual: {{ u.language ?? '—' }}.</p>
            </div>
            <div class="form-group"><label>Tema</label>
              <div style="display:flex; gap:8px; align-items:center">
                <span class="mini">{{ theme.isDark() ? 'Escuro' : 'Claro' }}</span>
                <button class="btn sm" type="button" (click)="theme.toggle()">Alternar</button>
              </div>
              <p class="mini">O tema seleccionado aplica-se de imediato e fica guardado na sua conta.</p>
            </div>
          </div>
          <div style="margin-top:12px"><button class="btn sm primary" type="button" (click)="save()" [disabled]="saving()">Guardar preferências</button></div>
          @if (saveError()) { <p class="mini" style="color:var(--red); margin-top:6px">{{ saveError()!.message }}</p> }
          @if (saved()) { <p class="mini" style="color:var(--green); margin-top:6px">Preferências guardadas. Persistem após logout/login.</p> }
        }
      </div>
    </div>
  `,
})
export class ConfigPreferenciasPage implements OnInit {
  readonly theme = inject(ThemeService);
  private readonly api = inject(UsersAdminApiService);
  me = signal<AdminUser | null>(null);
  loading = signal<boolean>(false);
  saving = signal<boolean>(false);
  saved = signal<boolean>(false);
  language = 'pt';
  error = signal<FrontendApiError | null>(null);
  saveError = signal<FrontendApiError | null>(null);

  ngOnInit(): void {
    this.loading.set(true);
    this.api.getMe().subscribe({
      next: (u) => { this.loading.set(false); this.me.set(u); this.language = u.language ?? 'pt'; },
      error: (e: unknown) => { this.loading.set(false); this.error.set(parseApiError(e)); },
    });
  }

  save(): void {
    const current = this.me();
    if (!current) return;
    if (this.language !== 'pt' && this.language !== 'en') return;
    this.saving.set(true);
    this.saveError.set(null);
    this.saved.set(false);
    this.api.update(current.id, {
      name: current.name,
      location: current.location ?? 'Luanda',
      language: this.language,
      theme: this.theme.isDark() ? 1 : 0,
      subscriber: false,
    }).subscribe({
      next: () => { this.saving.set(false); this.saved.set(true); },
      error: (e: unknown) => { this.saving.set(false); this.saveError.set(parseApiError(e)); },
    });
  }
}
