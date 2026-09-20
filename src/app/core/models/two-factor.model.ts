export type TwoFactorMethod = 'TOTP';

export interface TwoFactorStatus {
  readonly enabled: boolean;
  readonly method: TwoFactorMethod | null;
  readonly enabledAt: string | null;
  readonly recoveryCodesRemaining: number | null;
}

export interface TwoFactorChallenge {
  readonly requiresTwoFactor: true;
  readonly challengeId: string;
  readonly expiresAt: string;
  readonly methods: readonly TwoFactorMethod[];
  readonly attemptsRemaining?: number;
}

export interface TwoFactorSetup {
  readonly secret: string;
  readonly otpauthUri: string;
  readonly expiresAt: string;
}

export interface TwoFactorVerifyRequest {
  readonly challengeId: string;
  readonly code: string;
}

export interface TwoFactorVerifyResponse {
  readonly verified: true;
  readonly token: string;
}

export interface RecoveryCode {
  readonly code: string;
}

export interface RecoveryCodesResponse {
  readonly codes: readonly RecoveryCode[];
  readonly generatedAt: string;
}

export interface TwoFactorDisableRequest {
  readonly password: string;
  readonly code: string;
}

export type TwoFactorErrorCode =
  | 'INVALID_CODE'
  | 'EXPIRED_CHALLENGE'
  | 'LOCKED_CHALLENGE'
  | 'RATE_LIMITED'
  | 'UNAUTHORIZED'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'UNKNOWN';

export interface TwoFactorApiError {
  readonly status: 401 | 403 | 409 | 422 | 429 | 500;
  readonly code: TwoFactorErrorCode;
  readonly message: string;
  readonly attemptsRemaining?: number;
  readonly retryAfterSeconds?: number;
}
