import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-auth-submit-button',
  standalone: true,
  template: `
    <button class="btn primary auth-submit" type="submit" [disabled]="disabled || loading" [attr.aria-busy]="loading">
      @if (loading) {
        <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
        <span>{{ loadingLabel }}</span>
      } @else {
        <span>{{ label }}</span>
      }
    </button>
  `,
  styles: [
    `
      .auth-submit {
        width: 100%;
        justify-content: center;
        padding: 11px 16px;
        font-size: 13.5px;
        font-weight: 700;
        border-radius: 10px;
        transition:
          background 0.2s var(--ease),
          transform 0.12s var(--ease),
          box-shadow 0.2s var(--ease);
      }
      .auth-submit:hover:not(:disabled) {
        transform: translateY(-1px);
      }
      .auth-submit:active:not(:disabled) {
        transform: translateY(0) scale(0.98);
      }
      .auth-submit:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .auth-submit {
          transition: none !important;
        }
      }
    `,
  ],
})
export class AuthSubmitButtonComponent {
  @Input() label = 'Entrar';
  @Input() loadingLabel = 'Entrando...';
  @Input() loading = false;
  @Input() disabled = false;
}
