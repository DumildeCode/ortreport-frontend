import { Injectable } from '@angular/core';
import { Observable, of, throwError, delay } from 'rxjs';
import {
  TwoFactorChallenge,
  TwoFactorSetup,
  TwoFactorVerifyResponse,
  RecoveryCodesResponse,
  TwoFactorStatus,
} from '../models/two-factor.model';
import { ApiError } from '../models/pagination.model';

@Injectable({ providedIn: 'root' })
export class TwoFactorApiService {
  private status: TwoFactorStatus = {
    enabled: false,
    method: null,
    enabledAt: null,
    recoveryCodesRemaining: null,
  };

  private readonly mockSecret = 'JBSWY3DPEHPK3PXP';
  private readonly mockOtpauthUri =
    'otpauth://totp/ORTReport:edivana@ortreport.ao?secret=JBSWY3DPEHPK3PXP&issuer=ORTReport';

  private activeChallenge: TwoFactorChallenge | null = null;

  getStatus(): Observable<TwoFactorStatus> {
    return of({ ...this.status }).pipe(delay(250));
  }

  setup(): Observable<TwoFactorSetup> {
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    return of({
      secret: this.mockSecret,
      otpauthUri: this.mockOtpauthUri,
      expiresAt,
    }).pipe(delay(400));
  }

  verifySetup(code: string): Observable<RecoveryCodesResponse> {
    if (!this.isValidTotp(code)) {
      return throwError(() => this.toApiError(422, 'INVALID_CODE', 'Código inválido. Verifique o código e tente novamente.'));
    }
    this.status = {
      enabled: true,
      method: 'TOTP',
      enabledAt: new Date().toISOString(),
      recoveryCodesRemaining: 8,
    };
    const codes = this.generateRecoveryCodes();
    return of({ codes: codes.map((c) => ({ code: c })), generatedAt: new Date().toISOString() }).pipe(delay(500));
  }

  createChallenge(methods: readonly ['TOTP'] = ['TOTP']): Observable<TwoFactorChallenge> {
    const challenge: TwoFactorChallenge = {
      requiresTwoFactor: true,
      challengeId: 'ch_' + Math.random().toString(36).slice(2, 10),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      methods,
      attemptsRemaining: 3,
    };
    this.activeChallenge = challenge;
    return of({ ...challenge }).pipe(delay(300));
  }

  verifyChallenge(challengeId: string, code: string): Observable<TwoFactorVerifyResponse> {
    const challenge = this.activeChallenge;
    if (!challenge || challenge.challengeId !== challengeId) {
      return throwError(() => this.toApiError(401, 'EXPIRED_CHALLENGE', 'Este código de verificação expirou.'));
    }
    if (new Date(challenge.expiresAt).getTime() < Date.now()) {
      return throwError(() => this.toApiError(401, 'EXPIRED_CHALLENGE', 'Este código de verificação expirou.'));
    }
    if (challenge.attemptsRemaining !== undefined && challenge.attemptsRemaining <= 0) {
      return throwError(() => this.toApiError(403, 'LOCKED_CHALLENGE', 'Por segurança, esta tentativa foi bloqueada.'));
    }
    if (!this.isValidTotp(code)) {
      if (this.activeChallenge) {
        const remaining = (this.activeChallenge.attemptsRemaining ?? 3) - 1;
        this.activeChallenge = { ...this.activeChallenge, attemptsRemaining: remaining };
        if (remaining <= 0) {
          return throwError(() => this.toApiError(403, 'LOCKED_CHALLENGE', 'Por segurança, esta tentativa foi bloqueada.', 0));
        }
        return throwError(() => this.toApiError(422, 'INVALID_CODE', 'Código inválido. Verifique o código e tente novamente.', remaining));
      }
      return throwError(() => this.toApiError(422, 'INVALID_CODE', 'Código inválido. Verifique o código e tente novamente.'));
    }
    this.activeChallenge = null;
    return of({ verified: true as const, token: 'mock-jwt-' + Date.now() }).pipe(delay(400));
  }

  verifyRecoveryCode(challengeId: string, code: string): Observable<TwoFactorVerifyResponse> {
    const normalized = code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    const valid = /^[A-Z0-9]{4,10}(-[A-Z0-9]{4,10})?$/.test(code.trim()) || normalized.length >= 8;
    if (!valid || normalized === 'INVALID') {
      return throwError(() => this.toApiError(422, 'INVALID_CODE', 'Código inválido. Verifique o código e tente novamente.'));
    }
    if (!this.activeChallenge || this.activeChallenge.challengeId !== challengeId) {
      return throwError(() => this.toApiError(401, 'EXPIRED_CHALLENGE', 'Este código de verificação expirou.'));
    }
    this.activeChallenge = null;
    return of({ verified: true as const, token: 'mock-jwt-recovery-' + Date.now() }).pipe(delay(400));
  }

  disable(password: string, code: string): Observable<void> {
    if (!password || !code) {
      return throwError(() => this.toApiError(422, 'VALIDATION_ERROR', 'Preencha password e código.'));
    }
    if (!this.isValidTotp(code)) {
      return throwError(() => this.toApiError(422, 'INVALID_CODE', 'Código inválido. Verifique o código e tente novamente.'));
    }
    this.status = { enabled: false, method: null, enabledAt: null, recoveryCodesRemaining: null };
    return of(void 0).pipe(delay(400));
  }

  regenerateRecoveryCodes(): Observable<RecoveryCodesResponse> {
    if (!this.status.enabled) {
      return throwError(() => this.toApiError(403, 'UNAUTHORIZED', 'Não tem autorização para realizar esta operação.'));
    }
    const codes = this.generateRecoveryCodes();
    this.status = { ...this.status, recoveryCodesRemaining: 8 };
    return of({ codes: codes.map((c) => ({ code: c })), generatedAt: new Date().toISOString() }).pipe(delay(500));
  }

  private isValidTotp(code: string): boolean {
    return code === '123456' || code === '000000';
  }

  private generateRecoveryCodes(): readonly string[] {
    return ['ABCD-1234', 'EFGH-5678', 'IJKL-9012', 'MNOP-3456', 'QRST-7890', 'UVWX-2345', 'YZAB-6789', 'CDEF-0123'] as const;
  }

  private toApiError(status: number, code: string, message: string, attemptsRemaining?: number): ApiError {
    return {
      status,
      code,
      message,
      details: attemptsRemaining !== undefined ? [`${attemptsRemaining}`] : undefined,
      traceId: 'trace-' + Math.random().toString(36).slice(2, 7),
    };
  }
}
