import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PlatformAuthService } from '../services/platform-auth.service';
import { AuthErrorComponent } from '../../shared/components/auth/auth-error.component';
import { AuthSubmitButtonComponent } from '../../shared/components/auth/auth-submit-button.component';
import { parseApiError } from '../../core/errors/api-error.mapper';
import { isFrontendApiError } from '../../core/errors/api-error.types';

@Component({
  selector: 'app-platform-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthErrorComponent, AuthSubmitButtonComponent],
  template: `
    <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background:var(--surface-2)">
      <div class="card" style="width:100%; max-width:420px; padding:28px">
        <div style="text-align:center; margin-bottom:20px">
          <div style="width:56px; height:56px; border-radius:16px; background:var(--blue); color:#fff; display:flex; align-items:center; justify-content:center; margin:0 auto 12px">
            <i class="fa-solid fa-shield-halved" style="font-size:22px"></i>
          </div>
          <h1 style="font-size:20px; font-weight:800">Platform Admin</h1>
          <p class="mini" style="margin-top:6px">Acesso restrito à administração da plataforma ORT.<br />Tokens de empresa (<code>company</code>) não são aceites aqui.</p>
        </div>
        <form (ngSubmit)="submit()" novalidate style="display:flex; flex-direction:column; gap:14px" aria-label="Login da plataforma">
          <div class="form-group">
            <label for="platform-email">Email</label>
            <input id="platform-email" type="email" [(ngModel)]="email" name="email" placeholder="platform@ortreport.ao" autocomplete="username" required />
          </div>
          <div class="form-group">
            <label for="platform-password">Password</label>
            <input id="platform-password" type="password" [(ngModel)]="password" name="password" placeholder="••••••••" autocomplete="current-password" required />
          </div>
          <app-auth-error [message]="error()" />
          <app-auth-submit-button label="Entrar na plataforma" loadingLabel="A verificar..." [loading]="loading()" [disabled]="!email.trim() || !password || loading()" />
        </form>
        <p class="mini" style="text-align:center; margin-top:16px">
          És administrador de empresa? <a routerLink="/login" style="color:var(--blue); font-weight:600">Login ERP</a>
        </p>
      </div>
    </div>
  `,
})
export class PlatformLoginPage {
  private readonly auth = inject(PlatformAuthService);
  private readonly router = inject(Router);
  email = '';
  password = '';
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  submit(): void {
    if (!this.email.trim() || !this.password || this.loading()) return;
    this.error.set(null);
    this.loading.set(true);
    this.auth.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/platform-admin');
      },
      error: (err: unknown) => {
        this.loading.set(false);
        if (isFrontendApiError(err)) {
          this.error.set(err.status === 401 || err.status === 403 || err.status === 404 ? 'Credenciais da plataforma inválidas.' : err.message);
        } else {
          try {
            const fe = parseApiError(err);
            this.error.set(fe.message);
          } catch {
            this.error.set('Credenciais da plataforma inválidas.');
          }
        }
      },
    });
  }
}
