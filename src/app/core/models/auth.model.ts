export type UserRole = 'ADMIN' | 'TECHNICAL' | 'USER' | 'GESTOR_FINANCEIRO';

export interface User {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly avatar: string;
}

export interface Company {
  readonly id: string;
  readonly name: string;
  readonly nif: string;
  readonly regime: string;
  readonly exercicio: number;
  readonly moeda: string;
  readonly provincia?: string;
  readonly sector?: string;
  readonly status: 'ACTIVA' | 'INACTIVA';
}

export interface Session {
  readonly user: User;
  readonly company: Company;
  readonly token?: string;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface LoginResponse {
  readonly user: User;
  readonly token: string;
  readonly companies: readonly Company[];
}

export type AuthState =
  | { readonly kind: 'unauthenticated' }
  | { readonly kind: 'authenticated'; readonly session: Session }
  | { readonly kind: 'selectingCompany'; readonly user: User; readonly companies: readonly Company[] };
