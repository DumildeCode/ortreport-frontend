import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service';
import { DashboardDataProvider } from './dashboard-data-provider';
import { MainDashboardApi } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class HttpDashboardDataProvider extends DashboardDataProvider {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ApiConfigService);

  private get base(): string {
    return `${this.config.baseUrl}/reports/dashboard`;
  }

  override getMainDashboard(): Observable<MainDashboardApi> {
    // Único endpoint agregado — não duplicar com específicos se main já devolve tudo
    return this.http.get<MainDashboardApi>(this.base);
  }

  override getFinancialDashboard(): Observable<MainDashboardApi['financial']> {
    return this.http.get<MainDashboardApi['financial']>(`${this.base}/financial`);
  }

  override getSalesDashboard(): Observable<MainDashboardApi['sales']> {
    return this.http.get<MainDashboardApi['sales']>(`${this.base}/sales`);
  }

  override getCrmDashboard(): Observable<MainDashboardApi['crm']> {
    return this.http.get<MainDashboardApi['crm']>(`${this.base}/crm`);
  }

  override getAssetsDashboard(): Observable<MainDashboardApi['assets']> {
    return this.http.get<MainDashboardApi['assets']>(`${this.base}/assets`);
  }
}
