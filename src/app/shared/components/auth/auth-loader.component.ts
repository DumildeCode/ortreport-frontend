import { Component, Input } from '@angular/core';

export type AuthLoaderVariant = 'page' | 'inline' | 'button';

@Component({
  selector: 'app-auth-loader',
  standalone: true,
  template: `
    @if (variant === 'page') {
      <div class="auth-page-loader" role="status" aria-live="polite" aria-busy="true">
        <img src="logo-ligth.png" alt="" class="logo-light" style="width:120px; opacity:0.9" />
        <img src="logo-dark.png" alt="" class="logo-dark" style="width:120px; opacity:0.9" />
        <div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
        <span class="sr-only">Carregando...</span>
      </div>
    } @else if (variant === 'inline') {
      <div class="inline-loader" role="status" aria-live="polite">
        <span class="dot"></span><span class="dot"></span><span class="dot"></span>
      </div>
    } @else {
      <span class="button-loader" aria-hidden="true"><i class="fa-solid fa-spinner fa-spin"></i></span>
    }
  `,
  styles: [
    `
      .auth-page-loader {
        display: grid;
        place-items: center;
        gap: 16px;
        padding: 40px;
        min-height: 320px;
      }
      .dots {
        display: flex;
        gap: 6px;
      }
      .dots span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--blue);
        animation: pulse 1s infinite;
      }
      .dots span:nth-child(2) {
        animation-delay: 0.15s;
      }
      .dots span:nth-child(3) {
        animation-delay: 0.3s;
      }
      .inline-loader {
        display: inline-flex;
        gap: 4px;
        align-items: center;
      }
      .inline-loader .dot {
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: var(--blue);
        animation: pulse 1s infinite;
      }
      .button-loader {
        display: inline-flex;
        align-items: center;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
      }
      @media (prefers-reduced-motion: reduce) {
        .dots span,
        .inline-loader .dot {
          animation: none !important;
        }
      }
    `,
  ],
})
export class AuthLoaderComponent {
  @Input() variant: AuthLoaderVariant = 'page';
}
