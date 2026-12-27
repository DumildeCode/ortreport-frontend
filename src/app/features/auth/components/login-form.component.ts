import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PermissionService } from '../../../core/services/permission.service';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { PasswordFieldComponent } from '../../../shared/components/auth/password-field.component';
import { AuthErrorComponent } from '../../../shared/components/auth/auth-error.component';
import { AuthSubmitButtonComponent } from '../../../shared/components/auth/auth-submit-button.component';
import { FrontendApiError, isFrontendApiError } from '../../../core/errors/api-error.types';
import { parseApiError } from '../../../core/errors/api-error.mapper';

interface LoginFormValue {
  email: string;
  password: string;
}

function isInternalReturnUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.length === 0) return false;
  if (/^(https?:)?\/\//i.test(trimmed)) return false;
  if (trimmed.includes('://')) return false;
  if (!trimmed.startsWith('/')) return false;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return false;
  if (trimmed === '/login' || trimmed.startsWith('/login?') || trimmed === '/403' || trimmed === '/404') return false;
  return true;
}

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PasswordFieldComponent, AuthErrorComponent, AuthSubmitButtonComponent],
  styles: [
    `
      .auth-logo-large {
        width: 168px;
        height: auto;
        max-width: 100%;
      }
      .auth-logo-large.logo-light {
        display: block;
      }
      .auth-logo-large.logo-dark {
        display: none;
      }
      :host-context([data-theme='dark']) .auth-logo-large.logo-light {
        display: none;
      }
      :host-context([data-theme='dark']) .auth-logo-large.logo-dark {
        display: block;
      }
      @media (max-width: 600px) {
        .auth-logo-large {
          width: 148px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .auth-logo-wrap {
          animation: none !important;
        }
      }
    `,
  ],
  template: `
    <div class="login-form" style="animation: fadeIn 0.28s var(--ease)">
      <div style="margin-bottom:26px">
        <div class="auth-logo-wrap" style="animation: fadeIn 0.36s var(--ease), pageIn 0.32s var(--ease)">
          <img src="logo-ligth.png" alt="ORTReport" class="brand-logo logo-light auth-logo-large" />
          <img src="logo-dark.png" alt="ORTReport" class="brand-logo logo-dark auth-logo-large" />
        </div>
        <h1 style="font-size:22px; font-weight:800; letter-spacing:-0.3px; margin-top:18px">Bem-vindo de volta</h1>
        <p class="mini" style="margin-top:6px; font-size:13px">Entre na sua conta para continuar.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate style="display:flex; flex-direction:column; gap:16px" aria-label="Formulário de login">
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            placeholder="nome@empresa.ao"
            autocomplete="email"
            required
            [attr.aria-invalid]="emailControl.invalid && emailControl.touched ? 'true' : null"
            aria-describedby="email-error"
          />
          @if (emailControl.invalid && emailControl.touched) {
            <p id="email-error" class="mini" style="color:var(--red); margin-top:4px" role="alert">
              @if (emailControl.hasError('required')) {
                Email é obrigatório.
              } @else if (emailControl.hasError('email')) {
                Email inválido.
              }
            </p>
          }
        </div>

        <div>
          <app-password-field
            label="Palavra-passe"
            inputId="password"
            placeholder="••••••••"
            autocomplete="current-password"
            [value]="passwordControl.value"
            (valueChange)="passwordControl.setValue($event); passwordControl.markAsTouched()"
            [hasError]="passwordControl.invalid && passwordControl.touched"
          />
          @if (passwordControl.invalid && passwordControl.touched) {
            <p class="mini" style="color:var(--red); margin-top:4px" role="alert">Palavra-passe é obrigatória.</p>
          }
          <div style="text-align:right; margin-top:8px">
            <a routerLink="/request-code" style="font-size:12px; color:var(--blue); text-decoration:none">Esqueceu-se da palavra-passe?</a>
          </div>
        </div>

        <app-auth-error [message]="error()" />

        <app-auth-submit-button label="Entrar" loadingLabel="Entrando..." [loading]="loading()" [disabled]="form.invalid || loading()" />
      </form>

      <p class="mini" style="text-align:center; margin-top:18px">
        Ainda não tem uma conta?
        <a routerLink="/register" style="color:var(--blue); font-weight:600; text-decoration:none">Criar conta</a>
      </p>
    </div>
  `,
})
export class LoginFormComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly permissions = inject(PermissionService);
  private readonly companyContext = inject(CompanyContextService);

  loading = signal(false);
  error = signal<string | null>(null);

  form: FormGroup<{ email: FormControl<string>; password: FormControl<string> }> = new FormGroup({
    email: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
  });

  get emailControl(): FormControl<string> {
    return this.form.controls.email;
  }

  get passwordControl(): FormControl<string> {
    return this.form.controls.password;
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set(null);
    this.loading.set(true);
    const value: LoginFormValue = this.form.getRawValue();

    this.auth.login(value.email, value.password).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.requiresTwoFactor) {
          void this.router.navigate(['/two-factor'], { state: { challenge: res.challenge } });
        } else {
          // Carregar permissões e contexto após login sucesso antes de navegar
          this.permissions.loadPermissions();
          this.companyContext.loadCompanies();
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          const target = returnUrl && isInternalReturnUrl(returnUrl) ? returnUrl : '/dashboard';
          void this.router.navigateByUrl(target);
        }
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(this.toMessage(err));
      },
    });
  }

  private toMessage(err: unknown): string {
    const fe: FrontendApiError | null = isFrontendApiError(err) ? err : (() => {
      try {
        return parseApiError(err);
      } catch {
        return null;
      }
    })();

    if (fe) {
      // Prioridade: código conhecido + mensagem conhecida
      if (fe.status === 401) return 'Email ou palavra-passe incorretos. Verifique os dados e tente novamente.';
      // Backend devolve 400 INVALID_DATA ("Invalid credentials") quando o login falha
      if (fe.status === 400 && (fe.code === 'INVALID_DATA' || fe.message.toLowerCase().includes('invalid credentials'))) {
        return 'Email ou palavra-passe incorretos. Verifique os dados e tente novamente.';
      }
      if (fe.status === 429) {
        const retry = fe.retryAfterSeconds;
        return retry !== null && retry > 0 ? `Demasiadas tentativas. Tente novamente em ${retry} segundos.` : 'Demasiadas tentativas. Tente novamente mais tarde.';
      }
      if (fe.status === 0) return 'Não foi possível contactar o servidor. Tente novamente.';
      if (fe.code === 'VALIDATION_ERROR' && fe.details.length > 0) {
        return fe.details.map((d) => d.message).join(' ');
      }
      // Mensagem segura do backend (já sanitizada pelo mapper para 500)
      if (fe.message && fe.message.trim().length > 0) {
        // Para 500, mapper já devolveu genérica segura
        return fe.message;
      }
    }

    if (err !== null && typeof err === 'object' && 'message' in err) {
      const m = (err as { message: unknown }).message;
      if (typeof m === 'string' && m.trim().length > 0) {
        if (m.toLowerCase().includes('network') || m.toLowerCase().includes('ligar')) return 'Não foi possível ligar ao servidor. Tente novamente.';
        // Evitar expor stack trace
        if (m.length > 400 || m.toLowerCase().includes('exception')) return 'Ocorreu um erro inesperado. Tente novamente.';
        return m;
      }
    }
    return 'Email ou palavra-passe inválidos.';
  }
}
