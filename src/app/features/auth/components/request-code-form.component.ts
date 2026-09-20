import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthErrorComponent } from '../../../shared/components/auth/auth-error.component';
import { AuthSubmitButtonComponent } from '../../../shared/components/auth/auth-submit-button.component';

@Component({
  selector: 'app-request-code-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthErrorComponent, AuthSubmitButtonComponent],
  template: `
    <div style="animation: fadeIn 0.28s var(--ease)">
      <div style="margin-bottom:22px">
        <div class="auth-logo-wrap" style="animation: fadeIn 0.36s var(--ease)">
          <img src="logo-ligth.png" alt="ORTReport" class="brand-logo logo-light" style="width:168px; height:auto" />
          <img src="logo-dark.png" alt="ORTReport" class="brand-logo logo-dark" style="width:168px; height:auto" />
        </div>
        <h1 style="font-size:22px; font-weight:800; margin-top:18px">Recuperar palavra-passe</h1>
        <p class="mini" style="margin-top:6px; font-size:13px">Enviaremos instruções para o seu email.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate style="display:flex; flex-direction:column; gap:16px">
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" placeholder="nome@empresa.ao" autocomplete="email" required />
        </div>

        <app-auth-error [message]="error()" />
        @if (success()) {
          <div style="padding:10px 12px; background:var(--green-soft); border:1px solid #DCFCE7; border-radius:8px; color:var(--green-ink); font-size:12.5px" role="status">
            Se o email existir, receberá instruções em breve.
          </div>
        }

        <app-auth-submit-button label="Enviar instruções" loadingLabel="Enviando..." [loading]="loading()" [disabled]="form.invalid || loading()" />
      </form>

      <p class="mini" style="text-align:center; margin-top:18px">
        <a routerLink="/login" style="color:var(--blue); font-weight:600; text-decoration:none">Voltar ao login</a>
      </p>
    </div>
  `,
  styles: [
    `
      .auth-logo-wrap img {
        width: 168px;
        height: auto;
        max-width: 100%;
      }
      @media (max-width: 600px) {
        .auth-logo-wrap img {
          width: 148px;
        }
      }
    `,
  ],
})
export class RequestCodeFormComponent {
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  form = new FormGroup({
    email: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.success.set(false);
    setTimeout(() => {
      this.loading.set(false);
      this.success.set(true);
    }, 700);
  }
}
