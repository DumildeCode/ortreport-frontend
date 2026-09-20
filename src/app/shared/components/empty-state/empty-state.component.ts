import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="card" style="text-align:center; padding:40px 20px;">
      <i class="fa-regular fa-folder-open" style="font-size:28px; color:var(--muted-2); display:block; margin-bottom:12px;"></i>
      <h3 style="font-size:14px; font-weight:700; margin-bottom:6px;">{{ title }}</h3>
      <p class="mini" style="margin-bottom:16px;">{{ message }}</p>
      @if (actionLabel) {
        <button class="btn primary" (click)="action.emit()">{{ actionLabel }}</button>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() title = 'Sem registos';
  @Input() message = 'Nenhum resultado corresponde à pesquisa.';
  @Input() actionLabel?: string;
  @Output() action = new EventEmitter<void>();
}
