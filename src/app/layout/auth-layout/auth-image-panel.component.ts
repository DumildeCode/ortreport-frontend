import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-image-panel',
  standalone: true,
  template: `
    <div class="auth-image-panel">
      <ng-content />
    </div>
  `,
  styles: [
    `
      .auth-image-panel {
        width: 100%;
        height: 100vh;
        height: 100dvh;
        margin: 0;
        padding: 16px;
        overflow: hidden;
        background: var(--surface);
        display: flex;
      }
      @media (max-width: 900px) {
        .auth-image-panel {
          height: 280px;
          min-height: 280px;
          padding: 0 16px 16px;
        }
      }
      @media (max-width: 600px) {
        .auth-image-panel {
          height: 220px;
          min-height: 220px;
          padding: 0 12px 12px;
        }
      }
    `,
  ],
})
export class AuthImagePanelComponent {}
