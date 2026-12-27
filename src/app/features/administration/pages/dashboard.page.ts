import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { AdministrationFacade } from '../facades/administration-facade.service';
import { CompanyContextService } from '../../../core/services/company-context.service';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [PageHeaderComponent, KpiCardComponent, RouterLink],
  template: `
    <app-page-header title="Dashboard" moduleLabel="Administração" description="Indicadores administrativos reais — sem números fictícios" />
    <div style="display:flex; gap:10px; align-items:center; margin: 12px 0 16px">
      <span class="mini" style="color:var(--muted)">Empresa: <b>{{ companyCtx.activeCompany()?.name ?? '—' }}</b></span>
      <span style="flex:1"></span>
      <button class="btn sm" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
    </div>
    @if (loading()) {
      <div class="kpis">@for (i of [1,2,3,4]; track i) { <div class="skeleton" style="height:110px; border-radius:16px"></div> }</div>
    } @else if (error()) {
      <div class="card" style="border-color:var(--red); background:var(--red-soft)">
        <div class="card-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Não foi possível carregar o painel</h3></div>
        <p class="mini" style="margin-top:8px">{{ error()!.message }}</p>
        <div style="margin-top:12px"><button class="btn primary sm" type="button" (click)="reload()">Tentar novamente</button></div>
      </div>
    } @else {
      <div class="kpis">
        <app-kpi-card label="Empresas" [value]="companyCount()" icon="fa-building" />
        <app-kpi-card label="Utilizadores" [value]="userCount()" icon="fa-users" variant="v" />
        <app-kpi-card label="Roles" [value]="roleCount()" icon="fa-user-shield" variant="a" />
        <app-kpi-card label="Eventos auditoria (pág.)" [value]="auditCount()" icon="fa-clipboard-list" variant="g" />
      </div>
      <div class="grid-2" style="margin-top:16px">
        <div class="card">
          <div class="card-head"><h3><i class="fa-solid fa-bolt"></i> Atalhos</h3></div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
            <a class="btn" routerLink="/administration/empresas"><i class="fa-solid fa-building"></i> Empresas</a>
            <a class="btn" routerLink="/administration/utilizadores"><i class="fa-solid fa-users"></i> Utilizadores</a>
            <a class="btn" routerLink="/administration/roles"><i class="fa-solid fa-user-shield"></i> Roles</a>
            <a class="btn" routerLink="/administration/auditoria"><i class="fa-solid fa-clipboard-list"></i> Auditoria</a>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3><i class="fa-solid fa-circle-info"></i> Nota</h3></div>
          <p class="mini">Contagens calculadas a partir das listas carregadas, sem números fictícios.</p>
        </div>
      </div>
    }
  `,
})
export class AdminDashboardPage implements OnInit {
  readonly facade = inject(AdministrationFacade);
  readonly companyCtx = inject(CompanyContextService);

  loading = computed(() => this.facade.companies().loading || this.facade.users().loading || this.facade.roles().loading || this.facade.audit().loading);
  error = computed(() => this.facade.companies().error ?? this.facade.users().error ?? this.facade.roles().error ?? this.facade.audit().error);
  companyCount = computed(() => String(this.facade.companies().data?.length ?? 0));
  userCount = computed(() => String(this.facade.users().data?.length ?? 0));
  roleCount = computed(() => String(this.facade.roles().data?.length ?? 0));
  auditCount = computed(() => String(this.facade.audit().data?.length ?? 0));

  ngOnInit(): void { this.reload(); }
  reload(): void {
    this.facade.loadCompanies();
    this.facade.loadUsers();
    this.facade.loadRoles();
    this.facade.loadAudit(0, 20);
  }
}
