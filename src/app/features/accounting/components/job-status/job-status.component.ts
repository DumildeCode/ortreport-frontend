import { Component, EventEmitter, Input, Output } from '@angular/core';

export type JobState = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

@Component({
  selector: 'app-job-status',
  standalone: true,
  template: `
    <div class="alert-item"
         [style.background]="state === 'FAILED' ? 'var(--red-soft)' : state === 'COMPLETED' ? 'var(--green-soft)' : 'var(--blue-soft)'"
         [style.border-color]="state === 'FAILED' ? 'var(--red)' : state === 'COMPLETED' ? 'var(--green)' : 'var(--blue)'">
      <div class="ai-icon" [class]="state === 'FAILED' ? 'red' : state === 'COMPLETED' ? 'green' : 'blue'">
        @if (state === 'QUEUED') { <i class="fa-solid fa-hourglass-half"></i> }
        @if (state === 'PROCESSING') { <i class="fa-solid fa-spinner fa-spin"></i> }
        @if (state === 'COMPLETED') { <i class="fa-solid fa-check"></i> }
        @if (state === 'FAILED') { <i class="fa-solid fa-triangle-exclamation"></i> }
      </div>
      <div style="flex:1">
        <h4>{{ title }}</h4>
        <p>{{ message }}</p>
        @if (jobId) {
          <div class="mini" style="margin-top:4px">Job: <span class="hash">{{ jobId }}</span></div>
        }
      </div>
      @if (state === 'PROCESSING' || state === 'QUEUED') {
        <span class="badge blue">Em processamento…</span>
      }
      @if (state === 'FAILED' && retryLabel) {
        <button class="btn sm primary" type="button" (click)="retry.emit()">{{ retryLabel }}</button>
      }
    </div>
  `,
})
export class JobStatusComponent {
  @Input({ required: true }) state!: JobState;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) message!: string;
  @Input() jobId: string | null = null;
  @Input() retryLabel: string | null = null;
  @Output() retry = new EventEmitter<void>();
}
