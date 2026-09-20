import { Component, OnInit, OnDestroy, signal, inject, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthLayoutComponent } from '../../../layout/auth-layout/auth-layout.component';
import { OtpInputComponent } from '../../../shared/components/otp-input/otp-input.component';
import { TwoFactorApiService } from '../../../core/services/two-factor-api.service';
import { AuthService } from '../../../core/services/auth.service';
import { TwoFactorChallenge } from '../../../core/models/two-factor.model';

@Component({
  selector: 'app-two-factor-challenge',
  standalone: true,
  imports: [AuthLayoutComponent, OtpInputComponent],
  template: `
    <app-auth-layout image="login.png">
      <div style="text-align:center; margin-bottom:18px">
        <img src="logo-dark.png" alt="ORTReport" style="height:36px; margin-bottom:10px" />
        <h2 style="font-size:18px; font-weight:800">Verificação em dois passos</h2>
        <p class="mini" style="margin-top:6px">
          @if (!recoveryMode()) {
            Abra o seu aplicativo autenticador e introduza o código de 6 dígitos
          } @else {
            Introduza o seu código de recuperação
          }
        </p>
        <p class="mini" style="margin-top:6px; color:var(--muted-2)">Esta etapa protege a sua conta.</p>
      </div>

      @if (expired()) {
        <div class="card" style="text-align:center; background:var(--red-soft); border-color:#FECACA">
          <i class="fa-solid fa-clock" style="color:var(--red); font-size:22px"></i>
          <p style="font-weight:700; margin-top:8px">Este código de verificação expirou.</p>
          <button class="btn primary" style="margin-top:12px; justify-content:center" type="button" (click)="backToLogin()">Voltar ao início</button>
        </div>
      } @else if (locked()) {
        <div class="card" style="text-align:center; background:var(--red-soft)">
          <i class="fa-solid fa-lock" style="color:var(--red); font-size:22px"></i>
          <p style="font-weight:700; margin-top:8px">Por segurança, esta tentativa foi bloqueada.</p>
          <button class="btn primary" style="margin-top:12px" type="button" (click)="backToLogin()">Voltar ao login</button>
        </div>
      } @else {
        @if (!recoveryMode()) {
          <div style="animation: fadeIn 0.24s var(--ease)">
            <label class="mini" style="font-weight:700" id="otp-label">Código de 6 dígitos</label>
            <div style="margin-top:8px">
              <app-otp-input
                [hasError]="!!error()"
                [hasSuccess]="success()"
                [disabled]="submitting() || expired() || locked()"
                (codeChange)="onCodeChange($event)"
                (completed)="onCompleted($event)"
              />
            </div>

            @if (expiresAt()) {
              <p class="mini" style="text-align:center; margin-top:10px" aria-live="polite">
                Código válido por: <b>{{ countdown() }}</b>
              </p>
            }

            @if (error()) {
              <p class="mini" style="color:var(--red); margin-top:8px; text-align:center" role="alert" aria-live="polite">{{ error() }}</p>
            }
            @if (attemptsRemaining() !== null) {
              <p class="mini" style="text-align:center; margin-top:6px">Restam {{ attemptsRemaining() }} tentativas.</p>
            }

            <button
              class="btn primary"
              style="width:100%; margin-top:16px; justify-content:center"
              type="button"
              [disabled]="submitting() || code().length !== 6"
              (click)="verify()"
            >
              @if (submitting()) {
                <i class="fa-solid fa-spinner fa-spin"></i> Verificando...
              } @else {
                Verificar
              }
            </button>

            <div style="text-align:center; margin-top:14px">
              <button class="btn ghost sm" type="button" (click)="toggleRecovery()">Usar código de recuperação</button>
            </div>
          </div>
        } @else {
          <div style="animation: fadeIn 0.24s var(--ease)">
            <div class="form-group">
              <label for="recovery-input">Código de recuperação</label>
              <input
                id="recovery-input"
                type="text"
                placeholder="ABCD-1234"
                [value]="recoveryCode()"
                (input)="onRecoveryInput($event)"
                autocomplete="off"
                [disabled]="submitting()"
                style="text-transform:uppercase"
              />
            </div>
            @if (error()) {
              <p class="mini" style="color:var(--red); margin-top:8px" role="alert">{{ error() }}</p>
            }
            <button class="btn primary" style="width:100%; margin-top:14px; justify-content:center" type="button" [disabled]="submitting() || !recoveryCode().trim()" (click)="verifyRecovery()">
              @if (submitting()) {
                <i class="fa-solid fa-spinner fa-spin"></i> Verificando...
              } @else {
                Confirmar
              }
            </button>
            <div style="text-align:center; margin-top:14px">
              <button class="btn ghost sm" type="button" (click)="toggleRecovery()">Voltar para código autenticador</button>
            </div>
          </div>
        }
      }
    </app-auth-layout>
  `,
})
export class TwoFactorChallengePage implements OnInit, OnDestroy {
  private readonly api = inject(TwoFactorApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  challenge = signal<TwoFactorChallenge | null>(null);
  expiresAt = signal<string | null>(null);
  countdown = signal('05:00');
  code = signal('');
  recoveryCode = signal('');
  recoveryMode = signal(false);
  submitting = signal(false);
  error = signal<string | null>(null);
  success = signal(false);
  attemptsRemaining = signal<number | null>(null);
  expired = signal(false);
  locked = signal(false);

  private timer: ReturnType<typeof setInterval> | null = null;

  remainingAttempts = computed(() => this.attemptsRemaining());

  ngOnInit(): void {
    const state = history.state as { challenge?: TwoFactorChallenge } | undefined;
    const ch = state?.challenge ?? this.auth.challenge();
    if (ch && ch.challengeId) {
      this.setChallenge(ch);
    } else {
      void this.router.navigateByUrl('/login');
    }
  }

  ngOnDestroy(): void {
    this.clearTimer();
    this.code.set('');
    this.recoveryCode.set('');
  }

  setChallenge(ch: TwoFactorChallenge): void {
    this.challenge.set(ch);
    this.expiresAt.set(ch.expiresAt);
    this.attemptsRemaining.set(ch.attemptsRemaining ?? null);
    this.startCountdown(ch.expiresAt);
  }

  startCountdown(expiresAt: string): void {
    this.clearTimer();
    const update = (): void => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) {
        this.countdown.set('00:00');
        this.expired.set(true);
        this.clearTimer();
        return;
      }
      const sec = Math.floor(diff / 1000);
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      this.countdown.set(`${m}:${s}`);
    };
    update();
    this.timer = setInterval(update, 1000);
  }

  clearTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  onCodeChange(code: string): void {
    this.code.set(code.replace(/\D/g, '').slice(0, 6));
    this.error.set(null);
    this.success.set(false);
  }

  onCompleted(code: string): void {
    this.code.set(code);
    // auto-verify opcional — aguardar clique para evitar submit acidental
  }

  onRecoveryInput(event: Event): void {
    const v = (event.target as HTMLInputElement).value;
    this.recoveryCode.set(v);
    this.error.set(null);
  }

  toggleRecovery(): void {
    this.recoveryMode.update((v) => !v);
    this.error.set(null);
    this.code.set('');
    this.recoveryCode.set('');
  }

  verify(): void {
    const ch = this.challenge();
    const c = this.code();
    if (!ch || c.length !== 6) {
      this.error.set('Introduza o código de 6 dígitos.');
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    this.auth.verifyTwoFactor(ch.challengeId, c).subscribe({
      next: () => {
        this.success.set(true);
        this.submitting.set(false);
        this.clearSensitive();
        void this.router.navigateByUrl('/dashboard');
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        this.handleError(err);
      },
    });
  }

  verifyRecovery(): void {
    const ch = this.challenge();
    const rc = this.recoveryCode().trim();
    if (!ch || !rc) {
      this.error.set('Introduza o código de recuperação.');
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    this.auth.verifyRecoveryCode(ch.challengeId, rc).subscribe({
      next: () => {
        this.submitting.set(false);
        this.clearSensitive();
        void this.router.navigateByUrl('/dashboard');
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        this.handleError(err);
      },
    });
  }

  backToLogin(): void {
    this.clearSensitive();
    void this.router.navigateByUrl('/login');
  }

  private handleError(err: unknown): void {
    let message = 'Código inválido. Verifique o código e tente novamente.';
    let attempts: number | null = null;
    let expired = false;
    let locked = false;

    if (err !== null && typeof err === 'object' && 'message' in err) {
      const e = err as { message?: unknown; code?: unknown; status?: unknown; details?: unknown };
      if (typeof e.message === 'string') message = e.message;
      if (e.code === 'EXPIRED_CHALLENGE') expired = true;
      if (e.code === 'LOCKED_CHALLENGE') locked = true;
      if (e.status === 429) message = 'Demasiadas tentativas. Aguarde e tente novamente.';
      else if (e.status === 403 && !locked) message = 'Não tem autorização para realizar esta operação.';
      else if (e.status === 409) message = 'Esta operação já foi concluída.';
      else if (e.status === 422) message = 'Código inválido. Verifique o código e tente novamente.';
      if (Array.isArray(e.details) && e.details[0] !== undefined) {
        const n = Number(e.details[0]);
        if (!Number.isNaN(n)) attempts = n;
      } else if ('attemptsRemaining' in e && typeof (e as { attemptsRemaining?: unknown }).attemptsRemaining === 'number') {
        attempts = (e as { attemptsRemaining: number }).attemptsRemaining;
      }
    }

    this.error.set(message);
    if (attempts !== null) this.attemptsRemaining.set(attempts);
    if (expired) this.expired.set(true);
    if (locked) this.locked.set(true);
  }

  private clearSensitive(): void {
    this.code.set('');
    this.recoveryCode.set('');
    this.clearTimer();
  }
}
