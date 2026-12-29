import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { Exercise } from '../../models/exercise.model';
import { exerciseStatusLabel, isExerciseOpen } from '../../models/exercise.model';

@Component({
  selector: 'app-exercise-selector',
  standalone: true,
  template: `
    <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; max-width:100%">
      <span class="mini" style="font-weight:700">Exercício:</span>
      <select [value]="selectedId" (change)="onChange($event)" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px; flex:1 1 220px; min-width:0; width:100%; max-width:100%">
        <option value="">— seleccionar —</option>
        @for (e of exercises; track e.id) {
          <option [value]="e.id" [selected]="e.id===selectedId">
            {{ e.name }} ({{ e.fiscalYear }}) — {{ label(e) }} {{ e.selected===1 ? '• activo' : '' }}
          </option>
        }
      </select>
      @if (selected) {
        <span class="badge" [class]="isOpen(selected) ? 'green' : 'red'">{{ label(selected) }}</span>
        @if (selected.allowsReleases===1) { <span class="badge blue">Movimentos permitidos</span> }
      }
    </div>
  `,
  styles: [':host { display: block; min-width: 0; max-width: 100%; }'],
})
export class ExerciseSelectorComponent {
  @Input({ required: true }) exercises: readonly Exercise[] = [];
  @Input() selectedId: number | null = null;
  @Output() selectedIdChange = new EventEmitter<number | null>();

  get selected(): Exercise | null {
    if (this.selectedId === null) return null;
    return this.exercises.find((e) => e.id === this.selectedId) ?? null;
  }

  isOpen(e: Exercise): boolean { return isExerciseOpen(e); }
  label(e: Exercise): string { return exerciseStatusLabel(e); }

  onChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const v = target.value;
    const n = v ? Number(v) : null;
    this.selectedIdChange.emit(n !== null && Number.isFinite(n) ? n : null);
  }
}
