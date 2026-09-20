import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthLayoutComponent } from '../../layout/auth-layout/auth-layout.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule, AuthLayoutComponent, RouterLink],
  template: `
    <app-auth-layout image="login.png">
      <div style="text-align:center; margin-bottom:20px">
        <h1 style="font-size:20px; font-weight:800">ORTReport — ERP Angolano</h1>
        <p class="mini" style="margin-top:6px">Autenticação AGT · Multi-empresa · RBAC · 2FA</p>
      </div>

      <form (ngSubmit)="login()" style="display:flex; flex-direction:column; gap:14px" aria-label="Formulário de login">
        <div class="form-group">
          <label for="email">Email <span class="req">*</span></label>
          <input id="email" type="email" [(ngModel)]="email" name="email" placeholder="edivana@ortreport.ao" required autocomplete="username" />
        </div>
        <div class="form-group">
          <label for="password">Password <span class="req">*</span></label>
          <input id="password" type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required autocomplete="current-password" />
        </div>

        @if (error()) {
          <div style="padding:10px 12px; background:var(--red-soft); border:1px solid #FECACA; border-radius:8px; color:var(--red-ink); font-size:12.5px" role="alert" aria-live="polite">
            {{ error() }}
          </div>
        }

        <button class="btn primary" type="submit" [disabled]="loading()" style="justify-content:center; margin-top:4px" aria-label="Entrar">
          @if (loading()) {
            <i class="fa-solid fa-spinner fa-spin"></i> A entrar...
          } @else {
            Entrar
          }
        </button>

        <div style="display:flex; justify-content:space-between; font-size:12px; margin-top:4px">
          <a routerLink="/login" style="color:var(--blue); text-decoration:none">Recuperar password</a>
          <span class="mini">v2026.09 · Africa/Luanda</span>
        </div>
      </form>

      <div style="margin-top:18px; padding:12px; background:var(--surface-3); border:1px solid var(--border); border-radius:10px">
        <p class="mini" style="font-weight:700"><i class="fa-solid fa-circle-info"></i> Demo 2FA</p>
        <p class="mini" style="margin-top:4px">Use <b>2fa@ortreport.ao</b> ou password <b>2fa</b> para testar verificação em dois passos (código <b>123456</b>).</p>
      </div>

      <div style="margin-top:16px; text-align:center">
        <p class="mini">Utilizadores demo:</p>
        <div class="pill-row" style="justify-content:center; margin-top:8px">
          <span class="badge red">ADMIN — edivana@ortreport.ao</span>
          <span class="badge violet">TECHNICAL — mario@ortreport.ao</span>
          <span class="badge blue">USER — ana@ortreport.ao</span>
        </div>
      </div>
    </app-auth-layout>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = 'edivana@ortreport.ao';
  password = 'ortreport';
  loading = signal(false);
  error = signal<string | null>(null);

  login(): void {
    this.error.set(null);
    if (!this.email || !this.password) {
      this.error.set('Preencha email e password.');
      return;
    }
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.requiresTwoFactor) {
          void this.router.navigate(['/two-factor'], { state: { challenge: res.challenge } });
        } else {
          void this.router.navigateByUrl('/dashboard');
        }
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(this.toMessage(err));
      },
    });
  }

  private toMessage(err: unknown): string {
    if (err !== null && typeof err === 'object' && 'message' in err) {
      const m = (err as { message: unknown }).message;
      if (typeof m === 'string') return m;
    }
    return 'Não foi possível iniciar sessão. Tente novamente.';
  }
}
