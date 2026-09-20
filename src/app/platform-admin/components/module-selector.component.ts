
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { PlatformModule } from '../models/module.model';
@Component({
  selector: 'app-module-selector',
  standalone: true,
  template: `
    <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:12px">
      @for (m of modules; track m.id) {
        <label class="tool-card" [style.opacity]="m.core ? '0.9' : '1'" [style.border-color]="selected.includes(m.id) ? 'var(--blue)' : ''">
          <input type="checkbox" [checked]="selected.includes(m.id) || m.core" [disabled]="m.core" (change)="toggle(m.id)" />
          <span style="margin-left:8px"><b>{{m.name}}</b> <span [class]="m.core?'badge green':'badge blue'">{{m.core ? 'CORE ALWAYS' : 'commercial'}}</span></span>
        </label>
      }
    </div>
  `,
})
export class ModuleSelectorComponent {
  @Input({required:true}) modules: readonly PlatformModule[] = [];
  @Input() selected: readonly string[] = [];
  @Output() selectedChange = new EventEmitter<readonly string[]>();
  toggle(id: string): void {
    const set = new Set(this.selected);
    if (set.has(id)) set.delete(id); else set.add(id);
    this.selectedChange.emit([...set]);
  }
}
