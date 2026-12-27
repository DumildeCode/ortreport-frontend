import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { HasPermissionDirective } from '../../../core/directives/has-permission.directive';
import { AdministrationFacade } from '../facades/administration-facade.service';
import { SessionsApiService } from '../services/sessions-api.service';
import { SessionService } from '../../../core/services/session.service';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-admin-sessoes-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule, HasPermissionDirective],
  template: `
    <app-page-header title="Sessões" moduleLabel="Administração" description="Sessões activas dos utilizadores" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-desktop"></i> Sessões</h3>
        <div style="display:flex; gap:8px">
          <button class="btn sm" type="button" (click)="loadMine()">Minhas sessões</button>
          <button *appHasPermission="'USER_MANAGE'" class="btn sm" type="button" (click)="loadByUser()">Por utilizador</button>
        </div>
      </div>
      <div class="form-row" *appHasPermission="'USER_MANAGE'">
        <div class="form-group"><label>User ID</label><input type="number" [(ngModel)]="filterUserId" placeholder="ex: 1" /></div>
      </div>
      @if (facade.sessions().loading) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (facade.sessions().error; as err) {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar as sessões</h4><p>{{ err.message }}</p></div>
          <button class="btn sm" type="button" (click)="loadMine()">Tentar novamente</button>
        </div>
      }
      @if (!facade.sessions().loading && !facade.sessions().error) {
        @if ((facade.sessions().data ?? []).length === 0) { <p class="mini" style="text-align:center; padding:18px">Sem sessões registadas.</p> }
        @else {
          <div class="table-wrap"><table>
            <thead><tr><th>ID</th><th>IP</th><th>User-Agent</th><th>Criada em</th><th></th></tr></thead>
            <tbody>
              @for (s of facade.sessions().data ?? []; track s.id) {
                <tr>
                  <td>{{ s.id }}</td><td><span class="code">{{ s.ip }}</span></td>
                  <td class="mini" style="max-width:280px; overflow:hidden; text-overflow:ellipsis">{{ s.userAgent }}</td>
                  <td>{{ s.createdAt ?? '—' }}</td>
                  <td><button class="btn sm danger" type="button" (click)="terminate(s.id)">Terminar</button></td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      }
      @if (mutationError()) { <p class="mini" style="color:var(--red); margin-top:8px">{{ mutationError()!.message }}</p> }
      <p class="mini" style="margin-top:8px; color:var(--muted)">Sessão actual: <b>{{ session.user()?.name }}</b> · só pode terminar sessões de terceiros quem gere utilizadores.</p>
    </div>
  `,
})
export class SessoesPage implements OnInit {
  readonly facade = inject(AdministrationFacade);
  private readonly api = inject(SessionsApiService);
  readonly session = inject(SessionService);
  filterUserId: number | null = null;
  mutationError = signal<FrontendApiError | null>(null);

  ngOnInit(): void { this.facade.loadMySessions(); }
  loadMine(): void { this.facade.loadMySessions(); }
  loadByUser(): void {
    if (this.filterUserId === null) { this.facade.loadMySessions(); return; }
    this.facade.loadSessionsByUser(this.filterUserId);
  }
  terminate(id: number): void {
    if (!confirm(`Terminar sessão #${id}?`)) return;
    this.mutationError.set(null);
    this.api.terminate(id).subscribe({
      next: () => this.facade.loadMySessions(),
      error: (e: unknown) => this.mutationError.set(parseApiError(e)),
    });
  }
}
