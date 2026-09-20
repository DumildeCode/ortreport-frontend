import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { AuditLog } from '../models/audit-log.model';
import { AuditTableComponent } from '../components/audit-table.component';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [PageHeaderComponent, AuditTableComponent],
  template: `
    <app-page-header title="Audit" moduleLabel="Platform Admin" description="Platform Admin Audit — não misturar com audit operacional · Before/After" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div></div>
    } @else {
      <div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-table"></i> AuditTable (reutilizável)</h3></div>
        <app-audit-table [logs]="logs()" (select)="selected.set($event)" />
      </div>
      @if (selected()) {
        <div class="card">
          <div class="card-head"><h3><i class="fa-solid fa-circle-info"></i> Detail — {{ selected()!.id }}</h3><button class="btn sm" (click)="selected.set(null)">Fechar</button></div>
          <div class="grid-2">
            <div><div class="mini">Before</div><pre class="code" style="white-space:pre-wrap; margin-top:6px">{{ stringify(selected()!.before) }}</pre></div>
            <div><div class="mini">After</div><pre class="code" style="white-space:pre-wrap; margin-top:6px">{{ stringify(selected()!.after) }}</pre></div>
          </div>
        </div>
      }
    }
  `,
})
export class AuditPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  logs = signal<readonly AuditLog[]>([]);
  selected = signal<AuditLog | null>(null);
  loading = signal(true);
  ngOnInit(): void {
    this.api.getAuditLogs().subscribe({
      next: (v) => {
        this.logs.set(v);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
  stringify(v: unknown): string {
    return v ? JSON.stringify(v, null, 2) : '—';
  }
}
