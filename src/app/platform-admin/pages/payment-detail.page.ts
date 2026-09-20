
import { Component, OnInit, signal, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { Payment } from '../models/payment.model';
import { NotificationService } from '../../core/services/notification.service';
import { PaymentProofViewerComponent } from '../components/payment-proof-viewer.component';
@Component({
  selector: 'app-pay-detail',
  standalone: true,
  imports: [PageHeaderComponent, PaymentProofViewerComponent],
  template: `
    <app-page-header title="Payment Review" moduleLabel="Platform Admin" description="BANK_TRANSFER — Proof → Review → Approve/Reject (reason required)" />
    @if (loading()) { <div class="card"><div class="skeleton sk-line"></div></div> }
    @else if (!pay()) { <div class="card" style="text-align:center; padding:40px"><p class="mini">Resource not found.</p></div> }
    @else {
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h3><i class="fa-solid fa-money-bill-transfer"></i> Payment</h3><span [class]="pay()!.status==='APPROVED'?'badge green':'badge amber'">{{pay()!.status}}</span></div>
          <div class="detail-grid">
            <div class="detail-item"><div class="mini">paymentRef</div><b>{{pay()!.paymentRef}}</b></div>
            <div class="detail-item"><div class="mini">subscriptionRef</div><b>{{pay()!.subscriptionRef}}</b></div>
            <div class="detail-item"><div class="mini">Amount</div><b>{{fmt(pay()!.amount)}}</b></div>
            <div class="detail-item"><div class="mini">Method</div><span class="badge blue">{{pay()!.method}}</span></div>
            <div class="detail-item"><div class="mini">CreatedAt</div><b>{{pay()!.createdAt}}</b></div>
          </div>
          @if (pay()!.method==='BANK_TRANSFER') {
            <div style="margin-top:16px; padding:12px; background:var(--amber-soft); border-radius:8px; font-size:12px">
              <b>Requires Proof:</b> YES — revisão obrigatória antes de aprovar.
            </div>
          }
        </div>
        <div class="card">
          <div class="card-head"><h3><i class="fa-solid fa-file-shield"></i> PaymentProofViewer (reutilizável)</h3></div>
          <app-payment-proof-viewer [payment]="pay()!" />
          <div style="display:flex; gap:8px; margin-top:16px">
            <button class="btn primary" (click)="approve()" [disabled]="actionLoading()"><i class="fa-solid fa-check"></i> Approve</button>
            <button class="btn danger" (click)="askReject=true" [disabled]="actionLoading()"><i class="fa-solid fa-xmark"></i> Reject</button>
          </div>
          @if (askReject) {
            <div style="margin-top:12px; padding:12px; border:1px solid var(--border); border-radius:8px">
              <div class="form-group"><label>Motivo (obrigatório)</label><input type="text" [value]="reason()" (input)="onReason($event)" placeholder="Ex: comprovativo ilegível" /></div>
              <div style="display:flex; gap:8px; margin-top:8px"><button class="btn danger sm" (click)="reject()" [disabled]="!reason().trim() || actionLoading()">Confirmar Rejeição</button><button class="btn sm" (click)="askReject=false">Cancelar</button></div>
            </div>
          }
          @if (actionLoading()) { <div class="skeleton sk-line" style="margin-top:12px"></div> }
        </div>
      </div>
    }
  `,
})
export class PaymentDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(PlatformApiService);
  private readonly notifyService = inject(NotificationService);
  pay = signal<Payment | undefined>(undefined);
  loading = signal(true);
  actionLoading = signal(false);
  askReject = false;
  reason = signal('');
  ngOnInit(): void {
    const ref = this.route.snapshot.paramMap.get('ref') ?? '';
    this.api.getPayment(ref).subscribe({ next: (v)=>{ this.pay.set(v); this.loading.set(false);}, error:()=>this.loading.set(false)});
  }
  onReason(e: Event): void { this.reason.set((e.target as HTMLInputElement).value); }
  approve(): void {
    const p = this.pay(); if (!p) return;
    this.actionLoading.set(true);
    this.api.approvePayment(p.paymentRef).subscribe({
      next: () => { this.actionLoading.set(false); this.notifyService.show('success','Approved','Pagamento aprovado.'); this.pay.set({ ...p, status: 'APPROVED', reviewStatus: 'APPROVED' }); },
      error: () => { this.actionLoading.set(false); this.notifyService.show('error','Error','Unexpected error.'); }
    });
  }
  reject(): void {
    const p = this.pay(); if (!p || !this.reason().trim()) return;
    this.actionLoading.set(true);
    this.api.rejectPayment(p.paymentRef, this.reason()).subscribe({
      next: () => { this.actionLoading.set(false); this.askReject=false; this.notifyService.show('warning','Rejected','Pagamento rejeitado: '+this.reason()); this.pay.set({ ...p, status: 'REJECTED', reviewStatus: 'REJECTED' }); },
      error: () => { this.actionLoading.set(false); }
    });
  }
  notify(type: 'info'|'success'|'error'|'warning', title: string, msg: string): void { this.notifyService.show(type,title,msg); }
  fmt(v:number){ return new Intl.NumberFormat('pt-PT').format(v)+' Kz'; }
}
