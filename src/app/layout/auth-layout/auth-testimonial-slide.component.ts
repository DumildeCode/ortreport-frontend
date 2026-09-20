import { Component, Input } from '@angular/core';
import { Testimonial } from '../../shared/models/testimonial.model';

@Component({
  selector: 'app-auth-testimonial-slide',
  standalone: true,
  template: `
    <div class="slide" role="group" aria-roledescription="slide">
      <div class="quote-icon" aria-hidden="true"><i class="fa-solid fa-quote-left"></i></div>
      <p class="quote">“{{ testimonial.quote }}”</p>
      <div class="meta">
        @if (testimonial.authorPhotoUrl) {
          <img [src]="testimonial.authorPhotoUrl" [alt]="displayName" class="avatar" />
        }
        <div>
          <p class="author">{{ displayName }}</p>
          @if (testimonial.role || testimonial.company) {
            <p class="role">
              {{ testimonial.role ?? '' }}{{ testimonial.role && testimonial.company ? ' · ' : '' }}{{ testimonial.company ?? '' }}
            </p>
          }
          @if (testimonial.rating) {
            <div class="rating" aria-label="Avaliação {{ testimonial.rating }} de 5">
              @for (s of stars; track $index) {
                <i class="fa-solid fa-star" [class.filled]="$index < testimonial.rating"></i>
              }
            </div>
          }
        </div>
        <span class="demo-badge">DEMO</span>
      </div>
    </div>
  `,
  styles: [
    `
      .slide {
        max-width: 380px;
        color: #fff;
        text-shadow: 0 1px 8px rgba(0, 0, 0, 0.35);
        animation: testimonialIn 0.5s var(--ease);
      }
      .quote-icon {
        font-size: 14px;
        opacity: 0.9;
        margin-bottom: 10px;
      }
      .quote {
        font-size: 14px;
        line-height: 1.6;
        font-weight: 500;
        letter-spacing: -0.1px;
      }
      .meta {
        margin-top: 12px;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.4);
      }
      .author {
        font-size: 12.5px;
        font-weight: 700;
      }
      .role {
        font-size: 11.5px;
        opacity: 0.85;
      }
      .rating {
        display: flex;
        gap: 2px;
        margin-top: 4px;
        font-size: 10px;
      }
      .rating i {
        color: rgba(255, 255, 255, 0.4);
      }
      .rating i.filled {
        color: #f59e0b;
      }
      .demo-badge {
        font-size: 9px;
        letter-spacing: 0.6px;
        padding: 2px 6px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.18);
        border: 1px solid rgba(255, 255, 255, 0.28);
        margin-left: auto;
      }
      @keyframes testimonialIn {
        from {
          opacity: 0;
          transform: translateY(6px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .slide {
          animation: none !important;
        }
      }
    `,
  ],
})
export class AuthTestimonialSlideComponent {
  @Input({ required: true }) testimonial!: Testimonial;

  get displayName(): string {
    return this.testimonial.authorName ?? this.testimonial.author ?? '';
  }

  get stars(): readonly number[] {
    return [0, 1, 2, 3, 4];
  }
}
