
import { Component, EventEmitter, Input, Output } from '@angular/core';
@Component({
  selector: 'app-block-dialog',
  standalone: true,
  template: `
    @if (open) {
      <div class="modal-backdrop" (click)="cancel.emit()">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-ban"></i> {{title}}</h3><button class="modal-close" (click)="cancel.emit()"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body"><p class="mini">{{message}}</p></div>
          <div class="modal-foot"><button class="btn" (click)="cancel.emit()">Cancelar</button><button class="btn danger" (click)="confirm.emit()" [disabled]="loading">Confirmar</button></div>
        </div>
      </div>
    }
  `,
})
export class BlockDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirmar bloqueio';
  @Input() message = 'Confirmação forte necessária.';
  @Input() loading = false;
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
