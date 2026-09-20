
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { AuditLog } from '../models/audit-log.model';
@Component({
  selector: 'app-audit-table',
  standalone: true,
  template: `
    <div class="table-wrap"><table><thead><tr><th>Timestamp</th><th>Admin</th><th>Action</th><th>Resource</th><th>Result</th></tr></thead><tbody>
      @for (log of logs; track log.id) {
        <tr class="clickable" (click)="select.emit(log)">
          <td class="mini">{{log.timestamp}}</td><td><span class="code">{{log.adminRef}}</span></td><td><span class="badge violet">{{log.action}}</span></td><td>{{log.resource}}</td><td><span [class]="log.result==='SUCCESS'?'badge green':'badge red'">{{log.result}}</span></td>
        </tr>
      }
    </tbody></table></div>
  `,
})
export class AuditTableComponent {
  @Input({required:true}) logs: readonly AuditLog[] = [];
  @Output() select = new EventEmitter<AuditLog>();
}
