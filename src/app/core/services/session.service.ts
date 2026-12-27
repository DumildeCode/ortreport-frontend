import { Injectable, computed, signal } from '@angular/core';
import { Company, User } from '../models/auth.model';

const STORAGE_KEY = 'ortreport.session';
const STORAGE_LOGOUT_KEY = 'ortreport.logout';

interface PersistedSession {
  readonly user: User | null;
  readonly company: Company | null;
  readonly token: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isExpiredToken(token: string | null): boolean {
  if (!token) return true;
  // JWT: header.payload.signature — payload is base64url
  const parts = token.split('.');
  if (parts.length !== 3) {
    // mock-jwt-* fallback: treat as non-expired for 24h window is not real; consider expired if old? Mock contains Date.now in string
    // Se mock, não considerar expirado para não quebrar dev sem backend
    if (token.startsWith('mock-jwt')) return false;
    return false;
  }
  try {
    const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = payloadBase64 + '='.repeat((4 - (payloadBase64.length % 4)) % 4);
    const json = atob(padded);
    const parsed: unknown = JSON.parse(json);
    if (!isRecord(parsed)) return false;
    const exp = parsed['exp'];
    if (typeof exp === 'number') {
      const nowSeconds = Math.floor(Date.now() / 1000);
      // 30s de tolerância
      return exp < nowSeconds - 30;
    }
    // Sem exp, não considerar expirado
    return false;
  } catch {
    return false;
  }
}

function isUser(value: unknown): value is User {
  if (!isRecord(value)) return false;
  return typeof value['id'] === 'string' && typeof value['email'] === 'string' && typeof value['name'] === 'string';
}

function isCompany(value: unknown): value is Company {
  if (!isRecord(value)) return false;
  return typeof value['id'] === 'string' && typeof value['name'] === 'string';
}

function isPersistedSession(value: unknown): value is PersistedSession {
  if (!isRecord(value)) return false;
  const user = value['user'];
  const company = value['company'];
  const token = value['token'];
  // user pode ser null ou objeto
  if (user !== null && !isUser(user) && !isRecord(user)) return false;
  // Aceitar qualquer record com id para company flexibilidade
  if (company !== null && !isRecord(company)) return false;
  if (token !== null && typeof token !== 'string') return false;
  return true;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly userSignal = signal<User | null>(null);
  private readonly companySignal = signal<Company | null>(null);
  private readonly tokenSignal = signal<string | null>(null);
  private readonly initializedSignal = signal<boolean>(false);

  readonly user = this.userSignal.asReadonly();
  readonly company = this.companySignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly initialized = this.initializedSignal.asReadonly();

  readonly isExpired = computed<boolean>(() => isExpiredToken(this.tokenSignal()));

  readonly isAuthenticated = computed<boolean>(() => {
    const user = this.userSignal();
    const token = this.tokenSignal();
    return user !== null && token !== null && !isExpiredToken(token);
  });

  constructor() {
    this.restoreFromStorage();
    this.setupMultiTabSync();
  }

  setUser(user: User | null): void {
    this.userSignal.set(user);
    this.persist();
  }

  setCompany(company: Company | null): void {
    this.companySignal.set(company);
    this.persist();
  }

  setToken(token: string | null): void {
    this.tokenSignal.set(token);
    this.persist();
  }

  /**
   * Define sessão completa de forma atómica (usado no login).
   */
  setSession(user: User, company: Company | null, token: string): void {
    this.userSignal.set(user);
    this.companySignal.set(company);
    this.tokenSignal.set(token);
    this.persist();
  }

  clear(): void {
    this.userSignal.set(null);
    this.companySignal.set(null);
    this.tokenSignal.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      // Notificar outras tabs
      localStorage.setItem(STORAGE_LOGOUT_KEY, String(Date.now()));
      localStorage.removeItem(STORAGE_LOGOUT_KEY);
    } catch {
      // ignore
    }
  }

  /**
   * Verifica expiração local (24h). Deve ser chamado no bootstrap.
   * Se expirado, limpa sessão e retorna true.
   */
  checkAndHandleExpired(): boolean {
    const token = this.tokenSignal();
    if (token !== null && isExpiredToken(token)) {
      this.clear();
      return true;
    }
    return false;
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  isTokenExpired(): boolean {
    return isExpiredToken(this.tokenSignal());
  }

  private persist(): void {
    try {
      const data: PersistedSession = {
        user: this.userSignal(),
        company: this.companySignal(),
        token: this.tokenSignal(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore (storage full / private mode)
    }
  }

  private restoreFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.initializedSignal.set(true);
        return;
      }
      const parsedUnknown: unknown = JSON.parse(raw);
      if (!isPersistedSession(parsedUnknown)) {
        localStorage.removeItem(STORAGE_KEY);
        this.initializedSignal.set(true);
        return;
      }
      const user = parsedUnknown.user;
      const company = parsedUnknown.company;
      const token = parsedUnknown.token;

      if (isUser(user)) {
        this.userSignal.set(user);
      }
      if (isCompany(company)) {
        this.companySignal.set(company);
      }
      if (typeof token === 'string' && token.length > 0) {
        // Se token expirado, limpar automaticamente (sem refresh fictício)
        if (!isExpiredToken(token)) {
          this.tokenSignal.set(token);
        } else {
          // Expirado → limpar para forçar login
          this.userSignal.set(null);
          this.companySignal.set(null);
          this.tokenSignal.set(null);
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // payload corrompido → limpar
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    } finally {
      this.initializedSignal.set(true);
    }
  }

  private setupMultiTabSync(): void {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    window.addEventListener('storage', (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        // Outra tab alterou sessão → sincronizar
        if (event.newValue === null) {
          // Logout em outra tab
          this.userSignal.set(null);
          this.companySignal.set(null);
          this.tokenSignal.set(null);
        } else {
          try {
            const parsedUnknown: unknown = JSON.parse(event.newValue);
            if (!isPersistedSession(parsedUnknown)) return;
            // Aplicar sem persistir novamente (evitar loop)
            const user = parsedUnknown.user;
            const company = parsedUnknown.company;
            const token = parsedUnknown.token;
            // Silenciar persist durante sync — setar directamente signals
            if (user === null) this.userSignal.set(null);
            else if (isUser(user)) this.userSignal.set(user);
            if (company === null) this.companySignal.set(null);
            else if (isCompany(company)) this.companySignal.set(company);
            this.tokenSignal.set(typeof token === 'string' ? token : null);
          } catch {
            // ignore
          }
        }
      }
      if (event.key === STORAGE_LOGOUT_KEY && event.newValue !== null) {
        // Logout explícito
        this.userSignal.set(null);
        this.companySignal.set(null);
        this.tokenSignal.set(null);
      }
    });
  }
}
