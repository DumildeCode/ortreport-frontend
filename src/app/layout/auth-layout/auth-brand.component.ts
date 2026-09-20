import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-brand',
  standalone: true,
  template: `
    <div class="auth-brand">
      <img src="logo-ligth.png" alt="ORTReport" class="brand-logo logo-light" />
      <img src="logo-dark.png" alt="ORTReport" class="brand-logo logo-dark" />
    </div>
  `,
  styles: [
    `
      .auth-brand {
        display: flex;
        align-items: center;
      }
      .auth-brand img {
        height: 26px;
        width: auto;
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
    `,
  ],
})
export class AuthBrandComponent {}
