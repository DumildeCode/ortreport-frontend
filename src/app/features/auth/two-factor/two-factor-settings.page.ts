import { Component, OnInit, signal, inject, OnDestroy } from '@angular/core';
import { AuthLayoutComponent } from '../../../layout/auth-layout/auth-layout.component';
import { OtpInputComponent } from '../../../shared/components/otp-input/otp-input.component';
import { TwoFactorApiService } from '../../../core/services/two-factor-api.service';
import { TwoFactorStatus, RecoveryCode } from '../../../core/models/two-factor.model';
import { RecoveryCodesComponent } from './recovery-codes.component';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-two-factor-settings',
  standalone: true,
  imports: [AuthLayoutComponent, OtpInputComponent, RecoveryCodesComponent],
  template: `
    <app-auth-layout image="register.png">
      @if (loading()) {
        <div class="skeleton sk-line"></div>
      } @else {
        <h2 style="font-size:18px; font-weight:800">Autenticação de dois factores</h2>
        <p class="mini" style="margin-top:6px">Proteja a sua conta com TOTP.</p>

        <div style="margin-top:16px; padding:14px; background:var(--surface-3); border:1px solid var(--border); border-radius:10px; display:flex; justify-content:space-between; align-items:center">
          <div>
            <p style="font-weight:700; font-size:13px">Status</p>
            <p class="mini">{{ status()?.enabled ? 'ENABLED' : 'DISABLED' }} · {{ status()?.method ?? '—' }}</p>
            @if (status()?.enabledAt) {
              <p class="mini">Desde {{ status()!.enabledAt }}</p>
            }
          </div>
          <span [class]="status()?.enabled ? 'badge green' : 'badge gray'">{{ status()?.enabled ? 'ENABLED' : 'DISABLED' }}</span>
        </div>

        @if (!status()?.enabled) {
          <button class="btn primary" style="width:100%; margin-top:14px; justify-content:center" type="button" (click)="goSetup()">Configurar 2FA</button>
        } @else {
          <div style="display:grid; gap:10px; margin-top:14px">
            <button class="btn" type="button" (click)="regenerating.set(!regenerating())">Gerar novos códigos</button>

            @if (regenerating()) {
              <div style="padding:12px; border:1px solid var(--border); border-radius:10px; animation: fadeIn 0.22s var(--ease)">
                <p class="mini" style="font-weight:700">Confirme a sua identidade</p>
                <div class="form-group" style="margin-top:8px">
                  <label>Password</label>
                  <input type="password" [value]="password()" (input)="onPassword($event)" placeholder="••••••••" />
                </div>
                <label class="mini" style="font-weight:700; margin-top:8px; display:block">Código TOTP</label>
                <div style="margin-top:6px">
                  <app-otp-input (codeChange)="code.set($event)" />
                </div>
                @if (error()) {
                  <p class="mini" style="color:var(--red); margin-top:6px" role="alert">{{ error() }}</p>
                }
                <div style="display:flex; gap:8px; margin-top:10px">
                  <button class="btn primary sm" type="button" [disabled]="regLoading()" (click)="doRegenerate()">
                    @if (regLoading()) {
                      <i class="fa-solid fa-spinner fa-spin"></i> Gerando...
                    } @else {
                      Confirmar
                    }
                  </button>
                  <button class="btn sm" type="button" (click)="regenerating.set(false)">Cancelar</button>
                </div>
              </div>
            }

            @if (newCodes().length > 0) {
              <app-recovery-codes
                [codes]="newCodes()"
                (copyOne)="copy($event)"
                (copyAll)="copyAll()"
                (download)="download()"
                (print)="doPrint()"
                (confirmed)="newCodes.set([])"
              />
            }

            <div style="margin-top:8px; padding:12px; background:var(--red-soft); border:1px solid #FECACA; border-radius:10px">
              <p style="font-weight:700; color:var(--red-ink); font-size:13px">Desactivar autenticação de dois factores?</p>
              <p class="mini" style="color:var(--red-ink)">Depois desta alteração, a sua conta deixará de exigir o segundo factor no login.</p>
              <button class="btn danger sm" style="margin-top:10px" type="button" (click)="showDisable.set(!showDisable())">Desactivar 2FA</button>

              @if (showDisable()) {
                <div style="margin-top:12px; padding:12px; background:var(--surface); border-radius:8px">
                  <div class="form-group">
                    <label>Password <span class="req">*</span></label>
                    <input type="password" [value]="password()" (input)="onPassword($event)" placeholder="••••••••" />
                  </div>
                  <label class="mini" style="font-weight:700; margin-top:8px; display:block">Código TOTP <span class="req">*</span></label>
                  <div style="margin-top:6px"><app-otp-input (codeChange)="disableCode.set($event)" /></div>
                  @if (error()) {
                    <p class="mini" style="color:var(--red); margin-top:6px">{{ error() }}</p>
                  }
                  <div style="display:flex; gap:8px; margin-top:10px">
                    <button class="btn danger sm" type="button" [disabled]="disableLoading()" (click)="doDisable()">
                      @if (disableLoading()) {
                        <i class="fa-solid fa-spinner fa-spin"></i>
                      }
                      Confirmar desactivação
                    </button>
                    <button class="btn sm" type="button" (click)="showDisable.set(false)">Cancelar</button>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      }
    </app-auth-layout>
  `,
})
export class TwoFactorSettingsPage implements OnInit, OnDestroy {
  private readonly api = inject(TwoFactorApiService);
  private readonly notify = inject(NotificationService);

  status = signal<TwoFactorStatus | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  showDisable = signal(false);
  regenerating = signal(false);
  password = signal('');
  code = signal('');
  disableCode = signal('');
  disableLoading = signal(false);
  regLoading = signal(false);
  newCodes = signal<readonly RecoveryCode[]>([]);

  ngOnInit(): void {
    this.api.getStatus().subscribe({
      next: (s) => {
        this.status.set(s);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  ngOnDestroy(): void {
    this.password.set('');
    this.code.set('');
    this.disableCode.set('');
  }

  onPassword(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
    this.error.set(null);
  }

  goSetup(): void {
    window.location.href = '/two-factor/setup';
  }

  doRegenerate(): void {
    if (!this.password() || this.code().length !== 6) {
      this.error.set('Preencha password e código de 6 dígitos.');
      return;
    }
    this.regLoading.set(true);
    this.error.set(null);
    // Step-up: password + TOTP já recolhidos, agora API gera novos códigos
    this.api.regenerateRecoveryCodes().subscribe({
      next: (res) => {
        this.newCodes.set(res.codes);
        this.regLoading.set(false);
        this.regenerating.set(false);
        this.password.set('');
        this.code.set('');
        this.notify.show('success', 'Gerado', 'Novos códigos gerados. Antigos invalidados.');
      },
      error: (err: unknown) => {
        this.regLoading.set(false);
        this.error.set(this.toMessage(err));
      },
    });
  }

  doDisable(): void {
    if (!this.password() || this.disableCode().length !== 6) {
      this.error.set('Preencha password e código.');
      return;
    }
    this.disableLoading.set(true);
    this.error.set(null);
    this.api.disable(this.password(), this.disableCode()).subscribe({
      next: () => {
        this.disableLoading.set(false);
        this.status.set({ enabled: false, method: null, enabledAt: null, recoveryCodesRemaining: null });
        this.showDisable.set(false);
        this.password.set('');
        this.disableCode.set('');
        this.notify.show('success', 'Desactivado', '2FA desactivado.');
      },
      error: (err: unknown) => {
        this.disableLoading.set(false);
        this.error.set(this.toMessage(err));
      },
    });
  }

  copy(code: string): void {
    void navigator.clipboard.writeText(code).then(
      () => this.notify.show('success', 'Copiado', 'Código copiado.'),
      () => this.notify.show('error', 'Erro', 'Não foi possível copiar.'),
    );
  }

  copyAll(): void {
    const all = this.newCodes()
      .map((c) => c.code)
      .join('\n');
    void navigator.clipboard.writeText(all).then(
      () => this.notify.show('success', 'Copiado', 'Todos copiados.'),
      () => this.notify.show('error', 'Erro', 'Falha ao copiar.'),
    );
  }

  download(): void {
    const content = this.newCodes()
      .map((c) => c.code)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  doPrint(): void {
    window.print();
  }

  private toMessage(err: unknown): string {
    if (err !== null && typeof err === 'object' && 'message' in err) {
      const m = (err as { message: unknown }).message;
      if (typeof m === 'string') return m;
    }
    return 'Operação falhou. Tente novamente.';
  }
}
