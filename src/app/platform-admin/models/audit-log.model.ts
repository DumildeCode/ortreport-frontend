export interface AuditLog {
  readonly id: string;
  readonly timestamp: string;
  readonly adminRef: string;
  readonly action: string;
  readonly resource: string;
  readonly result: 'SUCCESS' | 'FAILURE';
  readonly before?: unknown;
  readonly after?: unknown;
}
