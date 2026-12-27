import { Injectable, inject } from '@angular/core';
import { SessionService } from './session.service';
import { PermissionService } from './permission.service';
import { CompanyContextService } from './company-context.service';
import { AuthService } from './auth.service';

/**
 * AuthInitializationService — bootstrap da sessão.
 * Sequência:
 *  1. read token
 *  2. verify expiration locally (sem refresh fictício — 24h)
 *  3. restore auth state
 *  4. load permissions
 *  5. load company context
 *  6. render private app (evitar flash de conteúdo protegido)
 */
@Injectable({ providedIn: 'root' })
export class AuthInitializationService {
  private readonly session = inject(SessionService);
  private readonly auth = inject(AuthService);
  private readonly permissions = inject(PermissionService);
  private readonly companyContext = inject(CompanyContextService);

  private initialized = false;

  initialize(): boolean {
    if (this.initialized) return this.session.isAuthenticated();
    this.initialized = true;

    const restored = this.auth.restoreSession();
    if (!restored) {
      // Sessão expirada ou inexistente — garantir limpeza
      this.permissions.clear();
      return false;
    }

    // Sessão válida → carregar permissões e contexto empresa
    this.permissions.loadPermissions();
    this.companyContext.loadCompanies();

    // Verificar expiração periódica (a cada 60s) para terminar sessão após 24h
    this.scheduleExpirationCheck();

    return true;
  }

  private scheduleExpirationCheck(): void {
    if (typeof window === 'undefined') return;
    window.setInterval(() => {
      if (this.session.isTokenExpired()) {
        this.auth.handleUnauthorized();
        this.permissions.clear();
      }
    }, 60_000);
  }
}
