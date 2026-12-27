import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import { AdminRole, PermissionCatalogEntry } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class RolesApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);
  private get base(): string { return `${this.config.baseUrl}/roles`; }

  list(): Observable<readonly AdminRole[]> {
    return this.http.get<readonly AdminRole[]>(this.base);
  }

  getById(id: number): Observable<AdminRole> {
    return this.http.get<AdminRole>(`${this.base}/${id}`);
  }

  create(payload: { name: string; description?: string; companyId: number }): Observable<AdminRole> {
    return this.http.post<AdminRole>(this.base, payload);
  }

  update(id: number, payload: { name?: string; description?: string }): Observable<AdminRole> {
    return this.http.put<AdminRole>(`${this.base}/${id}`, payload);
  }

  getPermissions(roleId: number): Observable<readonly PermissionCatalogEntry[]> {
    return this.http.get<readonly PermissionCatalogEntry[]>(`${this.base}/${roleId}/permissions`);
  }

  assignPermissions(roleId: number, permissionIds: readonly number[]): Observable<unknown> {
    return this.http.post<unknown>(`${this.base}/${roleId}/permissions`, { permissionIds: [...permissionIds] });
  }
}
