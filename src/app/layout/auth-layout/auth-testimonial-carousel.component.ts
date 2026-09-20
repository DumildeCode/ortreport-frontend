import { Component, Input, OnInit, OnDestroy, signal, inject, HostListener } from '@angular/core';
import { Testimonial } from '../../shared/models/testimonial.model';
import { AuthTestimonialSlideComponent } from './auth-testimonial-slide.component';

@Component({
  selector: 'app-auth-testimonial-carousel',
  standalone: true,
  imports: [AuthTestimonialSlideComponent],
  template: `
    <div
      class="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Testemunhos"
      (mouseenter)="pause()"
      (mouseleave)="resume()"
      (focusin)="pause()"
      (focusout)="resume()"
      (touchstart)="onTouchStart($event)"
      (touchend)="onTouchEnd($event)"
      tabindex="0"
      (keydown)="onKeyDown($event)"
    >
      <div class="viewport" aria-live="polite" aria-atomic="true">
        <app-auth-testimonial-slide [testimonial]="current()" />
      </div>

      @if (showIndicators && testimonials.length > 1) {
        <div class="indicators" role="tablist" aria-label="Indicadores de testemunhos">
          @for (t of testimonials; track t.id; let i = $index) {
            <button
              role="tab"
              type="button"
              [attr.aria-selected]="i === currentIndex()"
              [attr.aria-label]="'Testemunho ' + (i + 1) + ' de ' + testimonials.length"
              [class.active]="i === currentIndex()"
              (click)="goTo(i)"
            ></button>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .carousel {
        width: 100%;
        max-width: 420px;
        outline: none;
      }
      .carousel:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.85);
        outline-offset: 4px;
        border-radius: 8px;
      }
      .viewport {
        min-height: 110px;
      }
      .indicators {
        display: flex;
        gap: 6px;
        margin-top: 14px;
      }
      .indicators button {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        border: none;
        background: rgba(255, 255, 255, 0.45);
        cursor: pointer;
        transition:
          width 0.3s var(--ease),
          background 0.3s var(--ease),
          transform 0.3s var(--ease);
        padding: 0;
      }
      .indicators button.active {
        width: 18px;
        background: #fff;
      }
      .indicators button:focus-visible {
        outline: 2px solid #fff;
        outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .indicators button {
          transition: none !important;
        }
      }
    `,
  ],
})
export class AuthTestimonialCarouselComponent implements OnInit, OnDestroy {
  @Input({ required: true }) testimonials: readonly Testimonial[] = [];
  @Input() autoplay = true;
  @Input() interval = 6000;
  @Input() showIndicators = true;
  @Input() pauseOnHover = true;

  currentIndex = signal(0);

  current(): Testimonial {
    return this.testimonials[this.currentIndex()] ?? this.testimonials[0];
  }

  private timer: ReturnType<typeof setInterval> | null = null;
  private touchStartX = 0;
  private isPausedByUser = false;

  ngOnInit(): void {
    if (this.shouldAutoplay()) this.start();
  }

  ngOnDestroy(): void {
    this.clear();
  }

  goTo(index: number): void {
    if (index < 0 || index >= this.testimonials.length) return;
    this.currentIndex.set(index);
  }

  next(): void {
    this.currentIndex.update((i) => (i + 1) % this.testimonials.length);
  }

  prev(): void {
    this.currentIndex.update((i) => (i - 1 + this.testimonials.length) % this.testimonials.length);
  }

  pause(): void {
    if (!this.pauseOnHover) return;
    this.isPausedByUser = true;
    this.clear();
  }

  resume(): void {
    if (!this.pauseOnHover) return;
    this.isPausedByUser = false;
    if (this.shouldAutoplay()) this.start();
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0]?.clientX ?? 0;
    this.pause();
  }

  onTouchEnd(event: TouchEvent): void {
    const endX = event.changedTouches[0]?.clientX ?? 0;
    const diff = endX - this.touchStartX;
    if (Math.abs(diff) > 40) {
      if (diff < 0) this.next();
      else this.prev();
    }
    this.resume();
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === ' ') {
      event.preventDefault();
      if (this.timer) this.pause();
      else this.resume();
    }
  }

  private shouldAutoplay(): boolean {
    if (!this.autoplay) return false;
    if (this.testimonials.length <= 1) return false;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !this.isPausedByUser;
  }

  private start(): void {
    this.clear();
    this.timer = setInterval(() => this.next(), this.interval);
  }

  private clear(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
