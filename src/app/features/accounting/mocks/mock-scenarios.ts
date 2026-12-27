/**
 * TASK 95-96 — MockScenario para testes de rede e erros
 * Permite simular: success, validation-error, server-error, unauthorized, forbidden, timeout, not-found, conflict
 * + simulateSlowNetwork / Offline / 403 / 422 / 500
 */

export type MockScenario =
  | 'success'
  | 'validation-error'
  | 'server-error'
  | 'unauthorized'
  | 'forbidden'
  | 'timeout'
  | 'not-found'
  | 'conflict'
  | 'slow-network'
  | 'offline';

export const MOCK_SCENARIOS: readonly MockScenario[] = [
  'success',
  'validation-error',
  'server-error',
  'unauthorized',
  'forbidden',
  'timeout',
  'not-found',
  'conflict',
  'slow-network',
  'offline',
] as const;

let activeScenario: MockScenario = 'success';
let slowNetworkMs = 2500;

export function setMockScenario(s: MockScenario): void { activeScenario = s; }
export function getMockScenario(): MockScenario { return activeScenario; }
export function setSlowNetworkMs(ms: number): void { slowNetworkMs = ms; }

export function scenarioDelay(baseMs: number): number {
  if (activeScenario === 'slow-network') return slowNetworkMs;
  if (activeScenario === 'timeout') return baseMs + 8000;
  return baseMs;
}

export function scenarioShouldFail(): { readonly fail: boolean; readonly status: number; readonly message: string } | null {
  switch (activeScenario) {
    case 'validation-error': return { fail: true, status: 422, message: '422 Business validation failed (mock)' };
    case 'server-error': return { fail: true, status: 500, message: '500 Internal Server Error (mock)' };
    case 'unauthorized': return { fail: true, status: 401, message: '401 Unauthorized (mock)' };
    case 'forbidden': return { fail: true, status: 403, message: '403 Forbidden — sem permissão ACCOUNTING_APPROVE (mock)' };
    case 'not-found': return { fail: true, status: 404, message: '404 Not Found (mock)' };
    case 'conflict': return { fail: true, status: 409, message: '409 Conflict — recurso já existe (mock)' };
    case 'offline': return { fail: true, status: 0, message: 'Network offline (mock) — sem conexão' };
    case 'timeout': return { fail: true, status: 0, message: 'Timeout — servidor não responde (mock)' };
    default: return null;
  }
}

export function resetMockScenario(): void {
  activeScenario = 'success';
  slowNetworkMs = 2500;
}
