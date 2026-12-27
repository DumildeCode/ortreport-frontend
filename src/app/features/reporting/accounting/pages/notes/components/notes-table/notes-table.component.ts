import { Component, Input } from '@angular/core';

export interface NotesTableItem {
  readonly number: number;
  readonly title: string;
  readonly description: string;
  readonly value?: number;
  readonly reference?: string;
}

@Component({
  selector: 'app-notes-table',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th style="width:72px">Nota</th>
            <th>Título</th>
            <th>Descrição</th>
            <th style="text-align:right">Valor</th>
          </tr>
        </thead>
        <tbody>
          @for (note of notes; track note.number) {
            <tr>
              <td><span class="badge blue" style="font-weight:800">#{{ note.number }}</span></td>
              <td style="font-weight:600">{{ note.title }}</td>
              <td class="mini" style="opacity:.85">{{ note.description }} @if (note.reference) { <span class="badge gray" style="margin-left:6px">{{ note.reference }}</span> }</td>
              <td style="text-align:right">
                @if (note.value !== undefined && note.value !== null) {
                  {{ fmt(note.value) }}
                } @else {
                  <span class="mini" style="opacity:.5">—</span>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (notes.length === 0) {
      <div class="empty" style="text-align:center; padding:24px; opacity:.7">
        <i class="fa-solid fa-note-sticky" style="font-size:20px"></i>
        <p class="mini">Sem notas para o período seleccionado.</p>
      </div>
    }
  `,
})
export class NotesTableComponent {
  @Input({ required: true }) notes: readonly NotesTableItem[] = [];
  @Input() currency: string = 'Kz';

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' ' + this.currency;
  }
}
