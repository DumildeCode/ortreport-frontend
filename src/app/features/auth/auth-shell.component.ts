import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { trigger, transition, style, animate, query, group } from '@angular/animations';
import { AuthTestimonialCarouselComponent } from '../../layout/auth-layout/auth-testimonial-carousel.component';
import { Testimonial } from '../../shared/models/testimonial.model';

const authTransition = trigger('authTransition', [
  transition('* <=> *', [
    query(':enter, :leave', [style({ position: 'absolute', width: '100%' })], { optional: true }),
    group([
      query(
        ':leave',
        [animate('180ms cubic-bezier(0.16,1,0.3,1)', style({ opacity: 0, transform: 'translateY(6px)' }))],
        { optional: true },
      ),
      query(
        ':enter',
        [
          style({ opacity: 0, transform: 'translateY(6px)' }),
          animate('220ms cubic-bezier(0.16,1,0.3,1)', style({ opacity: 1, transform: 'translateY(0)' })),
        ],
        { optional: true },
      ),
    ]),
  ]),
]);

const imageTransition = trigger('imageTransition', [
  transition(':enter', [style({ opacity: 0 }), animate('280ms cubic-bezier(0.16,1,0.3,1)', style({ opacity: 1 }))]),
  transition(':leave', [animate('280ms cubic-bezier(0.16,1,0.3,1)', style({ opacity: 0 }))]),
]);

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [RouterOutlet, AuthTestimonialCarouselComponent],
  animations: [authTransition, imageTransition],
  template: `
    <div class="auth-viewport">
      <div class="auth-frame">
        <div class="auth-form-panel">
          <div class="auth-form-inner">
            <div class="auth-content-wrapper" [@authTransition]="prepareRoute(outlet)">
              <router-outlet #outlet="outlet" (activate)="onActivate()" />
            </div>
            <footer class="auth-footer">
              <span>© ORTReport</span>
            </footer>
          </div>
        </div>

        <div class="auth-image-panel" aria-hidden="true">
          <div class="auth-image-frame">
            @for (img of [currentImage()]; track img) {
              <img [@imageTransition] [src]="img" alt="" class="auth-image" />
            }
            <div class="auth-image-gradient" aria-hidden="true"></div>
            @if (testimonials.length > 0) {
              <div class="auth-testimonial-wrap">
                <app-auth-testimonial-carousel
                  [testimonials]="testimonials"
                  [autoplay]="!reducedMotion"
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
        min-height: 0;
      }
      .auth-content-wrapper {
        position: relative;
        min-height: 320px;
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
        padding: 16px;
        overflow: hidden;
        background: var(--surface);
        display: flex;
      }
      .auth-image-frame {
        position: relative;
        flex: 1;
        width: 100%;
        height: 100%;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid var(--border);
        background: var(--surface-3);
      }
      .auth-image {
        position: absolute;
        inset: 0;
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
        left: 20px;
        right: 20px;
        bottom: 32px;
        z-index: 1;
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
          height: 280px;
          min-height: 280px;
          padding: 0 16px 16px;
        }
        .auth-image-frame {
          height: 100%;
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
          height: 220px;
          min-height: 220px;
          padding: 0 12px 12px;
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
        .auth-content-wrapper {
          animation: none !important;
        }
      }
    `,
  ],
})
export class AuthShellComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);

  currentImage = signal<string>('login.png');
  reducedMotion = false;

  readonly testimonials: readonly Testimonial[] = [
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

  ngOnInit(): void {
    this.reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.updateImage(this.router.url);
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      const nav = e as NavigationEnd;
      this.updateImage(nav.urlAfterRedirects);
    });
  }

  ngOnDestroy(): void {
    // cleanup handled by carousel internally
  }

  prepareRoute(outlet: RouterOutlet): string {
    return outlet?.activatedRouteData?.['animation'] ?? outlet?.activatedRoute?.snapshot?.data?.['animation'] ?? outlet?.activatedRoute?.routeConfig?.path ?? 'unknown';
  }

  onActivate(): void {
    // Focus first input for a11y after transition
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>('.auth-form-panel input, .auth-form-panel button');
      if (el) el.focus();
    }, 220);
  }

  private updateImage(url: string): void {
    if (url.includes('/register')) {
      this.currentImage.set('register.png');
    } else {
      this.currentImage.set('login.png');
    }
  }
}
