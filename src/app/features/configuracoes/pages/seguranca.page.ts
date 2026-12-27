import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../core/services/session.service';
import { UsersAdminApiService } from '../../administration/services/users-admin-api.service';
import { AdminUser } from '../../administration/models/admin.model';
import { parseApiError } from '../../../core/errors/api-error.mapper';
import { FrontendApiError } from '../../../core/errors/api-error.types';

@Component({
  selector: 'app-seguranca-page',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <div style="max-width:800px; margin: 0 auto; padding: 24px">
      <h1 style="font-size:22px; font-weight:800; margin-bottom:8px">Segurança</h1>
      <p class="mini" style="margin-bottom:24px">Gerencie a password, a verificação em dois passos e as sessões da sua conta.</p>

      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-key"></i> Alterar password</h3></div>
        @if (me()) {
          <div class="form-group"><label>Password actual *</label><input type="password" [(ngModel)]="oldPassword" autocomplete="current-password" /></div>
          <div class="form-group"><label>Nova password *</label><input type="password" [(ngModel)]="newPassword" autocomplete="new-password" /></div>
          <div style="margin-top:8px"><button class="btn sm primary" type="button" (click)="changePassword()" [disabled]="!oldPassword || !newPassword || changing()">Alterar</button></div>
          @if (pwdError()) { <p class="mini" style="color:var(--red); margin-top:6px">{{ pwdError()!.message }}</p> }
          @if (pwdOk()) { <p class="mini" style="color:var(--green); margin-top:6px">Password alterada com sucesso. Por segurança, inicie sessão novamente nos outros dispositivos.</p> }
        } @else {
          <div class="skeleton sk-line"></div>
        }
        <div style="margin-top:12px">
          <a routerLink="/request-code" class="btn sm"><i class="fa-solid fa-rotate"></i> Recuperar password</a>
        </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-head"><h3><i class="fa-solid fa-shield-halved"></i> Autenticação de dois fatores (2FA)</h3></div>
        <p class="mini">Protecção adicional para <b>{{ session.user()?.email }}</b> através de um código temporário da sua aplicação autenticadora.</p>
        <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap">
          <a routerLink="/two-factor/setup" class="btn sm primary"><i class="fa-solid fa-qrcode"></i> Configurar 2FA</a>
          <a routerLink="/settings/two-factor" class="btn sm"><i class="fa-solid fa-gear"></i> Gerir 2FA</a>
        </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-head"><h3><i class="fa-solid fa-desktop"></i> Minhas sessões</h3><a routerLink="/configuracoes/sessoes" class="btn sm">Ver todas</a></div>
        <p class="mini">Consulte e termine sessões em <b>Minhas Sessões</b>.</p>
      </div>
    </div>
  `,
})
export class SegurancaPage implements OnInit {
  readonly session = inject(SessionService);
  private readonly api = inject(UsersAdminApiService);
  me = signal<AdminUser | null>(null);
  oldPassword = '';
  newPassword = '';
  changing = signal<boolean>(false);
  pwdError = signal<FrontendApiError | null>(null);
  pwdOk = signal<boolean>(false);

  ngOnInit(): void {
    this.api.getMe().subscribe({ next: (u) => this.me.set(u) });
  }

  changePassword(): void {
    const current = this.me();
    if (!current) return;
    this.changing.set(true);
    this.pwdError.set(null);
    this.pwdOk.set(false);
    this.api.updatePassword(current.id, this.oldPassword, this.newPassword).subscribe({
      next: () => { this.changing.set(false); this.pwdOk.set(true); this.oldPassword = ''; this.newPassword = ''; },
      error: (e: unknown) => { this.changing.set(false); this.pwdError.set(parseApiError(e)); },
    });
  }
}
