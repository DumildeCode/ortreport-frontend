import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-configuracoes-page',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div style="max-width:1000px; margin: 0 auto; padding: 24px">
      <h1 style="font-size:24px; font-weight:800; margin-bottom:4px">Configurações</h1>
      <p class="mini" style="margin-bottom:16px">Gestão pessoal — perfil, segurança, sessões e preferências da sua conta.</p>
      <div style="display:flex; gap:8px; margin-bottom:16px; flex-wrap:wrap">
        <a routerLink="/configuracoes/perfil" routerLinkActive="active" class="btn sm">Meu Perfil</a>
        <a routerLink="/configuracoes/seguranca" routerLinkActive="active" class="btn sm">Segurança</a>
        <a routerLink="/configuracoes/sessoes" routerLinkActive="active" class="btn sm">Sessões</a>
        <a routerLink="/configuracoes/preferencias" routerLinkActive="active" class="btn sm">Preferências</a>
      </div>
      <router-outlet />
    </div>
  `,
  styles: [`
    .btn.active { background: var(--blue); color: #fff; border-color: var(--blue); }
  `],
})
export class ConfiguracoesPage {}
