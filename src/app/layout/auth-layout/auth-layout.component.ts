import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  template: `
    <div class="auth-viewport">
      <div class="auth-layout">
        <div class="auth-visual" aria-hidden="true">
          <img [src]="image" alt="" class="auth-visual-img" />
          <div class="auth-visual-overlay">
            <img src="logo-ligth.png" alt="ORTReport" class="auth-logo logo-light" />
            <img src="logo-dark.png" alt="ORTReport" class="auth-logo logo-dark" />
          </div>
        </div>

        <div class="auth-form-panel">
          <div class="auth-form-inner">
            <div class="auth-content" style="animation: fadeIn 0.32s var(--ease), pageIn 0.28s var(--ease)">
              <ng-content />
            </div>
            <footer class="auth-footer">
              <span>© ORTReport</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-viewport {
        position: fixed;
        inset: 0;
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
        background: var(--bg);
        z-index: 300;
      }
      .auth-layout {
        display: grid;
        grid-template-columns: 50% 50%;
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
        background: var(--surface);
      }
      .auth-visual {
        position: relative;
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
        background: var(--surface-3);
      }
      .auth-visual-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .auth-visual-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(15, 41, 66, 0.1) 0%, rgba(15, 41, 66, 0.22) 100%);
        display: flex;
        align-items: flex-start;
        justify-content: flex-start;
        padding: 28px;
      }
      .auth-logo {
        height: 26px;
        width: auto;
        filter: drop-shadow(0 1px 6px rgba(0, 0, 0, 0.18));
      }
      .logo-light {
        display: block;
      }
      .logo-dark {
        display: none;
      }
      [data-theme='dark'] .logo-light {
        display: none;
      }
      [data-theme='dark'] .logo-dark {
        display: block;
      }
      .auth-form-panel {
        height: 100vh;
        height: 100dvh;
        overflow-y: auto;
        overflow-x: hidden;
        display: flex;
        justify-content: center;
        background: var(--surface);
        scrollbar-width: thin;
      }
      .auth-form-panel::-webkit-scrollbar {
        width: 6px;
      }
      .auth-form-panel::-webkit-scrollbar-thumb {
        background: var(--border-strong);
        border-radius: 6px;
      }
      .auth-form-inner {
        width: 100%;
        max-width: 400px;
        padding: 36px 28px 24px;
        margin: auto 0;
        display: flex;
        flex-direction: column;
        gap: 0;
      }
      .auth-content {
        flex: 1;
      }
      .auth-footer {
        margin-top: 28px;
        text-align: center;
        font-size: 11px;
        color: var(--muted-2);
        letter-spacing: 0.2px;
      }

      @media (max-width: 1100px) {
        .auth-layout {
          grid-template-columns: 46% 54%;
        }
      }
      @media (max-width: 900px) {
        .auth-viewport {
          position: relative;
          height: auto;
          min-height: 100vh;
          min-height: 100dvh;
          overflow: visible;
        }
        .auth-layout {
          grid-template-columns: 1fr;
          height: auto;
          min-height: 100vh;
          min-height: 100dvh;
          overflow: visible;
        }
        .auth-visual {
          height: 200px;
          min-height: 200px;
        }
        .auth-form-panel {
          height: auto;
          overflow: visible;
          justify-content: center;
          padding: 12px 0;
        }
        .auth-form-inner {
          margin: 0 auto;
          padding: 24px 20px;
        }
      }
      @media (max-width: 600px) {
        .auth-visual {
          height: 160px;
          min-height: 160px;
        }
        .auth-visual-overlay {
          padding: 20px;
        }
        .auth-logo {
          height: 22px;
        }
        .auth-form-inner {
          max-width: 100%;
          padding: 20px 16px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .auth-content {
          animation: none !important;
        }
      }
    `,
  ],
})
export class AuthLayoutComponent {
  @Input() image = 'login.png';
}
