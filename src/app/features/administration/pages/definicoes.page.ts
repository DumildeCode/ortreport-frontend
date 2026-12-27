import { Component, OnInit, computed, inject } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { CompanyContextService } from '../../../core/services/company-context.service';
import { AdministrationFacade } from '../facades/administration-facade.service';

@Component({
  selector: 'app-admin-definicoes-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Definições" moduleLabel="Administração" description="Configuração da empresa activa — dados reais" />
    @if (company(); as co) {
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-building"></i> {{ co.name }}</h3><span class="badge blue">ID {{ co.id }}</span></div>
        <div class="detail-grid">
          <div class="detail-item"><div class="mini">NIF</div><b>{{ co.nif }}</b></div>
          <div class="detail-item"><div class="mini">Regime</div><b>{{ co.regime }}</b></div>
          <div class="detail-item"><div class="mini">Exercício</div><b>{{ co.exercicio }}</b></div>
          <div class="detail-item"><div class="mini">Moeda</div><b>{{ co.moeda }}</b></div>
          <div class="detail-item"><div class="mini">Estado</div><b>{{ co.status }}</b></div>
        </div>
        <p class="mini" style="margin-top:10px">A edição completa está disponível em <b>Empresas</b>. As definições globais da plataforma encontram-se separadas na área de administração da plataforma.</p>
      </div>
    } @else {
      <div class="card" style="text-align:center; padding:24px">
        <p class="mini">Nenhuma empresa seleccionada. Escolha uma empresa no selector do topo.</p>
      </div>
    }
    <div class="card" style="margin-top:16px">
      <div class="card-head"><h3><i class="fa-solid fa-sliders"></i> Preferências ERP</h3></div>
      <p class="mini">O tema e o idioma pessoais encontram-se em <b>Configurações → Perfil</b>.</p>
    </div>
  `,
})
export class DefinicoesPage implements OnInit {
  private readonly companyCtx = inject(CompanyContextService);
  private readonly facade = inject(AdministrationFacade);
  company = computed(() => this.companyCtx.activeCompany());
  ngOnInit(): void { this.companyCtx.loadCompanies(); }
}
