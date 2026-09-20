
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { PaymentMethod } from '../models/payment-method.model';
@Component({
  selector: 'app-payment-method-card',
  standalone: true,
  template: `
    <div class="card" style="animation:fadeUp .25s var(--ease)">
      <div class="card-head"><h3><i class="fa-solid fa-credit-card"></i> {{method.displayName}}</h3><span [class]="method.enabled?'badge green':'badge red'">{{method.enabled?'enabled':'disabled'}}</span></div>
      <p class="mini" style="margin-bottom:10px">{{method.instructions}}</p>
      <div class="pill-row">
        <span class="badge gray">{{method.type}}</span>
        @if (method.requiresProof) { <span class="badge amber">Requires Proof YES</span> }
      </div>
      <button class="btn" style="margin-top:12px; width:100%; justify-content:center" (click)="toggle.emit(method.type)">Toggle</button>
    </div>
  `,
})
export class PaymentMethodCardComponent {
  @Input({required:true}) method!: PaymentMethod;
  @Output() toggle = new EventEmitter<string>();
}
