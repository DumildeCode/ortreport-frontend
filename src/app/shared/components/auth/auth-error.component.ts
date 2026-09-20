import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-auth-error',
  standalone: true,
  template: `
    @if (message) {
      <div class="auth-error" role="alert" aria-live="polite">
        {{ message }}
      </div>
    }
  `,
  styles: [
    `
      .auth-error {
        padding: 10px 12px;
        background: var(--red-soft);
        border: 1px solid #fecaca;
        border-radius: 8px;
        color: var(--red-ink);
        font-size: 12.5px;
        line-height: 1.5;
        animation: fadeIn 0.22s var(--ease);
      }
      @media (prefers-reduced-motion: reduce) {
        .auth-error {
          animation: none !important;
        }
      }
    `,
  ],
})
export class AuthErrorComponent {
  @Input() message: string | null = null;
}
