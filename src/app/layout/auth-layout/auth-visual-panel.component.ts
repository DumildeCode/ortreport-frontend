import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-auth-visual-panel',
  standalone: true,
  template: `
    <div class="auth-visual" aria-hidden="true">
      <img [src]="image" alt="" class="auth-visual-img" />
      <div class="auth-visual-overlay">
        <ng-content />
      </div>
    </div>
  `,
  styles: [
    `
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
        padding: 28px;
      }
      @media (max-width: 900px) {
        .auth-visual {
          height: 200px;
          min-height: 200px;
        }
      }
      @media (max-width: 600px) {
        .auth-visual {
          height: 160px;
          min-height: 160px;
        }
      }
    `,
  ],
})
export class AuthVisualPanelComponent {
  @Input() image = 'login.png';
}
