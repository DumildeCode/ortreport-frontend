import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiConfigService } from '../../core/services/api-config.service';

const STORAGE_KEY = 'ortreport.platform';

interface PlatformLoginResponse {
  readonly token: string;
  readonly email: string;
}

interface PersistedPlatform {
  readonly token: string;
  readonly email: string;
  readonly adminId: number | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const json = atob(padded);
    const parsed: unknown = JSON.parse(json);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function isExpired(token: string | null): boolean {
  if (!token) return true;
  const payload = decodeJwtPayload(token);
  const exp = payload?.['exp'];
  if (typeof exp === 'number') return exp < Math.floor(Date.now() / 1000) - 30;
  return false;
}

function isPlatformToken(token: string | null): boolean {
  if (!token || isExpired(token)) return false;
  const payload = decodeJwtPayload(token);
  return payload?.['platformAdmin'] === true;
}

@Injectable({ providedIn: 'root' })
export class PlatformAuthService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);
  private readonly router = inject(Router);

  private readonly state = signal<PersistedPlatform | null>(this.restore());

  readonly token = computed<string | null>(() => this.state()?.token ?? null);
  readonly email = computed<string | null>(() => this.state()?.email ?? null);
  readonly isPlatformAdmin = computed<boolean>(() => isPlatformToken(this.state()?.token ?? null));

  constructor() {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('storage', (event: StorageEvent) => {
        if (event.key === STORAGE_KEY) {
          if (event.newValue === null) {
            this.state.set(null);
          } else {
            try {
              const parsed: unknown = JSON.parse(event.newValue);
              if (isRecord(parsed) && typeof parsed['token'] === 'string') {
                const token = parsed['token'] as string;
                if (isPlatformToken(token)) {
                  this.state.set({
                    token,
                    email: typeof parsed['email'] === 'string' ? (parsed['email'] as string) : '',
                    adminId: typeof parsed['adminId'] === 'number' ? (parsed['adminId'] as number) : null,
                  });
                } else {
                  this.state.set(null);
                }
              }
            } catch {
              // ignore
            }
          }
        }
      });
    }
  }

  login(email: string, password: string): Observable<PlatformLoginResponse> {
    const url = `${this.apiConfig.baseUrl}/platform-admin/auth/login`;
    return this.http.post<PlatformLoginResponse>(url, { email, password }).pipe(
      tap((res) => {
        const payload = decodeJwtPayload(res.token);
        const adminRaw = payload?.['adminId'];
        this.state.set({
          token: res.token,
          email: res.email,
          adminId: typeof adminRaw === 'number' ? adminRaw : null,
        });
        this.persist();
      }),
    );
  }

  verify(): Observable<boolean> {
    const url = `${this.apiConfig.baseUrl}/platform-admin/auth/verify`;
    return this.http.get<unknown>(url).pipe(map(() => true));
  }

  logout(navigate = true): void {
    this.state.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    if (navigate) void this.router.navigate(['/platform-admin/login']);
  }

  getToken(): string | null {
    return this.state()?.token ?? null;
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state()));
    } catch {
      // ignore
    }
  }

  private restore(): PersistedPlatform | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (!isRecord(parsed) || typeof parsed['token'] !== 'string') return null;
      const token = parsed['token'] as string;
      if (!isPlatformToken(token)) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return {
        token,
        email: typeof parsed['email'] === 'string' ? (parsed['email'] as string) : '',
        adminId: typeof parsed['adminId'] === 'number' ? (parsed['adminId'] as number) : null,
      };
    } catch {
      return null;
    }
  }
}
