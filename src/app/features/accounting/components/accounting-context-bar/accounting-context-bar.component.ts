import { Component, Input } from '@angular/core';
import type { Exercise } from '../../models/exercise.model';
import { isExerciseOpen } from '../../models/exercise.model';

@Component({
  selector: 'app-accounting-context-bar',
  standalone: true,
  template: `
    <div class="card" style="padding:14px 16px; display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between">
      <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap">
        @if (exercise) {
          <span class="badge" [class]="isOpen ? 'green' : 'red'">
            <i class="fa-solid" [class.fa-lock-open]="isOpen" [class.fa-lock]="!isOpen"></i>
            Exercício {{ exercise.fiscalYear }} — {{ isOpen ? 'ABERTO' : 'FECHADO' }}
          </span>
          <span class="mini"> {{ exercise.name }} · {{ exercise.startDate }} → {{ exercise.endDate }}</span>
          @if (exercise.allowsReleases === 1) {
            <span class="badge blue">Movimentos permitidos</span>
          }
        } @else {
          <span class="badge gray">Sem exercício activo</span>
        }
        @if (companyName) {
          <span class="code"><i class="fa-solid fa-building"></i> {{ companyName }}</span>
        }
      </div>
      <div style="display:flex; gap:8px; align-items:center">
        <ng-content />
      </div>
    </div>
  `,
})
export class AccountingContextBarComponent {
  @Input() exercise: Exercise | null = null;
  @Input() companyName: string | null = null;

  get isOpen(): boolean {
    if (!this.exercise) return false;
    return isExerciseOpen(this.exercise);
  }
}
