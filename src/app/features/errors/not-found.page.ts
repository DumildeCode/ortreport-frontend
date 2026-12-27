import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:60vh; text-align:center; padding:32px; animation: fadeIn 0.28s var(--ease)">
      <div style="width:72px; height:72px; border-radius:20px; background:#EFF6FF; border:1px solid #BFDBFE; display:flex; align-items:center; justify-content:center; margin-bottom:16px">
        <i class="fa-solid fa-map-signs" style="font-size:28px; color:#3B82F6"></i>
      </div>
      <h1 style="font-size:22px; font-weight:800; letter-spacing:-0.3px">Página não encontrada</h1>
      <p class="mini" style="margin-top:8px; max-width:420px">
        A página que procura não existe.
        <br />
        <span style="color:var(--muted)">Verifique o endereço ou regresse ao dashboard.</span>
      </p>
      <div style="margin-top:20px">
        <a routerLink="/dashboard" class="btn primary"><i class="fa-solid fa-gauge-high"></i> Voltar ao Dashboard</a>
      </div>
      
    </div>
  `,
})
export class NotFoundPage {}
