import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, catchError, map, switchMap, throwError } from 'rxjs';
import { SessionService } from './session.service';
import { TwoFactorApiService } from './two-factor-api.service';
import { TwoFactorChallenge } from '../models/two-factor.model';

export type LoginResult =
  | { readonly requiresTwoFactor: false; readonly token: string }
  | { readonly requiresTwoFactor: true; readonly challenge: TwoFactorChallenge };

interface AuthenticateResponse {
  readonly message: string;
  readonly accessToken: string;
  readonly userRole: string;
}

interface LoginError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly twoFactorApi = inject(TwoFactorApiService);
  private readonly http = inject(HttpClient);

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
    return this.http
      .post<AuthenticateResponse>('/api/users/authenticate', { email, password })
      .pipe(
        map((res): LoginResult => {
          this.setMockSession();
          this.session.setToken(res.accessToken);
          return { requiresTwoFactor: false, token: res.accessToken };
        }),
        catchError((err: unknown) => throwError(() => this.toLoginError(err))),
      );
  }

  private toLoginError(err: unknown): LoginError {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 400 || err.status === 401) {
        return { status: err.status, code: 'INVALID_CREDENTIALS', message: 'Email ou palavra-passe inválidos.' };
      }
      let message = 'Não foi possível autenticar. Tente novamente.';
      const body: unknown = err.error;
      if (body !== null && typeof body === 'object' && 'message' in body) {
        const m = (body as { readonly message: unknown }).message;
        if (typeof m === 'string' && m.trim().length > 0) {
          message = m;
        }
      }
      if (err.status === 0) {
        message = 'Não foi possível ligar ao servidor. Tente novamente.';
      }
      return { status: err.status, code: 'AUTH_ERROR', message };
    }
    return { status: 0, code: 'NETWORK_ERROR', message: 'Não foi possível ligar ao servidor. Tente novamente.' };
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
