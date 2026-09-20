import { Injectable, computed, signal } from '@angular/core';
import { Company, User } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly userSignal = signal<User | null>(null);

  private readonly companySignal = signal<Company | null>(null);

  private readonly tokenSignal = signal<string | null>(null);

  readonly user = this.userSignal.asReadonly();
  readonly company = this.companySignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null && this.tokenSignal() !== null);

  setUser(user: User | null): void {
    this.userSignal.set(user);
  }

  setCompany(company: Company | null): void {
    this.companySignal.set(company);
  }

  setToken(token: string | null): void {
    this.tokenSignal.set(token);
  }

  clear(): void {
    this.userSignal.set(null);
    this.companySignal.set(null);
    this.tokenSignal.set(null);
  }
}
