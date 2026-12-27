import { Component, EventEmitter, Input, Output } from '@angular/core';

export type ScheduledPeriodType = 'MONTHLY' | 'QUARTERLY' | 'SEMIANNUAL' | 'ANNUAL';
export type ScheduledPeriodAvailability = 'AVAILABLE' | 'GAP';

export interface ScheduledPeriodOption {
  readonly type: ScheduledPeriodType;
  readonly label: string;
  readonly description: string;
  readonly availability: ScheduledPeriodAvailability;
  readonly cronHint: string;
  readonly gapReason?: string | null;
}

/**
 * Card dumb para cada periodicidade de agendamento.
 * Não contém lógica de negócio — apenas Input/Output.
 */
@Component({
  selector: 'app-scheduled-period-card',
  standalone: true,
  template: `
    <div
      class="card"
      style="padding:16px; display:flex; flex-direction:column; gap:10px; border:1px solid var(--border, #e5e7eb); border-radius:12px"
      [style.opacity]="option.availability === 'GAP' ? '0.78' : '1'"
      [style.background]="option.availability === 'AVAILABLE' ? 'var(--surface, #fff)' : 'var(--surface-soft, #f8fafc)'"
    >
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap">
        <div class="icon" style="width:36px; height:36px; display:flex; align-items:center; justify-content:center; border-radius:8px; background:var(--blue-soft, #eff6ff); color:var(--blue, #2563eb)">
          <i [class]="iconFor(option.type)" aria-hidden="true"></i>
        </div>
        <div style="flex:1; min-width:0">
          <div style="font-size:13px; font-weight:800; line-height:1.2">{{ option.label }}</div>
          <div class="mini" style="opacity:.65">{{ option.cronHint }}</div>
        </div>
        @if (option.availability === 'AVAILABLE') {
          <span class="badge green" style="font-size:10px; font-weight:800">DISPONÍVEL</span>
        } @else {
          <span class="badge amber" style="font-size:10px; font-weight:800">Em breve</span>
        }
      </div>

      <p class="mini" style="margin:0; opacity:.75; min-height:32px">{{ option.description }}</p>

      @if (option.availability === 'GAP' && option.gapReason) {
        <div class="alert-item" style="border:1px solid var(--amber, #f59e0b); background:var(--amber-soft, #fef3c7); border-radius:8px; padding:8px 10px; display:flex; gap:8px; align-items:flex-start">
          <i class="fa-solid fa-triangle-exclamation" style="color:var(--amber, #b45309); margin-top:2px" aria-hidden="true"></i>
          <span class="mini" style="opacity:.85">{{ option.gapReason }}</span>
        </div>
      }

      <div style="display:flex; gap:6px; margin-top:auto; flex-wrap:wrap">
        @if (option.availability === 'AVAILABLE') {
          <button class="btn sm primary" type="button" (click)="schedule.emit(option.type)">
            <i class="fa-solid fa-calendar-plus" aria-hidden="true"></i>
            <span style="margin-left:6px">Agendar {{ shortLabel(option.type) }}</span>
          </button>
          <span class="mini" style="opacity:.6; align-self:center">Gera no 1.º dia útil do mês seguinte · 07:00</span>
        } @else {
          <button class="btn sm" type="button" disabled title="Ainda não disponível para esta periodicidade">
            <i class="fa-solid fa-lock" aria-hidden="true"></i>
            <span style="margin-left:6px">Indisponível</span>
          </button>
          <span class="mini" style="opacity:.55; align-self:center">Disponível em breve para esta periodicidade.</span>
        }
      </div>
    </div>
  `,
})
export class ScheduledPeriodCardComponent {
  @Input({ required: true }) option!: ScheduledPeriodOption;
  @Output() schedule = new EventEmitter<ScheduledPeriodType>();

  iconFor(type: ScheduledPeriodType): string {
    switch (type) {
      case 'MONTHLY':
        return 'fa-solid fa-calendar-days';
      case 'QUARTERLY':
        return 'fa-solid fa-calendar-week';
      case 'SEMIANNUAL':
        return 'fa-solid fa-calendar-check';
      case 'ANNUAL':
        return 'fa-solid fa-calendar';
      default:
        return 'fa-solid fa-calendar';
    }
  }

  shortLabel(type: ScheduledPeriodType): string {
    switch (type) {
      case 'MONTHLY':
        return 'mensal';
      case 'QUARTERLY':
        return 'trimestral';
      case 'SEMIANNUAL':
        return 'semestral';
      case 'ANNUAL':
        return 'anual';
      default:
        return type;
    }
  }
}
