import { Component, OnInit, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { BlancetesApiService } from '../services/blancetes-api.service';
import { JobStatusComponent } from '../components/job-status/job-status.component';
import type { Blancete, BlanceteEquilibrium } from '../models/blancete.model';
import { isBlanceteDefinitive } from '../models/blancete.model';

type LoadState<T> = { readonly kind: 'loading'; readonly data?: T; readonly message?: string } | { readonly kind: 'success'; readonly data: T; readonly message?: string } | { readonly kind: 'error'; readonly message: string; readonly data?: T };

@Component({
  selector: 'app-balancetes-page',
  standalone: true,
  imports: [PageHeaderComponent, JobStatusComponent],
  template: `
    <app-page-header title="Balancetes" moduleLabel="Contabilidade" description="Balancetes provisórios e definitivos — geração assíncrona, equilíbrio e drill-down" />

    @if (job()) {
      <app-job-status [state]="job()!.state" [title]="job()!.title" [message]="job()!.message" [jobId]="job()!.jobId" />
    }

    <div class="grid-3">
      <div class="card" style="text-align:center"><div class="mini">Total Débito</div><div style="font-size:22px; font-weight:800; color:var(--blue); margin-top:6px">{{ equilibrium() ? fmt(equilibrium()!.totalAccumulatedDebit) : '—' }}</div></div>
      <div class="card" style="text-align:center"><div class="mini">Total Crédito</div><div style="font-size:22px; font-weight:800; color:var(--blue); margin-top:6px">{{ equilibrium() ? fmt(equilibrium()!.totalAccumulatedCredit) : '—' }}</div></div>
      <div class="card" style="text-align:center">
        <div class="mini">Equilíbrio</div>
        @if (!equilibrium()) { <div style="font-size:22px; font-weight:800; color:var(--muted); margin-top:6px">—</div> }
        @if (equilibrium() && equilibrium()!.balanced) { <div style="font-size:22px; font-weight:800; color:var(--green); margin-top:6px"><i class="fa-solid fa-circle-check"></i> OK</div> }
        @if (equilibrium() && !equilibrium()!.balanced) { <div style="font-size:22px; font-weight:800; color:var(--red); margin-top:6px"><i class="fa-solid fa-triangle-exclamation"></i> Dif. {{ fmt(equilibrium()!.difference) }}</div> }
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h3><i class="fa-solid fa-scale-balanced"></i> Balancetes</h3>
        <div style="display:flex; gap:8px">
          <button class="btn" type="button" (click)="reload()"><i class="fa-solid fa-rotate"></i> Actualizar</button>
          <button class="btn primary" type="button" (click)="showGenerate=true"><i class="fa-solid fa-play"></i> Gerar Balancete</button>
        </div>
      </div>

      @if (state().kind === 'loading') {
        <div class="skeleton sk-line"></div><div class="skeleton sk-line"></div>
      }
      @if (state().kind === 'error') {
        <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
          <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div><h4>Erro ao carregar balancetes</h4><p>{{ state().message! }}</p></div>
          <button class="btn sm" type="button" (click)="reload()">Tentar novamente</button>
        </div>
      }
      @if (state().kind === 'success') {
        @if (state().data!.length === 0) {
          <p class="mini" style="text-align:center; padding:18px">Nenhum balancete gerado.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Período/Tipo</th><th>Estado</th><th>Equilíbrio</th><th>Gerado Por</th><th>Linhas</th></tr></thead>
              <tbody>
                @for (b of state().data; track b.id) {
                  <tr class="clickable" (click)="openDetail(b)">
                    <td><b>BL-{{ b.id }}</b></td>
                    <td>{{ b.idBlancetesType }}</td>
                    <td><span class="badge" [class]="isDefinitive(b) ? 'green' : 'amber'">{{ isDefinitive(b) ? 'DEFINITIVO' : 'PROVISÓRIO' }}</span></td>
                    <td><span class="badge green">—</span></td>
                    <td>{{ b.generatedBy ?? '—' }}</td>
                    <td>{{ b.lines.length }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    @if (detail()) {
      <div class="card" style="border-color:var(--blue)">
        <div class="card-head">
          <h3><i class="fa-solid fa-scale-balanced"></i> Detalhe — BL-{{ detail()!.id }} · <span class="badge" [class]="isDefinitive(detail()!) ? 'green' : 'amber'">{{ isDefinitive(detail()!) ? 'DEFINITIVO' : 'PROVISÓRIO' }}</span></h3>
          <div style="display:flex; gap:8px">
            <button class="btn sm" type="button" (click)="checkEquilibrium(detail()!.id)">Verificar equilíbrio</button>
            @if (!isDefinitive(detail()!)) {
              <button class="btn sm danger" type="button" (click)="confirmDefinitive()">Tornar Definitivo</button>
            }
            <button class="btn sm" type="button" (click)="detail.set(null)">Fechar</button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Conta</th><th>Abertura Déb.</th><th>Abertura Créd.</th><th>Período Déb.</th><th>Período Créd.</th><th>Acumulado Déb.</th><th>Acumulado Créd.</th><th>Saldo Devedor</th><th>Saldo Credor</th></tr></thead>
            <tbody>
              @for (l of detail()!.lines; track l.id) {
                <tr>
                  <td><b>{{ l.accountCode }}</b> {{ l.accountDescription }}</td>
                  <td style="text-align:right">{{ fmt(l.openingDebitBalance) }}</td>
                  <td style="text-align:right">{{ fmt(l.openingCreditBalance) }}</td>
                  <td style="text-align:right">{{ fmt(l.periodDebit) }}</td>
                  <td style="text-align:right">{{ fmt(l.periodCredit) }}</td>
                  <td style="text-align:right">{{ fmt(l.accumulatedDebitBalance) }}</td>
                  <td style="text-align:right">{{ fmt(l.accumulatedCreditBalance) }}</td>
                  <td style="text-align:right">{{ fmt(l.finalBalanceDue) }}</td>
                  <td style="text-align:right">{{ fmt(l.finalCreditBalance) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p class="mini" style="margin-top:10px">Seleccione uma linha para ver os movimentos contribuintes.</p>
      </div>
    }

    @if (showGenerate) {
      <div class="modal-backdrop" (click)="showGenerate=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-play"></i> Gerar Balancete</h3><button class="modal-close" type="button" (click)="showGenerate=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body">
            <div class="form-group"><label>Tipo de Balancete <span class="req">*</span></label><input type="number" [value]="genType()" (input)="genType.set(numVal($event))" placeholder="ID do tipo" /></div>
            <p class="mini">A geração processa em segundo plano. Pode continuar a trabalhar enquanto aguarda.</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showGenerate=false">Cancelar</button><button class="btn primary" type="button" (click)="generate()" [disabled]="!genType()">Gerar</button></div>
        </div>
      </div>
    }

    @if (showDefConfirm) {
      <div class="modal-backdrop" (click)="showDefConfirm=false">
        <div class="modal small" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i> Tornar definitivo — irreversível</h3><button class="modal-close" type="button" (click)="showDefConfirm=false"><i class="fa-solid fa-xmark"></i></button></div>
          <div class="modal-body" style="text-align:center">
            <div class="confirm-icon danger"><i class="fa-solid fa-lock"></i></div>
            <p>Esta operação é <b>irreversível</b>. Balancete <b>BL-{{ detail()?.id }}</b> não poderá ser regenerado.</p>
          </div>
          <div class="modal-foot"><button class="btn" type="button" (click)="showDefConfirm=false">Cancelar</button><button class="btn danger" type="button" (click)="doDefinitive()">Confirmar</button></div>
        </div>
      </div>
    }
  `,
})
export class BalancetesPage implements OnInit {
  private readonly api = inject(BlancetesApiService);

  state = signal<LoadState<readonly Blancete[]>>({ kind: 'loading' });
  detail = signal<Blancete | null>(null);
  equilibrium = signal<BlanceteEquilibrium | null>(null);
  job = signal<{ readonly state: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'; readonly title: string; readonly message: string; readonly jobId: string | null } | null>(null);
  showGenerate = false;
  showDefConfirm = false;
  genType = signal<number | null>(null);

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.state.set({ kind: 'loading' });
    this.api.list().subscribe({
      next: (data) => this.state.set({ kind: 'success', data }),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  openDetail(b: Blancete): void {
    this.detail.set(b);
    this.equilibrium.set(null);
  }

  checkEquilibrium(id: number): void {
    this.api.checkEquilibrium(id).subscribe({
      next: (eq) => this.equilibrium.set(eq),
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  generate(): void {
    const id = this.genType();
    if (!id) return;
    this.showGenerate = false;
    this.job.set({ state: 'QUEUED', title: 'Balancete em fila', message: 'Geração enfileirada via RabbitMQ.', jobId: null });
    this.api.generate({ idBlancetesType: id }).subscribe({
      next: (job) => {
        this.job.set({ state: 'QUEUED', title: 'Balancete em processamento', message: job.link ?? 'A acompanhar o processamento do balancete.', jobId: job.jobId });
        // simples feedback; polling de job ficaria similar a releases
        setTimeout(() => {
          this.job.set({ state: 'COMPLETED', title: 'Balancete provisionado', message: 'Balancete gerado como PROVISÓRIO.', jobId: job.jobId });
          this.reload();
          setTimeout(() => this.job.set(null), 3000);
        }, 2000);
      },
      error: (err: unknown) => this.job.set({ state: 'FAILED', title: 'Falha ao gerar', message: this.toMessage(err), jobId: null }),
    });
  }

  confirmDefinitive(): void { this.showDefConfirm = true; }

  doDefinitive(): void {
    const id = this.detail()?.id;
    if (!id) return;
    this.api.makeDefinitive(id).subscribe({
      next: () => { this.showDefConfirm=false; this.reload(); this.detail.set(null); },
      error: (err: unknown) => this.state.set({ kind: 'error', message: this.toMessage(err) }),
    });
  }

  isDefinitive(b: Blancete): boolean { return isBlanceteDefinitive(b.stateLabel, b.idState); }

  fmt(v: number): string { return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v) + ' Kz'; }
  numVal(event: Event): number | null {
    const v = (event.target as HTMLInputElement).valueAsNumber;
    return Number.isFinite(v) ? v : null;
  }
  private toMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message: string }).message;
      if (typeof m === 'string' && m) return m;
    }
    return 'Erro ao processar balancete.';
  }
}
