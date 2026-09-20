import { Injectable, inject, signal } from '@angular/core';
import { Company } from '../models/auth.model';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class CompanyContextService {
  private readonly session = inject(SessionService);
  private readonly switching = signal(false);
  private readonly companies = signal<readonly Company[]>([
    { id: '1', name: 'Kianda Trading Lda', nif: '5417896320', regime: 'GERAL', exercicio: 2026, moeda: 'AOA', status: 'ACTIVA' },
    { id: '2', name: 'Kianda Serviços SA', nif: '5417896321', regime: 'GERAL', exercicio: 2026, moeda: 'AOA', status: 'ACTIVA' },
    { id: '3', name: 'Kianda Logística', nif: '5417896322', regime: 'SIMPLIFICADO', exercicio: 2025, moeda: 'AOA', status: 'INACTIVA' },
  ]);

  readonly activeCompany = this.session.company;
  readonly isSwitching = this.switching.asReadonly();
  readonly availableCompanies = this.companies.asReadonly();

  async switchCompany(companyId: string): Promise<void> {
    const target = this.companies().find((c) => c.id === companyId);
    if (!target) return;
    if (this.session.company()?.id === companyId) return;
    this.switching.set(true);
    // Simula invalidação de cache e reload de permissões
    await new Promise<void>((resolve) => setTimeout(resolve, 650));
    this.session.setCompany(target);
    this.switching.set(false);
    // Força reload da página atual para garantir dados da empresa B
    window.location.reload();
  }
}
