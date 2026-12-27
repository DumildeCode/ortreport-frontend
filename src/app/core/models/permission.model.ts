/**
 * Permissões reais do backend — matriz oficial (V8 + V13 + V14).
 * Fonte de verdade: `permissions` table + `AuthorizationService`.
 * Não criar permissões fictícias como ADMINISTRATOR_ALL / SUPER_ADMIN.
 */
export type Permission =
  | 'ACCOUNTING_READ'
  | 'ACCOUNTING_WRITE'
  | 'ACCOUNTING_UPDATE'
  | 'ACCOUNTING_DELETE'
  | 'ACCOUNTING_APPROVE'
  | 'INVOICING_READ'
  | 'INVOICING_WRITE'
  | 'INVOICING_UPDATE'
  | 'INVOICING_DELETE'
  | 'INVOICING_APPROVE'
  | 'TREASURY_READ'
  | 'TREASURY_WRITE'
  | 'TREASURY_UPDATE'
  | 'TREASURY_DELETE'
  | 'CRM_READ'
  | 'CRM_WRITE'
  | 'FIXED_ASSETS_READ'
  | 'FIXED_ASSETS_WRITE'
  | 'FIXED_ASSETS_UPDATE'
  | 'FIXED_ASSETS_DELETE'
  | 'FIXED_ASSETS_APPROVE'
  | 'REPORTING_READ'
  | 'REPORTING_EXPORT'
  | 'USER_MANAGE'
  | 'ROLE_MANAGE'
  | 'INTEGRATION_READ'
  | 'INTEGRATION_WRITE'
  | 'INTEGRATION_RETRY'
  | 'TAX_READ'
  | 'DOCUMENT_READ'
  | 'AI_USE'
  | 'AI_KNOWLEDGE_READ'
  | 'AI_KNOWLEDGE_WRITE';

/**
 * Permissões por role legada — fallback quando backend ainda não retornou `effective permissions`.
 * Roles reais: ADMIN | TECHNICAL | USER (UserRole enum).
 * ADMIN possui fast-path (todas as permissões) — ver `AuthorizationService.getEffectivePermissions`.
 */
export const ROLE_PERMISSIONS: Readonly<Record<string, readonly Permission[]>> = {
  ADMIN: [
    'ACCOUNTING_READ',
    'ACCOUNTING_WRITE',
    'ACCOUNTING_UPDATE',
    'ACCOUNTING_DELETE',
    'ACCOUNTING_APPROVE',
    'INVOICING_READ',
    'INVOICING_WRITE',
    'INVOICING_UPDATE',
    'INVOICING_DELETE',
    'INVOICING_APPROVE',
    'TREASURY_READ',
    'TREASURY_WRITE',
    'TREASURY_UPDATE',
    'TREASURY_DELETE',
    'CRM_READ',
    'CRM_WRITE',
    'FIXED_ASSETS_READ',
    'FIXED_ASSETS_WRITE',
    'FIXED_ASSETS_UPDATE',
    'FIXED_ASSETS_DELETE',
    'FIXED_ASSETS_APPROVE',
    'REPORTING_READ',
    'REPORTING_EXPORT',
    'USER_MANAGE',
    'ROLE_MANAGE',
    'INTEGRATION_READ',
    'INTEGRATION_WRITE',
    'INTEGRATION_RETRY',
    'TAX_READ',
    'DOCUMENT_READ',
    'AI_USE',
    'AI_KNOWLEDGE_READ',
    'AI_KNOWLEDGE_WRITE',
  ],
  TECHNICAL: [
    'ACCOUNTING_READ',
    'ACCOUNTING_WRITE',
    'ACCOUNTING_UPDATE',
    'INVOICING_READ',
    'INVOICING_WRITE',
    'INVOICING_UPDATE',
    'TREASURY_READ',
    'TREASURY_WRITE',
    'CRM_READ',
    'CRM_WRITE',
    'FIXED_ASSETS_READ',
    'FIXED_ASSETS_WRITE',
    'FIXED_ASSETS_UPDATE',
    'REPORTING_READ',
    'INTEGRATION_READ',
    'TAX_READ',
    'DOCUMENT_READ',
    'AI_USE',
    'AI_KNOWLEDGE_READ',
  ],
  USER: [
    'ACCOUNTING_READ',
    'INVOICING_READ',
    'TREASURY_READ',
    'CRM_READ',
    'FIXED_ASSETS_READ',
    'REPORTING_READ',
    'INTEGRATION_READ',
    'AI_USE',
  ],
} as const;

export function isPermission(value: string): value is Permission {
  const all: readonly string[] = [
    'ACCOUNTING_READ',
    'ACCOUNTING_WRITE',
    'ACCOUNTING_UPDATE',
    'ACCOUNTING_DELETE',
    'ACCOUNTING_APPROVE',
    'INVOICING_READ',
    'INVOICING_WRITE',
    'INVOICING_UPDATE',
    'INVOICING_DELETE',
    'INVOICING_APPROVE',
    'TREASURY_READ',
    'TREASURY_WRITE',
    'TREASURY_UPDATE',
    'TREASURY_DELETE',
    'CRM_READ',
    'CRM_WRITE',
    'FIXED_ASSETS_READ',
    'FIXED_ASSETS_WRITE',
    'FIXED_ASSETS_UPDATE',
    'FIXED_ASSETS_DELETE',
    'FIXED_ASSETS_APPROVE',
    'REPORTING_READ',
    'REPORTING_EXPORT',
    'USER_MANAGE',
    'ROLE_MANAGE',
    'INTEGRATION_READ',
    'INTEGRATION_WRITE',
    'INTEGRATION_RETRY',
    'TAX_READ',
    'DOCUMENT_READ',
    'AI_USE',
    'AI_KNOWLEDGE_READ',
    'AI_KNOWLEDGE_WRITE',
  ];
  return (all as readonly string[]).includes(value);
}
