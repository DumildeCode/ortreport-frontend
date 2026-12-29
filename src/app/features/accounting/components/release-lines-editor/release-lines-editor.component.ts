import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import type { BackendAccount } from '../../models/account-backend.model';
import type { ReleaseLine } from '../../models/release.model';

export interface NewLineRequest {
  readonly idAccount: number;
  readonly description?: string;
  readonly debit?: number;
  readonly credit?: number;
  readonly coin: string;
  readonly exchangeRate?: number;
}

@Component({
  selector: 'app-release-lines-editor',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Conta</th>
            <th>Descrição</th>
            <th style="text-align:right">Débito</th>
            <th style="text-align:right">Crédito</th>
            <th>Moeda</th>
            <th>Taxa</th>
            @if (editable) { <th></th> }
          </tr>
        </thead>
        <tbody>
          @for (l of lines; track l.id) {
            <tr>
              <td><b>{{ l.accountCode }}</b> — {{ l.accountName }}</td>
              <td>{{ l.description ?? '—' }}</td>
              <td style="text-align:right">{{ fmt(l.debit) }}</td>
              <td style="text-align:right">{{ fmt(l.credit) }}</td>
              <td>{{ l.coin ?? 'AOA' }}</td>
              <td>{{ l.exchangeRate ?? '—' }}</td>
              @if (editable) {
                <td><button class="btn sm" type="button" (click)="remove.emit(l)">Eliminar</button></td>
              }
            </tr>
          }
          @if (lines.length === 0) {
            <tr><td colspan="7" style="text-align:center" class="mini">Sem linhas. Adicione pelo menos 2 linhas para confirmar.</td></tr>
          }
        </tbody>
      </table>
    </div>

    @if (editable) {
      <div class="card" style="margin-top:12px; background:var(--surface-2)">
        <h4 style="font-size:12px; font-weight:700; margin-bottom:8px">Adicionar linha</h4>
        <div class="form-row three">
          <div class="form-group">
            <label>Conta <span class="req">*</span></label>
            <select [value]="acc()" (change)="onAcc($event)">
              <option value="">— seleccionar —</option>
              @for (a of accounts; track a.id) {
                <option [value]="a.id">{{ a.code }} — {{ a.name }}</option>
              }
            </select>
          </div>
          <div class="form-group"><label>Débito</label><input type="number" [value]="debit() ?? ''" (input)="onDebit($event)" placeholder="0.00" /></div>
          <div class="form-group"><label>Crédito</label><input type="number" [value]="credit() ?? ''" (input)="onCredit($event)" placeholder="0.00" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Descrição</label><input type="text" [value]="desc()" (input)="onDesc($event)" /></div>
          <div class="form-group"><label>Moeda</label><input type="text" [value]="coin()" (input)="onCoin($event)" placeholder="AOA" maxlength="3" /></div>
          <div class="form-group"><label>Taxa Câmbio</label><input type="number" [value]="rate() ?? ''" (input)="onRate($event)" placeholder="1.0" /></div>
        </div>
        @if (coin().trim().toUpperCase() !== 'AOA' && !rate()) {
          <p class="mini" style="color:var(--red)">Se moeda ≠ AOA, taxa de câmbio é obrigatória.</p>
        }
        @if ((debit() ?? 0) > 0 && (credit() ?? 0) > 0) {
          <p class="mini" style="color:var(--red)">Uma linha não pode ter débito e crédito simultaneamente &gt;0.</p>
        }
        <button class="btn primary sm" type="button" (click)="add()" [disabled]="!acc() || ((debit() ?? 0) > 0 && (credit() ?? 0) > 0) || (coin().trim().toUpperCase() !== 'AOA' && !rate())">Adicionar</button>
      </div>
    }
  `,
})
export class ReleaseLinesEditorComponent {
  @Input({ required: true }) lines: readonly ReleaseLine[] = [];
  @Input({ required: true }) accounts: readonly BackendAccount[] = [];
  @Input() editable = false;
  @Output() addLine = new EventEmitter<NewLineRequest>();
  @Output() remove = new EventEmitter<ReleaseLine>();

  acc = signal<number | null>(null);
  debit = signal<number | null>(null);
  credit = signal<number | null>(null);
  desc = signal<string>('');
  coin = signal<string>('AOA');
  rate = signal<number | null>(null);

  onAcc(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const v = target.value ? Number(target.value) : null;
    this.acc.set(v !== null && Number.isFinite(v) ? v : null);
  }
  onDebit(event: Event): void {
    const target = event.target as HTMLInputElement;
    const v = target.valueAsNumber;
    this.debit.set(Number.isFinite(v) ? v : null);
  }
  onCredit(event: Event): void {
    const target = event.target as HTMLInputElement;
    const v = target.valueAsNumber;
    this.credit.set(Number.isFinite(v) ? v : null);
  }
  onDesc(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.desc.set(target.value);
  }
  onCoin(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.coin.set(target.value);
  }
  onRate(event: Event): void {
    const target = event.target as HTMLInputElement;
    const v = target.valueAsNumber;
    this.rate.set(Number.isFinite(v) ? v : null);
  }

  add(): void {
    const idAccount = this.acc();
    if (!idAccount) return;
    const debit = this.debit();
    const credit = this.credit();
    if (debit !== null && credit !== null && debit > 0 && credit > 0) return;
    const coin = this.coin().trim() || 'AOA';
    if (coin.toUpperCase() !== 'AOA' && !this.rate()) return;
    this.addLine.emit({
      idAccount,
      description: this.desc().trim() || undefined,
      debit: debit ?? undefined,
      credit: credit ?? undefined,
      coin,
      exchangeRate: this.rate() ?? undefined,
    });
    this.acc.set(null);
    this.debit.set(null);
    this.credit.set(null);
    this.desc.set('');
    this.rate.set(null);
  }

  fmt(v: number | string): string {
    const n = typeof v === 'string' ? Number(v) : v;
    if (!Number.isFinite(n)) return String(v);
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' Kz';
  }
}
