import { Observable } from 'rxjs';
import { MainDashboardApi } from '../models/dashboard.model';

export abstract class DashboardDataProvider {
  abstract getMainDashboard(): Observable<MainDashboardApi>;
  abstract getFinancialDashboard(): Observable<MainDashboardApi['financial']>;
  abstract getSalesDashboard(): Observable<MainDashboardApi['sales']>;
  abstract getCrmDashboard(): Observable<MainDashboardApi['crm']>;
  abstract getAssetsDashboard(): Observable<MainDashboardApi['assets']>;
}
