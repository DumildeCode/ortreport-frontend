import { Component, OnInit, signal, inject, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthLayoutComponent } from '../../../layout/auth-layout/auth-layout.component';
import { TwoFactorApiService } from '../../../core/services/two-factor-api.service';
import { TwoFactorQrComponent } from '../../../shared/components/qr/qr.component';
import { OtpInputComponent } from '../../../shared/components/otp-input/otp-input.component';
import { RecoveryCodesComponent } from './recovery-codes.component';
import { TwoFactorSetup, RecoveryCode } from '../../../core/models/two-factor.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-two-factor-setup',
  standalone: true,
  imports: [AuthLayoutComponent, TwoFactorQrComponent, OtpInputComponent, RecoveryCodesComponent],
  template: `
    <app-auth-layout image="register.png">
      @if (step() === 'loading') {
        <div style="text-align:center; padding:20px">
          <div class="skeleton" style="width:80px; height:80px; border-radius:12px; margin:0 auto 14px"></div>
          <div class="skeleton sk-line" style="width:70%; margin:0 auto"></div>
        </div>
      } @else if (step() === 'setup') {
        <div style="animation: fadeUp 0.28s var(--ease)">
          <h2 style="font-size:18px; font-weight:800">Configurar autenticação de dois factores</h2>
          <p class="mini" style="margin-top:6px">Esta etapa protege a sua conta.</p>

          <ol class="mini" style="margin:14px 0 16px 18px; line-height:1.7">
            <li>Instale um aplicativo autenticador (Google Authenticator, Authy, 1Password).</li>
            <li>Leia o QR Code abaixo.</li>
            <li>Introduza o código de 6 dígitos.</li>
          </ol>

          <div style="display:grid; place-items:center; margin:14px 0">
            <app-two-factor-qr [otpauthUri]="setup()!.otpauthUri" />
          </div>

          <div style="margin:12px 0; text-align:center">
            <button class="btn ghost sm" type="button" (click)="showSecret.set(!showSecret())">
              {{ showSecret() ? 'Ocultar chave' : 'Não consegue ler o QR Code?' }}
            </button>
            @if (showSecret()) {
              <div style="margin-top:10px; padding:10px; background:var(--surface-3); border:1px solid var(--border); border-radius:8px; animation: fadeIn 0.22s var(--ease)">
                <p class="mini" style="font-weight:700">Chave manual (guarde com segurança)</p>
                <div style="display:flex; gap:8px; align-items:center; margin-top:8px">
                  <span class="code" style="flex:1; user-select:all">{{ setup()!.secret }}</span>
                  <button class="btn sm" type="button" (click)="copySecret()"><i class="fa-regular fa-copy"></i> Copiar</button>
                </div>
                <p class="mini" style="margin-top:8px; color:var(--amber-ink)">Não coloque esta chave em logs ou analytics.</p>
              </div>
            }
          </div>

          <div style="margin-top:16px">
            <label class="mini" style="font-weight:700" id="otp-label">Código de 6 dígitos</label>
            <div style="margin-top:8px">
              <app-otp-input [hasError]="!!error()" [hasSuccess]="false" (completed)="onCodeComplete($event)" />
            </div>
            @if (error()) {
              <p class="mini" style="color:var(--red); margin-top:8px" role="alert" aria-live="polite">{{ error() }}</p>
            }
          </div>

          <button class="btn primary" style="width:100%; margin-top:18px; justify-content:center" type="button" [disabled]="verifying() || code().length !== 6" (click)="verify()">
            @if (verifying()) {
              <i class="fa-solid fa-spinner fa-spin"></i> Verificando...
            } @else {
              Activar autenticação de dois factores
            }
          </button>
        </div>
      } @else if (step() === 'success') {
        <div style="text-align:center; animation: scaleIn 0.32s var(--ease)">
          <div style="width:56px; height:56px; border-radius:50%; background:var(--green-soft); color:var(--green); display:grid; place-items:center; margin:0 auto 12px">
            <i class="fa-solid fa-check"></i>
          </div>
          <h3 style="font-weight:800">Autenticação de dois factores activada.</h3>
          <p class="mini" style="margin-top:6px">Guarde os códigos abaixo — não serão mostrados novamente.</p>
        </div>
        <div style="margin-top:16px">
          <app-recovery-codes
            [codes]="recoveryCodes()"
            (copyOne)="copy($event)"
            (copyAll)="copyAll()"
            (download)="download()"
            (print)="doPrint()"
            (confirmed)="finish()"
          />
        </div>
      }
    </app-auth-layout>
  `,
})
export class TwoFactorSetupPage implements OnInit, OnDestroy {
  private readonly api = inject(TwoFactorApiService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  setup = signal<TwoFactorSetup | null>(null);
  step = signal<'loading' | 'setup' | 'success'>('loading');
  showSecret = signal(false);
  code = signal('');
  verifying = signal(false);
  error = signal<string | null>(null);
  recoveryCodes = signal<readonly RecoveryCode[]>([]);

  ngOnInit(): void {
    this.api.setup().subscribe({
      next: (s) => {
        this.setup.set(s);
        this.step.set('setup');
      },
      error: () => {
        this.error.set('Não foi possível iniciar a configuração. Tente novamente.');
        this.step.set('setup');
      },
    });
  }

  ngOnDestroy(): void {
    // Não guardar secret — limpar da memória
    this.setup.set(null);
    this.code.set('');
  }

  onCodeComplete(code: string): void {
    this.code.set(code);
    this.error.set(null);
  }

  verify(): void {
    const c = this.code();
    if (c.length !== 6) {
      this.error.set('Introduza o código de 6 dígitos.');
      return;
    }
    this.verifying.set(true);
    this.error.set(null);
    this.api.verifySetup(c).subscribe({
      next: (res) => {
        this.recoveryCodes.set(res.codes);
        this.verifying.set(false);
        this.step.set('success');
        this.code.set('');
      },
      error: (err: unknown) => {
        this.verifying.set(false);
        const msg = this.toMessage(err);
        this.error.set(msg);
      },
    });
  }

  copySecret(): void {
    const secret = this.setup()?.secret;
    if (!secret) return;
    void navigator.clipboard.writeText(secret).then(
      () => this.notify.show('success', 'Copiado', 'Chave copiada.'),
      () => this.notify.show('error', 'Erro', 'Não foi possível copiar.'),
    );
  }

  copy(code: string): void {
    void navigator.clipboard.writeText(code).then(
      () => this.notify.show('success', 'Copiado', 'Código copiado.'),
      () => this.notify.show('error', 'Erro', 'Clipboard não suportado.'),
    );
  }

  copyAll(): void {
    const all = this.recoveryCodes()
      .map((c) => c.code)
      .join('\n');
    void navigator.clipboard.writeText(all).then(
      () => this.notify.show('success', 'Copiado', 'Todos os códigos copiados.'),
      () => this.notify.show('error', 'Erro', 'Não foi possível copiar.'),
    );
  }

  download(): void {
    const content = this.recoveryCodes()
      .map((c) => c.code)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ortreport-recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
    this.notify.show('success', 'Descarregado', 'Ficheiro gerado localmente.');
  }

  doPrint(): void {
    window.print();
  }

  finish(): void {
    // Não guardar permanentemente — limpar
    this.recoveryCodes.set([]);
    void this.router.navigateByUrl('/login');
  }

  private toMessage(err: unknown): string {
    if (err !== null && typeof err === 'object' && 'message' in err) {
      const m = (err as { message: unknown }).message;
      if (typeof m === 'string') return m;
    }
    return 'Código inválido. Verifique o código e tente novamente.';
  }
}
