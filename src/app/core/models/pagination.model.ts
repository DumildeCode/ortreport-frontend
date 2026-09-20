export interface PaginationParams {
  readonly page: number;
  readonly pageSize: number;
  readonly sortBy?: string;
  readonly sortDir?: 'asc' | 'desc';
  readonly search?: string;
}

export interface PagedResponse<T> {
  readonly content: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export interface ApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly details?: readonly string[];
  readonly traceId?: string;
}

export type LoadingState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'success' }
  | { readonly kind: 'empty' }
  | { readonly kind: 'error'; readonly error: ApiError };

export function isApiError(value: unknown): value is ApiError {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['status'] === 'number' &&
    typeof obj['code'] === 'string' &&
    typeof obj['message'] === 'string'
  );
}
