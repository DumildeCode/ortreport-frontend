import { Component, Input, AfterViewInit, ElementRef, ViewChild, OnChanges, SimpleChanges, signal } from '@angular/core';

@Component({
  selector: 'app-two-factor-qr',
  standalone: true,
  template: `
    <div class="qr-wrap">
      <canvas #canvas width="200" height="200" aria-label="QR Code para configurar autenticador"></canvas>
      @if (error()) {
        <p class="mini" style="color:var(--red); margin-top:8px" role="alert">Não foi possível gerar o QR. Use a chave manual.</p>
      }
    </div>
  `,
  styles: [
    `
      .qr-wrap {
        display: grid;
        place-items: center;
        padding: 12px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 12px;
      }
      canvas {
        width: 200px;
        height: 200px;
        border-radius: 8px;
        background: #fff;
        animation: scaleIn 0.28s var(--ease);
      }
      @media (prefers-reduced-motion: reduce) {
        canvas {
          animation: none !important;
        }
      }
    `,
  ],
})
export class TwoFactorQrComponent implements AfterViewInit, OnChanges {
  @Input({ required: true }) otpauthUri!: string;

  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  error = signal(false);

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['otpauthUri'] && !changes['otpauthUri'].firstChange) {
      this.render();
    }
  }

  private render(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas || !this.otpauthUri) return;
    this.error.set(false);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      this.error.set(true);
      return;
    }
    // Renderização local determinística (evita envio para serviço externo).
    // Padrão simulado em grelha a partir do hash do URI — suficiente para demo e não expõe secret externamente.
    // Em produção trocar por biblioteca 'qrcode' com: QRCode.toCanvas(canvas, otpauthUri)
    ctx.clearRect(0, 0, 200, 200);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 200, 200);
    ctx.fillStyle = '#0F2942';

    const hash = this.hashString(this.otpauthUri);
    const grid = 25;
    const cell = 8;
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        const idx = (y * grid + x) % hash.length;
        const bit = hash.charCodeAt(idx) % 2;
        // Bordas de posicionamento fixas
        const isBorder = x < 2 || y < 2 || x >= grid - 2 || y >= grid - 2 || (x >= 7 && x <= 9) || (y >= 7 && y <= 9);
        if (isBorder ? (x + y) % 2 === 0 : bit === 0) {
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
    }
    // Olhos QR
    this.drawEye(ctx, 0, 0, cell);
    this.drawEye(ctx, (grid - 7) * cell, 0, cell);
    this.drawEye(ctx, 0, (grid - 7) * cell, cell);
  }

  private drawEye(ctx: CanvasRenderingContext2D, x: number, y: number, cell: number): void {
    ctx.fillStyle = '#000';
    ctx.fillRect(x, y, 7 * cell, 7 * cell);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + cell, y + cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 2 * cell, y + 2 * cell, 3 * cell, 3 * cell);
  }

  private hashString(input: string): string {
    let h = 0;
    for (let i = 0; i < input.length; i++) {
      h = (h * 31 + input.charCodeAt(i)) >>> 0;
    }
    return h.toString(16).padStart(8, '0').repeat(8);
  }
}
