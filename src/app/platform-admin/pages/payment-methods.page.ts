import { Component, OnInit, signal, inject } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PlatformApiService } from '../services/platform-api.service';
import { PaymentMethod } from '../models/payment-method.model';
import { PaymentMethodCardComponent } from '../components/payment-method-card.component';

@Component({
  selector: 'app-pay-methods',
  standalone: true,
  imports: [PageHeaderComponent, PaymentMethodCardComponent],
  template: `
    <app-page-header title="Payment Methods" moduleLabel="Platform Admin" description="Multicaixa Express · Referência Express · Transferência Bancária (Requires Proof YES)" />
    @if (loading()) {
      <div class="card"><div class="skeleton sk-line"></div></div>
    } @else {
      <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr)); gap:16px">
        @for (m of methods(); track m.type) {
          <app-payment-method-card [method]="m" (toggle)="toggle($event)" />
        }
      </div>
      <p class="mini" style="margin-top:12px">PaymentMethodCard reutilizável — não expõe API keys/secrets.</p>
    }
  `,
})
export class PaymentMethodsPage implements OnInit {
  private readonly api = inject(PlatformApiService);
  methods = signal<readonly PaymentMethod[]>([]);
  loading = signal(true);
  ngOnInit(): void {
    this.api.getPaymentMethods().subscribe({
      next: (v) => {
        this.methods.set(v);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
  toggle(type: string): void {
    const current = this.methods();
    const updated = current.map((m) => (m.type === type ? { ...m, enabled: !m.enabled } : m));
    this.methods.set(updated);
  }
}
