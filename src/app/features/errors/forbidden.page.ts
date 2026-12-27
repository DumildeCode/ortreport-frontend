import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../core/services/session.service';

@Component({
  selector: 'app-forbidden-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:60vh; text-align:center; padding:32px; animation: fadeIn 0.28s var(--ease)">
      <div style="width:72px; height:72px; border-radius:20px; background:#FEF2F2; border:1px solid #FECACA; display:flex; align-items:center; justify-content:center; margin-bottom:16px">
        <i class="fa-solid fa-ban" style="font-size:28px; color:#EF4444"></i>
      </div>
      <h1 style="font-size:22px; font-weight:800; letter-spacing:-0.3px">Acesso negado</h1>
      <p class="mini" style="margin-top:8px; max-width:420px">
        Não tem permissão para aceder a esta página ou executar esta operação.
        @if (!session.isAuthenticated()) {
          <span> Por favor faça login.</span>
        } @else {
          <span> Contacte o administrador se necessitar de acesso.</span>
        }
      </p>
      <div style="display:flex; gap:10px; margin-top:20px">
        <a routerLink="/dashboard" class="btn primary"><i class="fa-solid fa-gauge-high"></i> Voltar ao Dashboard</a>
        @if (!session.isAuthenticated()) {
          <a routerLink="/login" class="btn">Ir para Login</a>
        }
      </div>
      
    </div>
  `,
})
export class ForbiddenPage {
  readonly session = inject(SessionService);
}
