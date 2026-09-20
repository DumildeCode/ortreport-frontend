
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
@Component({
  selector: 'app-admins',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Platform Administrators" moduleLabel="Platform Admin" description="Administrar exclusivamente Platform Administrators — nunca Customer Users" />
    <div class="card"><div class="card-head"><h3><i class="fa-solid fa-user-shield"></i> Platform Admins</h3><button class="btn primary" type="button"><i class="fa-solid fa-plus"></i> Novo Admin</button></div>
      <div class="table-wrap"><table><thead><tr><th>Admin Ref</th><th>Nome</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>
        <tr><td><span class="code">ADM-001</span></td><td><b>Samanta Leitão</b></td><td>samanta@ortreport.ao</td><td><span class="badge violet">PLATFORM_ADMIN</span></td><td><span class="badge green">ACTIVE</span></td></tr>
        <tr><td><span class="code">ADM-002</span></td><td><b>Kenzo Maki</b></td><td>kenzo@ortreport.ao</td><td><span class="badge blue">AUDITOR</span></td><td><span class="badge green">ACTIVE</span></td></tr>
      </tbody></table></div>
      <p class="mini" style="margin-top:12px">Gap: API /api/platform-admin/admins ainda não exposta — usar mock até backend pronto.</p>
    </div>
  `,
})
export class AdminsPage {}
