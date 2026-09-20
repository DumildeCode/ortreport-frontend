import { Component, signal, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PasswordFieldComponent } from '../../../shared/components/auth/password-field.component';
import { AuthErrorComponent } from '../../../shared/components/auth/auth-error.component';
import { AuthSubmitButtonComponent } from '../../../shared/components/auth/auth-submit-button.component';

@Component({
  selector: 'app-register-form',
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
    <div style="animation: fadeIn 0.28s var(--ease)">
      <div style="margin-bottom:26px">
        <div class="auth-logo-wrap" style="animation: fadeIn 0.36s var(--ease), pageIn 0.32s var(--ease)">
          <img src="logo-ligth.png" alt="ORTReport" class="brand-logo logo-light auth-logo-large" />
          <img src="logo-dark.png" alt="ORTReport" class="brand-logo logo-dark auth-logo-large" />
        </div>
        <h1 style="font-size:22px; font-weight:800; letter-spacing:-0.3px; margin-top:18px">Criar conta</h1>
        <p class="mini" style="margin-top:6px; font-size:13px">Comece a gerir a sua empresa.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate style="display:flex; flex-direction:column; gap:16px">
        <div class="form-group">
          <label for="name">Nome</label>
          <input id="name" type="text" formControlName="name" placeholder="O seu nome" autocomplete="name" required />
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" placeholder="nome@empresa.ao" autocomplete="email" required />
        </div>

        <app-password-field label="Palavra-passe" inputId="password" placeholder="••••••••" autocomplete="new-password" [value]="passwordValue" (valueChange)="form.controls.password.setValue($event)" />
        <app-password-field label="Confirmar palavra-passe" inputId="confirm" placeholder="••••••••" autocomplete="new-password" [value]="confirmValue" (valueChange)="form.controls.confirm.setValue($event)" />

        <app-auth-error [message]="error()" />

        <app-auth-submit-button label="Criar conta" loadingLabel="Criando..." [loading]="loading()" [disabled]="form.invalid || loading()" />
      </form>

      <p class="mini" style="text-align:center; margin-top:18px">
        Já tem uma conta?
        <a routerLink="/login" style="color:var(--blue); font-weight:600; text-decoration:none">Entrar</a>
      </p>
    </div>
  `,
})
export class RegisterFormComponent {
  loading = signal(false);
  error = signal<string | null>(null);

  form = new FormGroup({
    name: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
    confirm: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
  });

  get passwordValue(): string {
    return this.form.controls.password.value;
  }

  get confirmValue(): string {
    return this.form.controls.confirm.value;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.form.controls.password.value !== this.form.controls.confirm.value) {
      this.error.set('Palavras-passe não coincidem.');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    // Simulação — API real seria chamada aqui
    setTimeout(() => {
      this.loading.set(false);
      this.error.set('Registo por convite. Contacte o administrador.');
    }, 700);
  }
}
