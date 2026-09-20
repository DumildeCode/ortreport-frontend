
import { Component, Input } from '@angular/core';
import { Payment } from '../models/payment.model';
@Component({
  selector: 'app-payment-proof-viewer',
  standalone: true,
  template: `
    <div style="padding:14px; background:var(--surface-3); border-radius:8px">
      @if (payment.proofHash) {
        <div class="mini">Hash</div><div class="hash" style="margin-top:4px">{{payment.proofHash}}</div>
        <div class="mini" style="margin-top:10px">Size: {{payment.proofSize}} bytes · Upload: {{payment.proofUploadedAt}}</div>
        <div style="margin-top:12px; padding:10px; background:var(--surface); border:1px dashed var(--border); border-radius:8px; text-align:center">
          <i class="fa-solid fa-file-pdf" style="font-size:28px; color:var(--red)"></i><div class="mini" style="margin-top:6px">Preview simulado — blob seguro</div>
        </div>
      } @else {
        <p class="mini">Sem comprovativo.</p>
      }
    </div>
  `,
})
export class PaymentProofViewerComponent {
  @Input({required:true}) payment!: Payment;
}
