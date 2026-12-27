import { useEffect, type RefObject } from 'react';

interface CheckerboardAnimationOptions {
  containerRef: RefObject<HTMLElement | null>;
  gridRefs: readonly RefObject<HTMLDivElement | null>[];
  cellCount: number;
  activeClasses: readonly string[];
  inactiveClasses: readonly string[];
}

function applyCellState(
  element: HTMLElement,
  active: boolean,
  activeClasses: readonly string[],
  inactiveClasses: readonly string[],
): void {
  element.dataset.checkerActive = active ? 'true' : 'false';
  for (const className of activeClasses) {
    element.classList.toggle(className, active);
  }
  for (const className of inactiveClasses) {
    element.classList.toggle(className, !active);
  }
}

export function useCheckerboardAnimation({
  containerRef,
  gridRefs,
  cellCount,
  activeClasses,
  inactiveClasses,
}: CheckerboardAnimationOptions): void {
  useEffect(() => {
    const container = containerRef.current;
    const grids = gridRefs
      .map((ref) => ref.current)
      .filter((grid): grid is HTMLDivElement => grid !== null);

    if (!container || grids.length === 0 || cellCount < 2) return;

    let timer = 0;
    let isVisible = false;

    const swapCells = () => {
      const firstIndex = Math.floor(Math.random() * cellCount);
      let secondIndex = Math.floor(Math.random() * cellCount);
      while (secondIndex === firstIndex) {
        secondIndex = Math.floor(Math.random() * cellCount);
      }

      for (const grid of grids) {
        const first = grid.children.item(firstIndex);
        const second = grid.children.item(secondIndex);
        if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) continue;

        const firstActive = first.dataset.checkerActive === 'true';
        const secondActive = second.dataset.checkerActive === 'true';
        applyCellState(first, secondActive, activeClasses, inactiveClasses);
        applyCellState(second, firstActive, activeClasses, inactiveClasses);
      }
    };

    const syncTimer = () => {
      const shouldRun = isVisible && !document.hidden;
      if (shouldRun && timer === 0) {
        timer = window.setInterval(swapCells, 500);
      } else if (!shouldRun && timer !== 0) {
        window.clearInterval(timer);
        timer = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        syncTimer();
      },
      { threshold: 0 },
    );
    observer.observe(container);
    document.addEventListener('visibilitychange', syncTimer);
    syncTimer();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncTimer);
      if (timer !== 0) {
        window.clearInterval(timer);
      }
    };
  }, [activeClasses, cellCount, containerRef, gridRefs, inactiveClasses]);
}
