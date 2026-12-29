import { Component, Input } from '@angular/core';
import type { PgcaNote } from '../../models/pgca-notes.model';

@Component({
  selector: 'app-pgca-notes-01-04',
  standalone: true,
  template: `
    @for (note of notes; track note.number) {
      <div style="border:1px solid #e5e7eb; border-radius:6px; margin-bottom:10px; overflow:hidden">
        <div style="background:#f0f4f9; padding:8px 12px; display:flex; gap:8px; align-items:center">
          <span style="background:#1b75bb; color:white; border-radius:99px; padding:2px 8px; font-size:10px; font-weight:800">Nota {{ note.number }}</span>
          <b style="font-size:11px">{{ note.title }}</b>
          <span class="badge" [class]="note.applicable ? 'green' : 'gray'" style="margin-left:auto; font-size:9px">{{ note.applicable ? 'Aplicável' : 'Não aplicável — omitida com divulgação' }}</span>
        </div>
        <div style="padding:10px 12px; font-size:11px; line-height:1.6">{{ note.content }}</div>
        @if (note.number === 4) {
          <div style="padding:0 12px 10px; font-size:10px; overflow-x:auto; max-width:100%">
            <div style="font-weight:700; margin-bottom:4px">Quadro 4.1 — Composição</div>
            <div style="display:grid; grid-template-columns: 1fr 100px 100px; gap:0; border:1px solid #e5e7eb; font-size:10px">
              <span style="background:#f8fafc; padding:4px; font-weight:700">Rubrica</span><span style="background:#f8fafc; padding:4px; text-align:right; font-weight:700">2025</span><span style="background:#f8fafc; padding:4px; text-align:right; font-weight:700">2024</span>
              <span style="padding:4px; border-top:1px solid #e5e7eb">Terrenos</span><span style="padding:4px; text-align:right; border-top:1px solid #e5e7eb">200k</span><span style="padding:4px; text-align:right; border-top:1px solid #e5e7eb">200k</span>
              <span style="padding:4px; border-top:1px solid #e5e7eb">Equipamento</span><span style="padding:4px; text-align:right; border-top:1px solid #e5e7eb">650k</span><span style="padding:4px; text-align:right; border-top:1px solid #e5e7eb">600k</span>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class PgcaNotes0104Component {
  @Input({ required: true }) notes!: readonly PgcaNote[];
}
