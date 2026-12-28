import { useEffect } from 'react';

const REVEAL_VARIANTS: Record<string, Keyframe> = {
  'up-10': { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
  'up-20': { opacity: 0, transform: 'translate3d(0, 20px, 0)' },
  'up-30': { opacity: 0, transform: 'translate3d(0, 30px, 0)' },
  'up-40': { opacity: 0, transform: 'translate3d(0, 40px, 0)' },
  'up-50': { opacity: 0, transform: 'translate3d(0, 50px, 0)' },
  'up-60': { opacity: 0, transform: 'translate3d(0, 60px, 0)' },
  'down-10': { opacity: 0, transform: 'translate3d(0, -10px, 0)' },
  'down-20': { opacity: 0, transform: 'translate3d(0, -20px, 0)' },
  'down-30': { opacity: 0, transform: 'translate3d(0, -30px, 0)' },
  'left-50': { opacity: 0, transform: 'translate3d(-50px, 0, 0)' },
  'right-50': { opacity: 0, transform: 'translate3d(50px, 0, 0)' },
  'fade': { opacity: 0 },
  'scale-90': { opacity: 0, transform: 'scale(0.9)' },
  'card': { opacity: 0, transform: 'translate3d(0, 60px, 0) scale(0.95)' },
  'blue-bg': { opacity: 0, transform: 'translate3d(-40px, 40px, 0)' },
};

const REVEAL_SELECTOR = '[data-reveal]';

export function useRevealOnScroll(): void {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    if (elements.length === 0) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const reveal = (element: HTMLElement): void => {
      const from = REVEAL_VARIANTS[element.dataset.reveal ?? ''] ?? { opacity: 0 };
      const duration = Number(element.dataset.revealDuration ?? '600') || 600;
      const delay = Number(element.dataset.revealDelay ?? '0') || 0;

      element.dataset.revealed = 'true';
      if (reduceMotion || typeof element.animate !== 'function') return;

      element.animate([from, { opacity: 1, transform: 'none' }], {
        duration,
        delay,
        easing: 'cubic-bezier(0, 0, 0.58, 1)',
        fill: 'backwards',
      });
    };

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      for (const element of elements) reveal(element);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          reveal(element);
          currentObserver.unobserve(element);
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' },
    );

    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, []);
}
