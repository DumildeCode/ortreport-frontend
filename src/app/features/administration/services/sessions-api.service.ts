import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import { SessionEntry } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class SessionsApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  mySessions(): Observable<readonly SessionEntry[]> {
    return this.http.get<readonly SessionEntry[]>(`${this.config.baseUrl}/sessions/me`);
  }

  byUser(userId: number): Observable<readonly SessionEntry[]> {
    const url = `${this.config.baseUrl}/sessions?userId=${encodeURIComponent(String(userId))}`;
    return this.http.get<readonly SessionEntry[]>(url);
  }

  terminate(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${this.config.baseUrl}/sessions/${id}`);
  }
}
