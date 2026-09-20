import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { OtpInputComponent } from '../otp-input/otp-input.component';

@Component({
  selector: 'app-step-up-dialog',
  standalone: true,
  imports: [OtpInputComponent],
  template: `
    @if (open) {
      <div class="modal-backdrop" (click)="cancel.emit()" style="animation: fadeIn 0.22s var(--ease)">
        <div class="modal small" (click)="$event.stopPropagation()" style="animation: modalIn 0.28s var(--ease)">
          <div class="modal-head">
            <h3><i class="fa-solid fa-shield-halved"></i> Confirme a sua identidade</h3>
            <button class="modal-close" type="button" (click)="cancel.emit()"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            <p class="mini" style="margin-bottom:12px">Esta acção sensível requer confirmação.</p>
            <div class="form-group">
              <label for="step-password">Password <span class="req">*</span></label>
              <input id="step-password" type="password" [value]="password()" (input)="onPassword($event)" placeholder="••••••••" autocomplete="current-password" />
            </div>
            <label class="mini" style="font-weight:700; margin-top:10px; display:block" id="step-otp">Código 2FA <span class="req">*</span></label>
            <div style="margin-top:6px">
              <app-otp-input (codeChange)="code.set($event)" />
            </div>
            @if (error) {
              <p class="mini" style="color:var(--red); margin-top:8px" role="alert">{{ error }}</p>
            }
          </div>
          <div class="modal-foot">
            <button class="btn" type="button" (click)="cancel.emit()">Cancelar</button>
            <button class="btn primary" type="button" [disabled]="loading || !password() || code().length !== 6" (click)="confirm.emit({ password: password(), code: code() })">
              @if (loading) {
                <i class="fa-solid fa-spinner fa-spin"></i> Confirmando...
              } @else {
                Confirmar
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class StepUpDialogComponent {
  @Input() open = false;
  @Input() loading = false;
  @Input() error: string | null = null;
  @Output() confirm = new EventEmitter<{ password: string; code: string }>();
  @Output() cancel = new EventEmitter<void>();

  password = signal('');
  code = signal('');

  onPassword(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
  }
}
