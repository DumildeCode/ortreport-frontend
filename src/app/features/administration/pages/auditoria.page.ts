import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AdministrationFacade } from '../facades/administration-facade.service';

@Component({
  selector: 'app-admin-auditoria-page',
  standalone: true,
  imports: [PageHeaderComponent, FormsModule],
  template: `
    <app-page-header title="Auditoria" moduleLabel="Administração" description="Registo cronológico das operações administrativas" />
    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-clipboard-list"></i> Auditoria ({{ filtered().length }})</h3>
        <div style="display:flex; gap:8px; align-items:center">
          <button class="btn sm" type="button" (click)="prev()" [disabled]="page() === 0">Anterior</button>
          <span class="mini">Página {{ page() + 1 }}</span>
          <button class="btn sm" type="button" (click)="next()">Seguinte</button>
          <button class="btn sm primary" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i></button>
        </div>
      </div>
      <div class="filter-bar"><div class="search-input"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Filtrar por acção, entidade..." [(ngModel)]="query" /></div></div>
      @if (facade.audit().loading) { <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div><div class="skeleton sk-line"></div> }
      @if (facade.audit().error; as err) {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Não foi possível carregar a auditoria</h4><p>{{ err.message }}</p>@if (err.status === 403) { <p class="mini">Não tem permissão para consultar a auditoria.</p> }</div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (!facade.audit().loading && !facade.audit().error) {
        @if (filtered().length === 0) { <p class="mini" style="text-align:center; padding:18px">Sem registos de auditoria para esta empresa.</p> }
        @else {
          <div class="table-wrap"><table>
            <thead><tr><th>ID</th><th>Acção</th><th>Entidade</th><th>User</th><th>Criado em</th><th>Detalhe</th></tr></thead>
            <tbody>
              @for (a of filtered(); track a.id) {
                <tr (click)="selected.set(selected() === a.id ? null : a.id)" class="clickable">
                  <td>{{ a.id }}</td><td><span class="code">{{ a.action }}</span></td>
                  <td>{{ a.entity }} #{{ a.entityId ?? '—' }}</td><td>{{ a.userId ?? '—' }}</td>
                  <td class="mini">{{ a.createdAt ?? '—' }}</td>
                  <td>
                    @if (selected() === a.id) {
                      <div class="mini">IP {{ a.ipAddress ?? '—' }} · {{ a.userAgent ?? '' }}</div>
                      <div class="mini">Antes: {{ a.beforeData ?? '—' }}</div>
                      <div class="mini">Depois: {{ a.afterData ?? '—' }}</div>
                    } @else { <span class="mini">ver</span> }
                  </td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      }
    </div>
  `,
})
export class AuditoriaPage implements OnInit {
  readonly facade = inject(AdministrationFacade);
  query = '';
  page = signal<number>(0);
  selected = signal<number | null>(null);
  filtered = computed(() => {
    const data = this.facade.audit().data ?? [];
    const q = this.query.toLowerCase().trim();
    if (!q) return data;
    return data.filter((a) => a.action.toLowerCase().includes(q) || a.entity.toLowerCase().includes(q));
  });
  ngOnInit(): void { this.reload(); }
  reload(): void { this.facade.loadAudit(this.page(), 20); }
  prev(): void { if (this.page() > 0) { this.page.set(this.page() - 1); this.reload(); } }
  next(): void { this.page.set(this.page() + 1); this.reload(); }
}
