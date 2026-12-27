import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import { AuditLogEntry } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class AuditApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  list(page = 0, pageSize = 20): Observable<readonly AuditLogEntry[]> {
    const url = `${this.config.baseUrl}/audit?page=${page}&pageSize=${pageSize}`;
    return this.http.get<readonly AuditLogEntry[]>(url);
  }
}
