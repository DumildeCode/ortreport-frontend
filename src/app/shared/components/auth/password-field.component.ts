import { Component, EventEmitter, Input, Output, signal } from '@angular/core';

@Component({
  selector: 'app-password-field',
  standalone: true,
  template: `
    <div class="form-group">
      <label [for]="inputId">{{ label }}</label>
      <div class="password-wrap">
        <input
          [id]="inputId"
          [type]="visible() ? 'text' : 'password'"
          [value]="value"
          (input)="onInput($event)"
          [placeholder]="placeholder"
          [autocomplete]="autocomplete"
          [required]="required"
          [disabled]="disabled"
          [attr.aria-invalid]="hasError ? 'true' : null"
          [attr.aria-describedby]="hasError ? inputId + '-error' : null"
        />
        <button
          type="button"
          class="toggle-btn"
          (click)="visible.set(!visible())"
          [attr.aria-label]="visible() ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'"
          [attr.aria-pressed]="visible()"
          tabindex="0"
        >
          <i [class]="visible() ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'"></i>
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .password-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .password-wrap input {
        width: 100%;
        padding-right: 40px;
      }
      .toggle-btn {
        position: absolute;
        right: 6px;
        width: 32px;
        height: 32px;
        border: none;
        background: transparent;
        color: var(--muted);
        border-radius: 8px;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition:
          background 0.2s var(--ease),
          color 0.2s var(--ease);
      }
      .toggle-btn:hover {
        background: var(--surface-3);
        color: var(--ink);
      }
      .toggle-btn:focus-visible {
        outline: 2px solid var(--blue);
        outline-offset: 2px;
      }
    `,
  ],
})
export class PasswordFieldComponent {
  @Input({ required: true }) label = 'Palavra-passe';
  @Input() inputId = 'password';
  @Input() placeholder = '••••••••';
  @Input() autocomplete: 'current-password' | 'new-password' = 'current-password';
  @Input() required = true;
  @Input() disabled = false;
  @Input() hasError = false;
  @Input() value = '';
  @Output() valueChange = new EventEmitter<string>();

  visible = signal(false);

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.valueChange.emit(target.value);
  }
}
