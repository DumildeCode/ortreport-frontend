import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RecoveryCode } from '../../../core/models/two-factor.model';

@Component({
  selector: 'app-recovery-codes',
  standalone: true,
  template: `
    <div class="recovery-wrap" style="animation: fadeIn 0.28s var(--ease)">
      <div style="text-align:center; margin-bottom:16px">
        <div style="width:48px; height:48px; border-radius:12px; background:var(--green-soft); color:var(--green); display:grid; place-items:center; margin:0 auto 10px">
          <i class="fa-solid fa-shield-halved"></i>
        </div>
        <h3 style="font-size:15px; font-weight:800">Códigos de recuperação</h3>
        <p class="mini" style="margin-top:6px">Guarde estes códigos em local seguro. Cada código só pode ser usado uma vez.</p>
      </div>

      <div class="codes-grid">
        @for (c of codes; track c.code) {
          <div class="code-row">
            <span class="code">{{ c.code }}</span>
            <button class="btn sm ghost" type="button" (click)="copyOne.emit(c.code)" aria-label="Copiar código {{ c.code }}">
              <i class="fa-regular fa-copy"></i>
            </button>
          </div>
        }
      </div>

      <div style="display:flex; gap:8px; margin-top:16px; flex-wrap:wrap">
        <button class="btn" type="button" (click)="copyAll.emit()"><i class="fa-solid fa-copy"></i> Copiar todos</button>
        <button class="btn" type="button" (click)="download.emit()"><i class="fa-solid fa-download"></i> Descarregar</button>
        <button class="btn" type="button" (click)="print.emit()"><i class="fa-solid fa-print"></i> Imprimir</button>
      </div>

      <div style="margin-top:16px; padding:12px; background:var(--amber-soft); border:1px solid var(--border); border-radius:10px; display:flex; gap:10px">
        <i class="fa-solid fa-triangle-exclamation" style="color:var(--amber); margin-top:2px"></i>
        <p class="mini" style="line-height:1.5">Certifique-se de guardar os seus códigos. Depois de sair, não serão mostrados novamente.</p>
      </div>

      <button class="btn primary" style="width:100%; margin-top:16px; justify-content:center" type="button" (click)="confirmed.emit()">Já guardei os meus códigos</button>
    </div>
  `,
  styles: [
    `
      .codes-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .code-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 10px;
        background: var(--surface-2);
        border: 1px solid var(--border);
        border-radius: 8px;
      }
      @media (max-width: 380px) {
        .codes-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class RecoveryCodesComponent {
  @Input({ required: true }) codes: readonly RecoveryCode[] = [];
  @Output() copyOne = new EventEmitter<string>();
  @Output() copyAll = new EventEmitter<void>();
  @Output() download = new EventEmitter<void>();
  @Output() print = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<void>();
}
