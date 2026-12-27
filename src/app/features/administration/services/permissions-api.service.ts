import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import { PermissionCatalogEntry } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class PermissionsApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  list(module?: string): Observable<readonly PermissionCatalogEntry[]> {
    const url = module ? `${this.config.baseUrl}/permissions?module=${encodeURIComponent(module)}` : `${this.config.baseUrl}/permissions`;
    return this.http.get<readonly PermissionCatalogEntry[]>(url);
  }
}
