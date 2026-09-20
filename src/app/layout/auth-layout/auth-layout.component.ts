import { Component, Input } from '@angular/core';
import { AuthTestimonialCarouselComponent } from './auth-testimonial-carousel.component';
import { Testimonial } from '../../shared/models/testimonial.model';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [AuthTestimonialCarouselComponent],
  template: `
    <div class="auth-viewport">
      <div class="auth-frame">
        <div class="auth-form-panel">
          <div class="auth-form-inner">
            <div class="auth-content">
              <ng-content />
            </div>
            <footer class="auth-footer">
              <span>© ORTReport</span>
            </footer>
          </div>
        </div>

        <div class="auth-image-panel" aria-hidden="true">
          <div class="auth-image-frame">
            <img [src]="image" alt="" class="auth-image" />
            <div class="auth-image-gradient" aria-hidden="true"></div>
            @if (showTestimonials && testimonials.length > 0) {
              <div class="auth-testimonial-wrap">
                <app-auth-testimonial-carousel
                  [testimonials]="testimonials"
                  [autoplay]="true"
                  [interval]="6000"
                  [showIndicators]="true"
                  [pauseOnHover]="true"
                />
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .auth-viewport {
        position: fixed;
        inset: 0;
        width: 100vw;
        width: 100dvw;
        height: 100vh;
        height: 100dvh;
        margin: 0;
        padding: 0;
        overflow: hidden;
        background: var(--surface);
      }
      .auth-frame {
        width: 100%;
        height: 100vh;
        height: 100dvh;
        margin: 0;
        padding: 0;
        max-width: none;
        max-height: none;
        display: grid;
        grid-template-columns: 48% 52%;
        border: 1px solid var(--border);
        border-radius: 0;
        overflow: hidden;
        background: var(--surface);
      }
      .auth-form-panel {
        width: 100%;
        height: 100vh;
        height: 100dvh;
        margin: 0;
        padding: 0;
        background: var(--surface);
        overflow-y: auto;
        overflow-x: hidden;
        display: flex;
        justify-content: center;
        scrollbar-width: thin;
      }
      .auth-form-panel::-webkit-scrollbar {
        width: 6px;
      }
      .auth-form-panel::-webkit-scrollbar-thumb {
        background: var(--border-strong);
        border-radius: 6px;
      }
      .auth-form-inner {
        width: 100%;
        max-width: 380px;
        padding: 36px 32px 24px;
        margin: auto 0;
        display: flex;
        flex-direction: column;
      }
      .auth-content {
        animation: fadeIn 0.32s var(--ease), pageIn 0.28s var(--ease);
      }
      .auth-footer {
        margin-top: 24px;
        text-align: center;
        font-size: 11px;
        color: var(--muted-2);
      }
      .auth-image-panel {
        width: 100%;
        height: 100vh;
        height: 100dvh;
        margin: 0;
        padding: 0;
        overflow: hidden;
        background: var(--surface);
        display: flex;
      }
      .auth-image-frame {
        position: relative;
        flex: 1;
        overflow: hidden;
        background: var(--surface-3);
        border-left: 1px solid var(--border);
      }
      .auth-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .auth-image-gradient {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 58%;
        background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.6) 100%);
        pointer-events: none;
      }
      .auth-testimonial-wrap {
        position: absolute;
        left: 24px;
        right: 24px;
        bottom: 32px;
        z-index: 1;
      }

      @media (max-width: 1100px) {
        .auth-frame {
          grid-template-columns: 46% 54%;
        }
      }
      @media (max-width: 900px) {
        .auth-viewport {
          position: relative;
          width: 100%;
          height: auto;
          min-height: 100vh;
          min-height: 100dvh;
          overflow: auto;
        }
        .auth-frame {
          grid-template-columns: 1fr;
          width: 100%;
          height: auto;
          min-height: 100vh;
          min-height: 100dvh;
          border: none;
          border-radius: 0;
        }
        .auth-form-panel {
          order: 1;
          width: 100%;
          height: auto;
          min-height: auto;
          overflow: visible;
        }
        .auth-image-panel {
          order: 2;
          width: 100%;
          height: 260px;
          min-height: 260px;
          border-left: none;
          border-top: 1px solid var(--border);
        }
        .auth-image-frame {
          height: 260px;
          min-height: 260px;
        }
        .auth-form-inner {
          margin: 0 auto;
          padding: 28px 24px 20px;
        }
      }
      @media (max-width: 600px) {
        .auth-viewport {
          width: 100%;
          max-width: 100vw;
          overflow-x: hidden;
        }
        .auth-frame {
          width: 100%;
          max-width: 100vw;
          overflow-x: hidden;
        }
        .auth-image-panel {
          height: 200px;
          min-height: 200px;
        }
        .auth-image-frame {
          height: 200px;
          min-height: 200px;
        }
        .auth-testimonial-wrap {
          left: 16px;
          right: 16px;
          bottom: 16px;
        }
        .auth-form-inner {
          max-width: 100%;
          padding: 24px 20px;
        }
        .auth-form-panel {
          width: 100%;
          max-width: 100vw;
          overflow-x: hidden;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .auth-content {
          animation: none !important;
        }
      }
    `,
  ],
})
export class AuthLayoutComponent {
  @Input() image = 'login.png';
  @Input() showTestimonials = true;
  @Input() testimonials: readonly Testimonial[] = [
    {
      id: '1',
      quote: 'Com o ORTReport conseguimos centralizar a nossa operação e acompanhar a informação financeira num único lugar.',
      rating: 5,
      authorName: 'Ana Silva',
      role: 'Directora Financeira',
      company: 'Kianda Trading',
    },
    {
      id: '2',
      quote: 'A facturação ficou mais rápida e segura. O controlo de documentos e SAF-T simplificou a nossa rotina.',
      rating: 5,
      authorName: 'Mário Kiala',
      role: 'Gestor Comercial',
      company: 'Luanda Distribuição',
    },
    {
      id: '3',
      quote: 'O dashboard dá-nos visão imediata do stock e tesouraria. Decisões mais rápidas todos os dias.',
      rating: 4,
      authorName: 'Rita Camões',
      role: 'Sócia-Gerente',
      company: 'Benguela Logística',
    },
    {
      id: '4',
      quote: 'Integração entre CRM, vendas e contabilidade sem fricção. Finalmente um ERP pensado para Angola.',
      rating: 5,
      authorName: 'Paulo Neto',
      role: 'Administrador',
      company: 'Huíla Serviços',
    },
    {
      id: '5',
      quote: 'O suporte e a segurança do ORTReport trouxeram confiança para toda a equipa administrativa.',
      rating: 5,
      authorName: 'Edivana Vunge',
      role: 'Responsável Administrativa',
      company: 'ORTReport Demo',
    },
  ];
}
