import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-resource-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:32px; text-align:center; border:1px dashed var(--border); border-radius:16px; background:var(--surface); animation: fadeIn 0.22s var(--ease)">
      <i class="fa-solid fa-file-circle-question" style="font-size:28px; color:var(--muted); margin-bottom:12px"></i>
      <h3 style="font-size:16px; font-weight:700">{{ title() }}</h3>
      <p class="mini" style="margin-top:6px; max-width:420px">{{ message() }}</p>
      @if (showBack()) {
        <a routerLink=".." class="btn sm" style="margin-top:14px"><i class="fa-solid fa-arrow-left"></i> Voltar</a>
      }
    </div>
  `,
})
export class ResourceNotFoundComponent {
  title = input<string>('Recurso não encontrado');
  message = input<string>('O recurso solicitado não foi encontrado. Pode ter sido removido ou o identificador está incorrecto.');
  showBack = input<boolean>(true);
}
