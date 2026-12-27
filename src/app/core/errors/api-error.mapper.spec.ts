import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { describe, it, expect } from 'vitest';
import { mapHttpErrorResponse, parseApiError, fallbackMessageForStatus } from './api-error.mapper';

function makeHttpError(status: number, body: unknown, headers?: Record<string, string>): HttpErrorResponse {
  let httpHeaders = new HttpHeaders();
  if (headers) {
    for (const [k, v] of Object.entries(headers)) {
      httpHeaders = httpHeaders.set(k, v);
    }
  }
  return new HttpErrorResponse({
    status,
    statusText: 'Error',
    url: '/api/test',
    error: body,
    headers: httpHeaders,
  });
}

describe('ApiErrorMapper - GeneralExceptionHandler contracts', () => {
  it('maps 400 INVALID_DATA', () => {
    const err = makeHttpError(400, { status: 400, code: 'INVALID_DATA', message: 'Invalid credentials', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(400);
    expect(fe.code).toBe('INVALID_DATA');
    expect(fe.message).toBe('Invalid credentials');
    expect(fe.source).toBe('API_ERROR');
    expect(fe.category).toBe('INLINE_ERROR');
  });

  it('maps 400 VALIDATION_ERROR with field errors', () => {
    const err = makeHttpError(400, {
      status: 400,
      code: 'VALIDATION_ERROR',
      message: null,
      retryAfter: null,
      errors: ['email: must not be blank', 'name: must not be blank'],
    });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(400);
    expect(fe.code).toBe('VALIDATION_ERROR');
    expect(fe.source).toBe('VALIDATION_ERROR');
    expect(fe.category).toBe('FIELD_ERROR');
    expect(fe.details.length).toBe(2);
    expect(fe.details[0].field).toBe('email');
  });

  it('maps 401 UNAUTHORIZED and preserves trace', () => {
    const err = makeHttpError(401, { status: 401, code: 'UNAUTHORIZED', message: 'Unauthorized - invalid or missing token', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(401);
    expect(fe.code).toBe('UNAUTHORIZED');
    expect(fe.source).toBe('AUTH_ERROR');
    expect(fe.category).toBe('SESSION_ERROR');
  });

  it('maps 403 FORBIDDEN without logout semantics', () => {
    const err = makeHttpError(403, { status: 403, code: 'FORBIDDEN', message: 'Access denied', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(403);
    expect(fe.code).toBe('FORBIDDEN');
    expect(fe.source).toBe('AUTH_ERROR');
    expect(fe.category).toBe('PAGE_ERROR');
  });

  it('maps 404 ITEM_NOT_FOUND', () => {
    const err = makeHttpError(404, { status: 404, code: 'ITEM_NOT_FOUND', message: 'Release not found: 123', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(404);
    expect(fe.code).toBe('ITEM_NOT_FOUND');
    expect(fe.category).toBe('PAGE_ERROR');
  });

  it('maps 409 ITEM_ALREADY_EXISTS', () => {
    const err = makeHttpError(409, { status: 409, code: 'ITEM_ALREADY_EXISTS', message: 'Email already registered', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(409);
    expect(fe.code).toBe('ITEM_ALREADY_EXISTS');
    expect(fe.category).toBe('INLINE_ERROR');
  });

  it('maps 415 UNSUPPORTED_MEDIA_TYPE', () => {
    const err = makeHttpError(415, { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE', message: 'The file must be a PNG, JPG or JPEG', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(415);
    expect(fe.category).toBe('INLINE_ERROR');
  });

  it('maps 421 MISDIRECTED_REQUEST', () => {
    const err = makeHttpError(421, { status: 421, code: 'MISDIRECTED_REQUEST', message: 'Request misdirected', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(421);
    expect(fe.category).toBe('TOAST_ERROR');
  });

  it('maps 422 BUSINESS_ERROR preserving code/message', () => {
    const err = makeHttpError(422, { status: 422, code: 'EXERCISE_CLOSED', message: 'The exercise is not open', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(422);
    expect(fe.code).toBe('EXERCISE_CLOSED');
    expect(fe.message).toBe('The exercise is not open');
    expect(fe.source).toBe('BUSINESS_ERROR');
    expect(fe.category).toBe('INLINE_ERROR');
  });

  it('maps 422 UNBALANCED_ENTRY', () => {
    const err = makeHttpError(422, { status: 422, code: 'UNBALANCED_ENTRY', message: 'Debit != Credit', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.code).toBe('UNBALANCED_ENTRY');
    expect(fe.source).toBe('BUSINESS_ERROR');
  });

  it('maps 429 RATE_LIMIT_EXCEEDED with Retry-After header', () => {
    const err = makeHttpError(429, { status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests', retryAfter: 60, errors: null }, { 'Retry-After': '10' });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(429);
    expect(fe.code).toBe('RATE_LIMIT_EXCEEDED');
    // Header deve prevalecer sobre body
    expect(fe.retryAfterSeconds).toBe(10);
    expect(fe.category).toBe('TOAST_ERROR');
  });

  it('maps 429 without header uses body retryAfter', () => {
    const err = makeHttpError(429, { status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests', retryAfter: 25, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.retryAfterSeconds).toBe(25);
  });

  it('maps 500 INTERNAL_SERVER_ERROR sanitized', () => {
    const err = makeHttpError(500, { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Unexpected internal error', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(500);
    expect(fe.category).toBe('PAGE_ERROR');
    expect(fe.message).toBe('Ocorreu um erro inesperado. Tente novamente.');
  });

  it('maps 500 with stack trace sanitized to generic', () => {
    const err = makeHttpError(500, { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'java.lang.NullPointerException at com.Application...', retryAfter: null, errors: null });
    const fe = mapHttpErrorResponse(err);
    expect(fe.message).toBe('Ocorreu um erro inesperado. Tente novamente.');
  });

  it('maps network error status 0', () => {
    const err = makeHttpError(0, null);
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(0);
    expect(fe.source).toBe('NETWORK_ERROR');
    expect(fe.category).toBe('TOAST_ERROR');
    expect(fe.message).toContain('Não foi possível contactar');
  });

  it('parseApiError handles unknown error without crash', () => {
    const fe = parseApiError(new Error('something broke'));
    expect(fe.status).toBe(0);
    expect(fe.code).toBe('UNKNOWN');
  });

  it('fallbackMessageForStatus returns known mapping', () => {
    expect(fallbackMessageForStatus(401, 'UNAUTHORIZED')).toContain('Sessão expirada');
    expect(fallbackMessageForStatus(403, 'FORBIDDEN')).toContain('Sem permissão');
    expect(fallbackMessageForStatus(404, 'ITEM_NOT_FOUND')).toContain('Recurso não encontrado');
  });

  it('handles generic Map body from CustomAuthenticationEntryPoint', () => {
    const err = makeHttpError(401, { status: 401, code: 'UNAUTHORIZED', message: 'Unauthorized - invalid or missing token' });
    const fe = mapHttpErrorResponse(err);
    expect(fe.status).toBe(401);
  });

  it('handles validation error with missing message', () => {
    const err = makeHttpError(400, { status: 400, code: 'VALIDATION_ERROR', message: null, retryAfter: null, errors: ['documentDate: must be a past or present date'] });
    const fe = mapHttpErrorResponse(err);
    expect(fe.details[0].field).toBe('documentDate');
  });
});

describe('ApiErrorMapper - Business Errors', () => {
  const businessCodes = [
    'EXERCISE_CLOSED',
    'UNBALANCED_ENTRY',
    'INVALID_ACCOUNTS',
    'INSUFFICIENT_LINES',
    'INVALID_STATUS',
    'DRAFTS_PENDING',
    'ALREADY_CLOSED',
  ];
  for (const code of businessCodes) {
    it(`maps business code ${code}`, () => {
      const err = makeHttpError(422, { status: 422, code, message: `Business ${code}`, retryAfter: null, errors: null });
      const fe = mapHttpErrorResponse(err);
      expect(fe.code).toBe(code);
      expect(fe.source).toBe('BUSINESS_ERROR');
    });
  }
});

describe('ApiErrorMapper - Validation field mapping', () => {
  it('parses field errors without colon as global', () => {
    const err = makeHttpError(400, { status: 400, code: 'VALIDATION_ERROR', message: null, retryAfter: null, errors: ['some global error'] });
    const fe = mapHttpErrorResponse(err);
    expect(fe.details[0].field).toBe('_global');
  });
});
