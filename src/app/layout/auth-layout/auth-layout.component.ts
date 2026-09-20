import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-visual" [style.backgroundImage]="'url(' + image + ')'">
        <div class="auth-visual-overlay">
          <div class="auth-visual-brand">
            <img src="logo-ligth.png" alt="ORTReport" class="brand-logo logo-light" style="height:38px" />
            <img src="logo-dark.png" alt="ORTReport" class="brand-logo logo-dark" style="height:38px" />
            <p>ERP Angolano · AGT · Multi-empresa</p>
          </div>
          <div class="auth-visual-foot">
            <p>Segurança em primeiro lugar. A sua conta protegida com 2FA.</p>
          </div>
        </div>
      </div>

      <div class="auth-panel">
        <div class="auth-card-wrap">
          <div class="auth-card" style="animation: pageIn 0.32s var(--ease)">
            <ng-content />
          </div>
          <p class="mini" style="text-align:center; margin-top:14px">
            <a routerLink="/login" style="color:var(--muted); text-decoration:none">© ORTReport · Africa/Luanda</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-wrap {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        background: var(--bg);
      }
      .auth-visual {
        position: relative;
        background-size: cover;
        background-position: center;
        display: flex;
      }
      .auth-visual-overlay {
        flex: 1;
        background: linear-gradient(180deg, rgba(15, 41, 66, 0.55) 0%, rgba(15, 41, 66, 0.78) 100%);
        backdrop-filter: blur(2px);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 28px;
        color: #fff;
      }
      .auth-visual-brand p {
        margin-top: 10px;
        font-size: 13px;
        opacity: 0.9;
      }
      .auth-visual-foot {
        font-size: 12.5px;
        opacity: 0.85;
        line-height: 1.5;
      }
      .auth-panel {
        display: grid;
        place-items: center;
        padding: 24px 20px;
        background: var(--bg);
      }
      .auth-card-wrap {
        width: 100%;
        max-width: 440px;
      }
      .auth-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 16px;
        box-shadow: var(--shadow-lg);
        padding: 28px;
      }
      @media (max-width: 900px) {
        .auth-wrap {
          grid-template-columns: 1fr;
        }
        .auth-visual {
          min-height: 180px;
        }
        .auth-visual-overlay {
          padding: 20px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .auth-card {
          animation: none !important;
        }
      }
    `,
  ],
})
export class AuthLayoutComponent {
  @Input() image = 'login.png';
}
