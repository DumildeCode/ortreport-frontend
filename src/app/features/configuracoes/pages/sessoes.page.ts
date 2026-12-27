import { Component, OnInit, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SessionsApiService } from '../../administration/services/sessions-api.service';
import { SessionEntry } from '../../administration/models/admin.model';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-config-sessoes-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <div style="max-width:800px; margin: 0 auto; padding: 24px">
      <app-page-header title="Minhas Sessões" moduleLabel="Configurações" description="Dispositivos onde a sua conta está activa" />
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-desktop"></i> Sessões activas</h3><button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button></div>
        @if (loading()) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
        @if (error(); as err) {
          <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
            <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
            <div><h4>Não foi possível carregar as sessões</h4><p>{{ err.message }}</p></div>
            <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
          </div>
        }
        @if (!loading() && !error()) {
          @if (data().length === 0) { <p class="mini" style="text-align:center; padding:18px">Sem sessões registadas além da actual.</p> }
          @else {
            <div class="table-wrap"><table>
              <thead><tr><th>ID</th><th>IP</th><th>Dispositivo</th><th>Criada em</th><th></th></tr></thead>
              <tbody>
                @for (s of data(); track s.id) {
                  <tr><td>{{ s.id }}</td><td><span class="code">{{ s.ip }}</span></td><td class="mini" style="max-width:260px; overflow:hidden; text-overflow:ellipsis">{{ s.userAgent }}</td><td class="mini">{{ s.createdAt ?? '—' }}</td><td><button class="btn sm danger" type="button" (click)="terminate(s.id)">Terminar</button></td></tr>
                }
              </tbody>
            </table></div>
          }
        }
        @if (mutationError()) { <p class="mini" style="color:var(--red); margin-top:8px">{{ mutationError()!.message }}</p> }
      </div>
    </div>
  `,
})
export class ConfigSessoesPage implements OnInit {
  private readonly api = inject(SessionsApiService);
  data = signal<readonly SessionEntry[]>([]);
  loading = signal<boolean>(false);
  error = signal<FrontendApiError | null>(null);
  mutationError = signal<FrontendApiError | null>(null);

  ngOnInit(): void { this.reload(); }
  reload(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.mySessions().subscribe({
      next: (d) => { this.loading.set(false); this.data.set(d); },
      error: (e: unknown) => { this.loading.set(false); this.error.set(parseApiError(e)); },
    });
  }
  terminate(id: number): void {
    if (!confirm(`Terminar sessão #${id}?`)) return;
    this.mutationError.set(null);
    this.api.terminate(id).subscribe({
      next: () => this.reload(),
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }
}
