
import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { Payment } from '../models/payment.model';
import { PaymentProofViewerComponent } from './payment-proof-viewer.component';
@Component({
  selector: 'app-payment-review',
  standalone: true,
  imports: [PaymentProofViewerComponent],
  template: `
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-file-shield"></i> Proof Viewer</h3></div>
      <app-payment-proof-viewer [payment]="payment" />
      <div style="display:flex; gap:8px; margin-top:16px">
        <button class="btn primary" (click)="approve.emit()" [disabled]="loading">Approve</button>
        <button class="btn danger" (click)="showReject=true">Reject</button>
      </div>
      @if (showReject) {
        <div style="margin-top:12px; padding:12px; border:1px solid var(--border); border-radius:8px">
          <div class="form-group"><label>Motivo (obrigatório)</label><input type="text" [value]="reason()" (input)="onReason($event)" placeholder="Ex: ilegível" /></div>
          <div style="display:flex; gap:8px; margin-top:8px"><button class="btn danger sm" (click)="doReject()" [disabled]="!reason().trim()">Confirmar</button><button class="btn sm" (click)="showReject=false">Cancelar</button></div>
        </div>
      }
    </div>
  `,
})
export class PaymentReviewComponent {
  @Input({required:true}) payment!: Payment;
  @Input() loading = false;
  @Output() approve = new EventEmitter<void>();
  @Output() reject = new EventEmitter<string>();
  showReject = false;
  reason = signal('');
  onReason(e: Event): void { this.reason.set((e.target as HTMLInputElement).value); }
  doReject(): void { this.reject.emit(this.reason()); this.showReject=false; }
}
