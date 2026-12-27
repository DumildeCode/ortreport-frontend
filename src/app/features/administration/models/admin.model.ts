export interface AdminCompany {
  readonly id: number;
  readonly name: string;
  readonly socialName: string | null;
  readonly status: number | null;
  readonly nif: string | null;
  readonly email: string | null;
  readonly telephone: string | null;
  readonly province: string | null;
  readonly municipality: string | null;
  readonly companyStatus: string | null;
  readonly createdAt: string | null;
}

export interface AdminUser {
  readonly id: number;
  readonly email: string;
  readonly name: string;
  readonly role: string;
  readonly createdIn: string | null;
  readonly updatedIn: string | null;
  readonly location: string | null;
  readonly language: string | null;
  readonly theme: number | null;
  readonly photo: string | null;
}

export interface AdminRole {
  readonly id: number;
  readonly companyId: number | null;
  readonly name: string;
  readonly description: string | null;
  readonly isSystemRole: number | null;
  readonly createdAt: string | null;
  readonly permissions: readonly string[];
}

export interface PermissionCatalogEntry {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly module: string;
  readonly action: string;
}

export interface UserPermissionsView {
  readonly userId: number;
  readonly companyId: number;
  readonly roles: readonly string[];
  readonly permissions: readonly string[];
}

export interface AuditLogEntry {
  readonly id: number;
  readonly companyId: number | null;
  readonly userId: number | null;
  readonly action: string;
  readonly entity: string;
  readonly entityId: number | null;
  readonly beforeData: string | null;
  readonly afterData: string | null;
  readonly ipAddress: string | null;
  readonly userAgent: string | null;
  readonly createdAt: string | null;
}

export interface SessionEntry {
  readonly id: number;
  readonly ip: string;
  readonly userAgent: string;
  readonly createdAt: string | null;
  readonly idUser: number;
  readonly userName: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isAdminCompany(value: unknown): value is AdminCompany {
  if (!isRecord(value)) return false;
  return typeof value['id'] === 'number' && typeof value['name'] === 'string';
}

export function isAdminUser(value: unknown): value is AdminUser {
  if (!isRecord(value)) return false;
  return typeof value['id'] === 'number' && typeof value['email'] === 'string';
}

export function isAdminRole(value: unknown): value is AdminRole {
  if (!isRecord(value)) return false;
  return typeof value['id'] === 'number' && typeof value['name'] === 'string';
}

export function parseCompanyList(body: unknown): readonly AdminCompany[] {
  if (Array.isArray(body)) return (body as unknown[]).filter(isAdminCompany);
  if (isRecord(body)) {
    const content = body['content'];
    if (Array.isArray(content)) return (content as unknown[]).filter(isAdminCompany);
  }
  return [];
}

export function parseUserList(body: unknown): readonly AdminUser[] {
  if (Array.isArray(body)) return (body as unknown[]).filter(isAdminUser);
  if (isRecord(body)) {
    const content = body['content'];
    if (Array.isArray(content)) return (content as unknown[]).filter(isAdminUser);
  }
  return [];
}
