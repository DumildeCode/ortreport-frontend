import { Component, Input } from '@angular/core';
import { Testimonial } from '../../shared/models/testimonial.model';

@Component({
  selector: 'app-auth-testimonial-slide',
  standalone: true,
  template: `
    <div class="slide" role="group" aria-roledescription="slide">
      <div class="quote-icon" aria-hidden="true"><i class="fa-solid fa-quote-left"></i></div>
      <p class="quote">“{{ testimonial.quote }}”</p>
      <p class="author">{{ testimonial.author }}</p>
      @if (testimonial.role || testimonial.company) {
        <p class="role">
          {{ testimonial.role ?? '' }}{{ testimonial.role && testimonial.company ? ' · ' : '' }}{{ testimonial.company ?? '' }}
          <span class="demo-badge">DEMO</span>
        </p>
      } @else {
        <p class="role"><span class="demo-badge">DEMO</span></p>
      }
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
      .author {
        margin-top: 12px;
        font-size: 12.5px;
        font-weight: 700;
      }
      .role {
        margin-top: 2px;
        font-size: 11.5px;
        opacity: 0.85;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .demo-badge {
        font-size: 9px;
        letter-spacing: 0.6px;
        padding: 2px 6px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.18);
        border: 1px solid rgba(255, 255, 255, 0.28);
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
}
