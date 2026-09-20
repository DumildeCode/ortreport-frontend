
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Settings" moduleLabel="Platform Admin" description="currency · billing defaults · payment defaults · trial · plan availability" />
    <div class="grid-2">
      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-coins"></i> Currency</h3></div><div class="form-group"><label>Currency</label><select><option>AOA — Kwanza</option></select></div><p class="mini" style="margin-top:8px">Moeda única AOA para Platform Admin.</p></div>
      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-clock"></i> Trial</h3></div><div class="form-group"><label>Dias trial</label><input type="number" value="14" /></div><button class="btn primary sm" style="margin-top:8px" type="button">Guardar</button></div>
      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-layer-group"></i> Plan Availability</h3></div><label style="display:flex; gap:8px; align-items:center"><input type="checkbox" checked /> FREE enabled</label><label style="display:flex; gap:8px; align-items:center; margin-top:8px"><input type="checkbox" checked /> ENTERPRISE enabled</label></div>
      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-bell"></i> Notifications</h3></div><label style="display:flex; gap:8px; align-items:center"><input type="checkbox" checked /> Pagamentos under review</label></div>
    </div>
  `,
})
export class SettingsPage {}
