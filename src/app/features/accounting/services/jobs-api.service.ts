import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';

export interface AccountingJobResult {
  readonly releaseId: number | null;
  readonly status: string | null;
  readonly originalReleaseId: number | null;
  readonly rectificationReleaseId: number | null;
  readonly blanceteId: number | null;
  readonly lineCount: number | null;
  readonly state: string | null;
}

export interface AccountingJob {
  readonly jobId: string;
  readonly type: string;
  readonly status: string;
  readonly userId: number | null;
  readonly companyId: number | null;
  readonly createdAt: string | null;
  readonly startedAt: string | null;
  readonly completedAt: string | null;
  readonly result: AccountingJobResult | null;
  readonly error: string | null;
}

@Injectable({ providedIn: 'root' })
export class JobsApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  getJob(jobId: string): Observable<AccountingJob> {
    return this.http.get<AccountingJob>(`${this.config.baseUrl}/jobs/${jobId}`);
  }
}
