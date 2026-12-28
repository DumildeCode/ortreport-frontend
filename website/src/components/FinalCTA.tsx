import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import dashboardPreview from '../assets/images/dashboard-preview.webp';
import dashboardPreview640 from '../assets/images/dashboard-preview-640.webp';
import dashboardPreview960 from '../assets/images/dashboard-preview-960.webp';
import { APP_LOGIN_URL } from '../config/site';
import { useCheckerboardAnimation } from '../hooks/useCheckerboardAnimation';
import { revealAttrs } from '../utils/reveal';

const CHECKER_COLUMNS = 6;
const CHECKER_CELL_COUNT = 36;
const CHECKER_ACTIVE_CLASSES = ['bg-blue-500', 'dark:bg-blue-800'] as const;
const CHECKER_INACTIVE_CLASSES = ['bg-blue-400', 'dark:bg-blue-700'] as const;

function buildCheckerCells(): boolean[] {
  return Array.from({ length: CHECKER_CELL_COUNT }, (_, i) => {
    const row = Math.floor(i / CHECKER_COLUMNS);
    const col = i % CHECKER_COLUMNS;
    return (row + col) % 2 === 0;
  });
}

const CHECKER_INITIAL_CELLS = buildCheckerCells();

export default function FinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftGridRef = useRef<HTMLDivElement>(null);
  const rightGridRef = useRef<HTMLDivElement>(null);

  useCheckerboardAnimation({
    containerRef: sectionRef,
    gridRefs: [leftGridRef, rightGridRef],
    cellCount: CHECKER_CELL_COUNT,
    activeClasses: CHECKER_ACTIVE_CLASSES,
    inactiveClasses: CHECKER_INACTIVE_CLASSES,
  });

  return (
    <section
      ref={sectionRef}
      className="relative py-14 sm:py-20 overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 transition-colors"
      style={{ overflowAnchor: 'none' }}
    >

      {/* XADREZ ESQUERDA */}
      <div className="absolute top-0 left-0 h-[500px] w-1/3 pointer-events-none" aria-hidden="true">
        <div ref={leftGridRef} className="grid grid-cols-6 grid-rows-6 w-full h-[800px] opacity-70 gap-0">
          {CHECKER_INITIAL_CELLS.map((isEven, index) => (
            <div
              key={index}
              data-checker-active={isEven ? 'true' : 'false'}
              className={`w-full h-full transition-colors duration-500 ${isEven ? 'bg-blue-500 dark:bg-blue-800' : 'bg-blue-400 dark:bg-blue-700'}`}
            />
          ))}
        </div>
      </div>

      {/* XADREZ DIREITA */}
      <div className="absolute top-0 right-0 h-[500px] w-1/3 pointer-events-none" aria-hidden="true">
        <div ref={rightGridRef} className="grid grid-cols-6 grid-rows-6 w-full h-[800px] opacity-70 gap-0">
          {CHECKER_INITIAL_CELLS.map((isEven, index) => (
            <div
              key={index + 100}
              data-checker-active={isEven ? 'true' : 'false'}
              className={`w-full h-full transition-colors duration-500 ${isEven ? 'bg-blue-500 dark:bg-blue-800' : 'bg-blue-400 dark:bg-blue-700'}`}
            />
          ))}
        </div>
      </div>

      {/* GRADIENTE SUAVE SOBRE O XADREZ */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-700/80 via-blue-700/40 to-blue-700/10 dark:from-gray-800/80 dark:via-gray-800/40 dark:to-gray-700/20 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">

        <h2
          className="text-white dark:text-gray-100 font-medium mb-2"
          style={{ fontSize: '20px' }}
          {...revealAttrs('up-30', 0, 800)}
        >
          Pronto para simplificar sua contabilidade?
        </h2>

        <p
          className="text-blue-100 dark:text-gray-300 max-w-2xl mx-auto mb-8 sm:mb-12 text-base leading-relaxed"
          style={{ fontSize: '10px' }}
          {...revealAttrs('up-20', 200, 800)}
        >
          Teste gratuitamente e descubra como a automação pode<br className="hidden sm:block" />
          transformar a gestão da sua empresa.
        </p>

        <div className="mb-12 sm:mb-20" {...revealAttrs('scale-90', 400, 800)}>
          <a
            href={APP_LOGIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="
              inline-flex
              items-center
              gap-2
              max-w-full
              bg-blue-500
              dark:bg-blue-600
              text-black
              dark:text-white
              px-8
              sm:px-10
              py-3.5
              sm:py-4
              rounded-xl
              font-bold
              text-lg
              border border-white-200 dark:border-gray-400
              shadow-[0_6px_20px_rgba(0,0,0,0.08)]
              hover:shadow-[0_8px_25px_rgba(0,0,0,0.12)]
              hover:border-gray-300
              hover:scale-105
              transition-all
            "
            style={{ fontSize: '12px' }}
          >
            Começar teste gratuito
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto" {...revealAttrs('up-60', 600, 1200)}>
          <img
            src={dashboardPreview}
            srcSet={`${dashboardPreview640} 640w, ${dashboardPreview960} 960w, ${dashboardPreview} 1382w`}
            sizes="(min-width: 1024px) 1024px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
            width={1382}
            height={1016}
            loading="lazy"
            decoding="async"
            alt="Dashboard do sistema"
            className="w-full object-contain drop-shadow-2xl"
          />
        </div>

      </div>
    </section>
  );
}
