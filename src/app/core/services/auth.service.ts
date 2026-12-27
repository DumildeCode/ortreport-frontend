import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiConfigService } from './api-config.service';
import { SessionService } from './session.service';
import { Company, User, UserRole } from '../models/auth.model';
import { TwoFactorChallenge } from '../models/two-factor.model';
import { parseApiError } from '../errors/api-error.mapper';
import { FrontendApiError } from '../errors/api-error.types';

export type LoginResult =
  | { readonly requiresTwoFactor: false; readonly token: string; readonly user: User }
  | { readonly requiresTwoFactor: true; readonly challenge: TwoFactorChallenge };

interface AuthLoginSuccessPayload {
  readonly authenticated: boolean;
  readonly accessToken: string;
  readonly expiresAt?: string;
  readonly requiresTwoFactor?: boolean;
}

interface AuthChallengePayload {
  readonly authenticated: false;
  readonly requiresTwoFactor: true;
  readonly challengeId: string;
  readonly expiresAt: string;
  readonly methods: readonly string[];
}

function isChallengePayload(value: unknown): value is AuthChallengePayload {
  if (value === null || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  return obj['requiresTwoFactor'] === true && typeof obj['challengeId'] === 'string';
}

function isSuccessPayload(value: unknown): value is AuthLoginSuccessPayload {
  if (value === null || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  return (obj['authenticated'] === true && typeof obj['accessToken'] === 'string') ||
         (typeof obj['accessToken'] === 'string' && typeof obj['authenticated'] !== 'undefined');
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function userFromToken(token: string, fallbackEmail: string): User {
  const payload = decodeJwtPayload(token);
  const email = typeof payload?.['email'] === 'string' ? (payload['email'] as string) : fallbackEmail;
  const roleRaw = typeof payload?.['role'] === 'string' ? (payload['role'] as string).toUpperCase() : 'USER';
  const role: UserRole = roleRaw === 'ADMIN' || roleRaw === 'TECHNICAL' || roleRaw === 'USER' ? (roleRaw as UserRole) : 'USER';
  const nameFromPayload = typeof payload?.['name'] === 'string' ? (payload['name'] as string) : null;
  const name = nameFromPayload && nameFromPayload.trim().length > 0 ? nameFromPayload : email.split('@')[0] ?? 'Utilizador';
  const idFromPayload = payload?.['userId'] ?? payload?.['sub'] ?? payload?.['id'];
  const id = typeof idFromPayload === 'number' || typeof idFromPayload === 'string' ? String(idFromPayload) : 'U-' + email;
  const avatar = name
    .split(' ')
    .map((p) => p.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('') || 'U';
  return { id, name, email, role, avatar };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  private readonly pendingChallenge = signal<TwoFactorChallenge | null>(null);
  private readonly loadingSignal = signal<boolean>(false);

  readonly challenge = this.pendingChallenge.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();

  isAuthenticated(): boolean {
    return this.session.isAuthenticated();
  }

  isExpired(): boolean {
    return this.session.isTokenExpired();
  }

  getToken(): string | null {
    return this.session.getToken();
  }

  /**
   * Contrato real: POST /api/auth/login
   * 200 → { authenticated:true, accessToken, ... } quando 2FA não está activo
   * 202 → { requiresTwoFactor:true, challengeId, expiresAt, methods } quando 2FA activo
   * Erro 401 → UNAUTHORIZED ("Invalid credentials"); 400 só para validação (@Valid)
   * Não inventa refresh token — JWT 24h apenas.
   */
  login(email: string, password: string): Observable<LoginResult> {
    if (!email || !password) {
      return throwError(() => ({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: 'Preencha email e palavra-passe.',
        details: [],
        source: 'VALIDATION_ERROR',
        category: 'FIELD_ERROR',
        retryAfterSeconds: null,
        traceId: null,
        timestamp: new Date().toISOString(),
      } satisfies FrontendApiError));
    }
    this.loadingSignal.set(true);
    const url = `${this.apiConfig.baseUrl}/auth/login`;
    // Usar observe response para distinguir 200 vs 202
    return this.http.post<unknown>(url, { email, password }, { observe: 'response' }).pipe(
      map((response) => {
        const status = response.status;
        const body: unknown = response.body;
        // 202 challenge
        if (status === 202 || isChallengePayload(body)) {
          const ch = body as AuthChallengePayload;
          const challenge: TwoFactorChallenge = {
            requiresTwoFactor: true,
            challengeId: ch.challengeId,
            expiresAt: ch.expiresAt,
            methods: (ch.methods as readonly ('TOTP')[]) ?? ['TOTP'],
            attemptsRemaining: 3,
          };
          this.pendingChallenge.set(challenge);
          this.loadingSignal.set(false);
          return { requiresTwoFactor: true as const, challenge };
        }
        // 200 success
        if (isSuccessPayload(body)) {
          const token = (body as AuthLoginSuccessPayload).accessToken;
          const user = userFromToken(token, email);
          // Persistir sessão (company será carregada pelo CompanyContextService / permissões)
          const existingCompany = this.session.company();
          // Manter company existente se houver, senão placeholder neutro que será resolvido depois
          const company: Company | null = existingCompany ?? null;
          if (company) {
            this.session.setSession(user, company, token);
          } else {
            this.session.setUser(user);
            this.session.setToken(token);
          }
          this.pendingChallenge.set(null);
          this.loadingSignal.set(false);
          return { requiresTwoFactor: false as const, token, user };
        }
        // Fallback: tentar extrair token de campo genérico
        if (body !== null && typeof body === 'object') {
          const obj = body as Record<string, unknown>;
          const tokenCandidate = obj['accessToken'] ?? obj['token'] ?? obj['access_token'];
          if (typeof tokenCandidate === 'string' && tokenCandidate.length > 0) {
            const token = tokenCandidate;
            const user = userFromToken(token, email);
            this.session.setUser(user);
            this.session.setToken(token);
            this.pendingChallenge.set(null);
            this.loadingSignal.set(false);
            return { requiresTwoFactor: false as const, token, user };
          }
        }
        throw new Error('Resposta de login inesperada');
      }),
      catchError((err: unknown) => {
        this.loadingSignal.set(false);
        if (err instanceof HttpErrorResponse) {
          const frontendError = parseApiError(err);
          return throwError(() => frontendError);
        }
        const frontendError = parseApiError(err);
        return throwError(() => frontendError);
      }),
    );
  }

  /**
   * Verifica código TOTP — POST /api/auth/2fa/verify
   */
  verifyTwoFactor(challengeId: string, code: string): Observable<string> {
    const url = `${this.apiConfig.baseUrl}/auth/2fa/verify`;
    return this.http.post<unknown>(url, { challengeId, code }).pipe(
      map((body: unknown) => {
        if (body !== null && typeof body === 'object') {
          const obj = body as Record<string, unknown>;
          const token = obj['accessToken'] ?? obj['token'] ?? obj['access_token'];
          if (typeof token === 'string' && token.length > 0) {
            const payload = decodeJwtPayload(token);
            const email = typeof payload?.['email'] === 'string' ? (payload['email'] as string) : 'unknown';
            const user = userFromToken(token, email);
            this.session.setUser(user);
            this.session.setToken(token);
            // company mantém-se; se não houver, será carregada depois
            this.pendingChallenge.set(null);
            return token;
          }
        }
        throw new Error('Resposta de verificação 2FA inesperada');
      }),
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse) {
          return throwError(() => parseApiError(err));
        }
        return throwError(() => parseApiError(err));
      }),
    );
  }

  verifyRecoveryCode(challengeId: string, code: string): Observable<string> {
    const url = `${this.apiConfig.baseUrl}/auth/2fa/recovery`;
    return this.http.post<unknown>(url, { challengeId, code }).pipe(
      map((body: unknown) => {
        if (body !== null && typeof body === 'object') {
          const obj = body as Record<string, unknown>;
          const token = obj['accessToken'] ?? obj['token'] ?? obj['access_token'];
          if (typeof token === 'string' && token.length > 0) {
            const payload = decodeJwtPayload(token);
            const email = typeof payload?.['email'] === 'string' ? (payload['email'] as string) : 'unknown';
            const user = userFromToken(token, email);
            this.session.setUser(user);
            this.session.setToken(token);
            this.pendingChallenge.set(null);
            return token;
          }
        }
        throw new Error('Resposta de recuperação inesperada');
      }),
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse) {
          return throwError(() => parseApiError(err));
        }
        return throwError(() => parseApiError(err));
      }),
    );
  }

  setChallenge(challenge: TwoFactorChallenge | null): void {
    this.pendingChallenge.set(challenge);
  }

  completeLogin(token: string): void {
    try {
      const payload = decodeJwtPayload(token);
      const email = typeof payload?.['email'] === 'string' ? (payload['email'] as string) : 'unknown@ortreport.ao';
      const user = userFromToken(token, email);
      this.session.setUser(user);
      this.session.setToken(token);
    } catch {
      this.session.setToken(token);
    }
    this.pendingChallenge.set(null);
  }

  /**
   * Restaura sessão no bootstrap — verifica expiração, carrega permissões/company.
   * Retorna true se sessão válida restaurada.
   */
  restoreSession(): boolean {
    if (this.session.checkAndHandleExpired()) {
      this.pendingChallenge.set(null);
      return false;
    }
    return this.session.isAuthenticated();
  }

  logout(): void {
    this.session.clear();
    this.pendingChallenge.set(null);
    // Limpar estado sensível adicional: não persistir recovery codes / secrets são signals locais já destruídos no OnDestroy
    // Limpar permissões será feito via PermissionService.clear() chamado pelo interceptor ou aqui via lazy import?
    try {
      // Evitar import circular: usar injector dinâmico se necessário
      // Mas PermissionService é standalone; podemos injectar opcionalmente
      // Para evitar circular, limpar via localStorage key de permissões se existir
      localStorage.removeItem('ortreport.permissions');
    } catch {
      // ignore
    }
    void this.router.navigate(['/login']);
  }

  /**
   * Logout silencioso usado pelo interceptor 401 (sem navegação duplicada se já em /login)
   */
  handleUnauthorized(): void {
    this.session.clear();
    this.pendingChallenge.set(null);
    try {
      localStorage.removeItem('ortreport.permissions');
    } catch {
      // ignore
    }
    const currentUrl = this.router.url;
    if (currentUrl !== '/login') {
      const returnUrl = isInternalReturnUrl(currentUrl) ? currentUrl : undefined;
      void this.router.navigate(['/login'], returnUrl ? { queryParams: { returnUrl } } : undefined);
    }
  }
}

function isInternalReturnUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.length === 0) return false;
  // Bloquear URLs absolutas externas e protocolo
  if (/^(https?:)?\/\//i.test(trimmed)) return false;
  if (trimmed.includes('://')) return false;
  // Aceitar apenas rotas internas começadas por /
  if (!trimmed.startsWith('/')) return false;
  // Bloquear tentativas de open-redirect com // ou \\ 
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return false;
  // Bloquear login/403/404 como returnUrl (evitar loop)
  if (trimmed === '/login' || trimmed.startsWith('/login?') || trimmed === '/403' || trimmed === '/404') return false;
  return true;
}
