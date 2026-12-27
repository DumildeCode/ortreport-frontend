import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import { AdminUser, UserPermissionsView, parseUserList } from '../models/admin.model';
import { AdminRole } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class UsersAdminApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/users`; }

  list(): Observable<readonly AdminUser[]> {
    return this.http.get<unknown>(this.base).pipe(map((b) => parseUserList(b)));
  }

  getById(id: number): Observable<AdminUser> {
    return this.http.get<AdminUser>(`${this.base}/${id}`);
  }

  getMe(): Observable<AdminUser> {
    return this.http.get<AdminUser>(`${this.base}/me`);
  }

  update(id: number, payload: { name: string; location: string; language: string; theme?: number; subscriber: boolean }): Observable<unknown> {
    return this.http.put<unknown>(`${this.base}/${id}`, payload);
  }

  updatePassword(id: number, oldPassword: string, newPassword: string): Observable<unknown> {
    return this.http.put<unknown>(`${this.base}/${id}/password`, { oldPassword, newPassword });
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${this.base}/${id}`);
  }

  getRoles(userId: number, companyId: number): Observable<readonly AdminRole[]> {
    const url = `${this.base}/${userId}/roles?companyId=${encodeURIComponent(String(companyId))}`;
    return this.http.get<unknown>(url).pipe(
      map((b: unknown): readonly AdminRole[] => {
        if (Array.isArray(b)) return (b as unknown[]).filter((x): x is AdminRole => typeof x === 'object' && x !== null && 'id' in (x as Record<string, unknown>)) as AdminRole[];
        return [];
      }),
    );
  }

  assignRole(userId: number, companyId: number, roleId: number): Observable<unknown> {
    const url = `${this.base}/${userId}/roles?companyId=${encodeURIComponent(String(companyId))}`;
    return this.http.post<unknown>(url, { roleId });
  }

  removeRole(userId: number, companyId: number, roleId: number): Observable<unknown> {
    const url = `${this.base}/${userId}/roles/${roleId}?companyId=${encodeURIComponent(String(companyId))}`;
    return this.http.delete<unknown>(url);
  }

  getPermissions(userId: number, companyId: number): Observable<UserPermissionsView> {
    const url = `${this.base}/${userId}/permissions?companyId=${encodeURIComponent(String(companyId))}`;
    return this.http.get<UserPermissionsView>(url);
  }

  activate(id: number, reason?: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.base}/${id}/activate`, reason ? { reason } : {});
  }

  deactivate(id: number, reason?: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.base}/${id}/deactivate`, reason ? { reason } : {});
  }
}
