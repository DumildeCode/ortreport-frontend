import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { AccountingIaService } from '../../services/accounting-ia.service';
import type { AiClassifyError, AiClassifyRequest, AiClassifySuccess, AiLancamento } from '../../models/ia.model';

type AssistantState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'success'; readonly data: AiClassifySuccess }
  | { readonly kind: 'error'; readonly data: AiClassifyError };

@Component({
  selector: 'app-release-ai-assistant',
  standalone: true,
  template: `
    <div style="position:fixed; inset:0; z-index:900; display:flex; justify-content:flex-end; background:rgba(15,41,66,0.35); backdrop-filter:blur(4px)" (click)="closed.emit()">
      <div style="width:min(520px, 100%); background:var(--surface); height:100%; overflow-y:auto; padding:18px; border-left:1px solid var(--border); animation: slideRight 0.22s var(--ease)" (click)="$event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px">
          <h3 style="font-size:15px; font-weight:800; display:flex; gap:8px; align-items:center"><i class="fa-solid fa-wand-magic-sparkles" style="color:var(--violet)"></i> Assistente IA — Movimento</h3>
          <button class="modal-close" type="button" (click)="closed.emit()"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <p class="mini" style="margin-bottom:12px">Descreva a operação. A IA sugere contas PGC; o contabilista revê e aplica ao rascunho. <b>IA nunca confirma automaticamente.</b></p>

        <div class="form-group" style="margin-bottom:10px">
          <label>Descrição da operação <span class="req">*</span></label>
          <textarea rows="3" [value]="descricao()" (input)="onDescricao($event)" placeholder="Ex.: Aquisição de equipamento informático para uso interno."></textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Valor base (Kz)</label>
            <input type="number" [value]="valorBaseKz() ?? ''" (input)="onValorBase($event)" placeholder="1200000" />
          </div>
          <div class="form-group">
            <label>Taxa IVA (%)</label>
            <select [value]="ivaTaxa()" (change)="onIva($event)">
              <option [value]="0">0%</option>
              <option [value]="14">14%</option>
            </select>
          </div>
        </div>
        <div class="form-group" style="margin-bottom:12px">
          <label>Contexto adicional</label>
          <input type="text" [value]="contexto()" (input)="onContexto($event)" placeholder="Compra a crédito com IVA dedutível." />
        </div>

        <div style="display:flex; gap:8px; margin-bottom:14px">
          <button class="btn primary" type="button" (click)="classify()" [disabled]="state().kind==='loading' || !descricao().trim()">
            @if (state().kind === 'loading') { <i class="fa-solid fa-spinner fa-spin"></i> A classificar… } @else { <i class="fa-solid fa-wand-magic-sparkles"></i> Classificar }
          </button>
          <button class="btn" type="button" (click)="closed.emit()">Fechar</button>
        </div>

        @if (state(); as s) {
          @if (s.kind === 'error') {
            <div class="alert-item" style="border-color:var(--red); background:var(--red-soft)">
              <div class="ai-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
              <div>
                <h4>{{ s.data.erro }}</h4>
                <p>{{ s.data.mensagem }}</p>
                <div class="mini">Tempo: {{ s.data.responseTime }} · Query: {{ s.data.query }}</div>
              </div>
            </div>
            <p class="mini" style="margin-top:8px">Assistente indisponível — prossiga com movimento manual.</p>
          }
          @if (s.kind === 'success') {
            <div style="display:flex; gap:8px; align-items:center; margin-bottom:8px">
              <span class="badge violet">SUGESTÃO IA</span>
              @if (s.data.fromCache) { <span class="badge gray">cache</span> }
              <span class="mini">{{ s.data.responseTime }} · {{ s.data.query }}</span>
            </div>
            @for (l of s.data.lancamentos; track l.id) {
            <div class="card" style="padding:14px; margin-bottom:12px; border-color:var(--violet)">
              <div style="display:flex; justify-content:space-between; gap:8px; align-items:center; margin-bottom:8px">
                <h4 style="font-size:12.5px; font-weight:700">{{ l.tipo }}</h4>
                <span class="badge" [class]="l.validacao.equilibrado ? 'green' : 'red'">{{ l.validacao.equilibrado ? "EQUILIBRADO" : "NÃO EQUILIBRADO" }}</span>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px; margin-bottom:8px">
                <div>Débito: <b>{{ fmt(l.validacao.total_debito_kz) }}</b></div>
                <div>Crédito: <b>{{ fmt(l.validacao.total_credito_kz) }}</b></div>
                <div>IVA: {{ l.analise.iva_taxa }} ({{ fmt(l.analise.iva_valor_kz) }})</div>
                <div>Total: <b>{{ fmt(l.analise.total_fatura_kz) }}</b></div>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:8px">
                <div>
                  <div class="mini" style="font-weight:700">Débitos</div>
                  @for (d of l.debitos; track d.conta) {
                    <div style="font-size:12px; display:flex; justify-content:space-between"><span>{{ d.conta }} — {{ d.nome }}</span><b>{{ fmt(d.valor_kz) }}</b></div>
                  }
                </div>
                <div>
                  <div class="mini" style="font-weight:700">Créditos</div>
                  @for (c of l.creditos; track c.conta) {
                    <div style="font-size:12px; display:flex; justify-content:space-between"><span>{{ c.conta }} — {{ c.nome }}</span><b>{{ fmt(c.valor_kz) }}</b></div>
                  }
                </div>
              </div>
              @if (l.alertas.length) {
                <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px">
                  @for (a of l.alertas; track a.mensagem) {
                    <span class="badge" [class]="a.nivel==='erro' ? 'red' : a.nivel==='aviso' ? 'amber' : 'blue'">{{ a.nivel }}: {{ a.mensagem }}</span>
                  }
                </div>
              }
              <p class="mini" style="margin-bottom:10px; color:var(--muted)">{{ l.justificacao }}</p>
              <button class="btn primary sm" type="button" (click)="apply.emit(l)"><i class="fa-solid fa-plus"></i> Aplicar ao movimento</button>
            </div>
           }
          }
        }
       </div>
     </div>
  `,
})
export class ReleaseAiAssistantComponent {
  private readonly ia = inject(AccountingIaService);

  @Output() closed = new EventEmitter<void>();
  @Output() apply = new EventEmitter<AiLancamento>();

  descricao = signal<string>('');
  valorBaseKz = signal<number | null>(null);
  ivaTaxa = signal<number>(14);
  contexto = signal<string>('');
  state = signal<AssistantState>({ kind: 'idle' });

  onDescricao(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.descricao.set(target.value);
  }

  onValorBase(event: Event): void {
    const target = event.target as HTMLInputElement;
    const v = target.valueAsNumber;
    this.valorBaseKz.set(Number.isFinite(v) ? v : null);
  }

  onIva(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.ivaTaxa.set(Number(target.value));
  }

  onContexto(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.contexto.set(target.value);
  }

  classify(): void {
    const descricao = this.descricao().trim();
    if (!descricao) return;
    this.state.set({ kind: 'loading' });
    const payload: AiClassifyRequest = {
      descricao,
      valor_base_kz: this.valorBaseKz() ?? undefined,
      iva_taxa: this.ivaTaxa(),
      contexto_adicional: this.contexto().trim() || undefined,
    };
    this.ia.classify(payload).subscribe({
      next: (res) => {
        const maybeSuccess = res as AiClassifySuccess;
        if (maybeSuccess.lancamentos && Array.isArray(maybeSuccess.lancamentos)) {
          this.state.set({ kind: 'success', data: maybeSuccess });
        } else {
          this.state.set({ kind: 'error', data: res as AiClassifyError });
        }
      },
      error: () => {
        this.state.set({
          kind: 'error',
          data: { query: descricao, erro: 'modelo_indisponivel', mensagem: 'Assistente IA indisponível.', responseTime: '0.00s' },
        });
      },
    });
  }

  fmt(value: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' Kz';
  }
}
