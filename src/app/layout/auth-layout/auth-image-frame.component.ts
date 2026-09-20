import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-auth-image-frame',
  standalone: true,
  template: `
    <div class="auth-image-frame">
      <img [src]="src" alt="" class="auth-image" />
      <div class="auth-image-gradient" aria-hidden="true"></div>
      <div class="auth-image-content">
        <ng-content />
      </div>
    </div>
  `,
  styles: [
    `
      .auth-image-frame {
        position: relative;
        flex: 1;
        width: 100%;
        height: 100%;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid var(--border);
        background: var(--surface-3);
      }
      .auth-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .auth-image-gradient {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 58%;
        background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.6) 100%);
        pointer-events: none;
      }
      .auth-image-content {
        position: absolute;
        left: 20px;
        right: 20px;
        bottom: 32px;
        z-index: 1;
      }
      @media (max-width: 600px) {
        .auth-image-content {
          left: 16px;
          right: 16px;
          bottom: 16px;
        }
      }
    `,
  ],
})
export class AuthImageFrameComponent {
  @Input({ required: true }) src = '';
}
