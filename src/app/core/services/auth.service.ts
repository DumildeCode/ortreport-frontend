import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, delay, switchMap, throwError } from 'rxjs';
import { SessionService } from './session.service';
import { TwoFactorApiService } from './two-factor-api.service';
import { TwoFactorChallenge } from '../models/two-factor.model';

export type LoginResult =
  | { readonly requiresTwoFactor: false; readonly token: string }
  | { readonly requiresTwoFactor: true; readonly challenge: TwoFactorChallenge };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly twoFactorApi = inject(TwoFactorApiService);

  private readonly pendingChallenge = signal<TwoFactorChallenge | null>(null);
  readonly challenge = this.pendingChallenge.asReadonly();

  isAuthenticated(): boolean {
    return this.session.isAuthenticated();
  }

  login(email: string, password: string): Observable<LoginResult> {
    const requires2FA = email.toLowerCase().includes('2fa') || password === '2fa';
    if (!email || !password) {
      return throwError(() => ({ status: 422, code: 'VALIDATION_ERROR', message: 'Preencha email e password.' }));
    }
    if (requires2FA) {
      return this.twoFactorApi.createChallenge().pipe(
        switchMap((challenge) => {
          this.pendingChallenge.set(challenge);
          return of({ requiresTwoFactor: true as const, challenge });
        }),
      );
    }
    return of({ requiresTwoFactor: false as const, token: 'mock-jwt-' + Date.now() }).pipe(
      delay(500),
      switchMap((res) => {
        this.setMockSession();
        this.session.setToken(res.token);
        return of(res);
      }),
    );
  }

  verifyTwoFactor(challengeId: string, code: string): Observable<string> {
    return this.twoFactorApi.verifyChallenge(challengeId, code).pipe(
      switchMap((res) => {
        this.setMockSession();
        this.session.setToken(res.token);
        this.pendingChallenge.set(null);
        return of(res.token);
      }),
    );
  }

  verifyRecoveryCode(challengeId: string, code: string): Observable<string> {
    return this.twoFactorApi.verifyRecoveryCode(challengeId, code).pipe(
      switchMap((res) => {
        this.setMockSession();
        this.session.setToken(res.token);
        this.pendingChallenge.set(null);
        return of(res.token);
      }),
    );
  }

  private setMockSession(): void {
    this.session.setUser({
      id: 'U-001',
      name: 'Edivana Vunge',
      email: 'edivana@ortreport.ao',
      role: 'ADMIN',
      avatar: 'EV',
    });
    this.session.setCompany({
      id: '1',
      name: 'Kianda Trading Lda',
      nif: '5417896320',
      regime: 'GERAL',
      exercicio: 2026,
      moeda: 'AOA',
      status: 'ACTIVA',
    });
  }

  setChallenge(challenge: TwoFactorChallenge | null): void {
    this.pendingChallenge.set(challenge);
  }

  completeLogin(token: string): void {
    this.session.setToken(token);
    this.pendingChallenge.set(null);
  }

  logout(): void {
    this.session.clear();
    this.pendingChallenge.set(null);
    void this.router.navigate(['/login']);
  }
}
