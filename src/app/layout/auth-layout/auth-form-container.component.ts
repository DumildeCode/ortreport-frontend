import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-form-container',
  standalone: true,
  template: `
    <div class="auth-form-panel">
      <div class="auth-form-inner">
        <ng-content />
        <footer class="auth-footer">
          <span>© ORTReport</span>
        </footer>
      </div>
    </div>
  `,
  styles: [
    `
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
      .auth-form-inner {
        width: 100%;
        max-width: 400px;
        padding: 36px 28px 24px;
        margin: auto 0;
        display: flex;
        flex-direction: column;
      }
      .auth-footer {
        margin-top: 28px;
        text-align: center;
        font-size: 11px;
        color: var(--muted-2);
      }
      @media (max-width: 900px) {
        .auth-form-panel {
          height: auto;
          overflow: visible;
        }
        .auth-form-inner {
          margin: 0 auto;
          padding: 24px 20px;
        }
      }
      @media (max-width: 600px) {
        .auth-form-inner {
          max-width: 100%;
          padding: 20px 16px;
        }
      }
    `,
  ],
})
export class AuthFormContainerComponent {}
