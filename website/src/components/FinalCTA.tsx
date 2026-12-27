import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import dashboardPreview from '../assets/images/dashboard-preview.png';
import { APP_LOGIN_URL } from '../config/site';

const CHECKER_COLUMNS = 6;
const CHECKER_CELLS = 36;

function buildCheckerCells(): boolean[] {
  return Array.from({ length: CHECKER_CELLS }, (_, i) => {
    const row = Math.floor(i / CHECKER_COLUMNS);
    const col = i % CHECKER_COLUMNS;
    return (row + col) % 2 === 0;
  });
}

export default function FinalCTA() {
  const [cells, setCells] = useState<boolean[]>(buildCheckerCells);

  useEffect(() => {
    const interval = setInterval(() => {
      setCells(prev => {
        const next = [...prev];
        const a = Math.floor(Math.random() * CHECKER_CELLS);
        let b = Math.floor(Math.random() * CHECKER_CELLS);
        while (b === a) b = Math.floor(Math.random() * CHECKER_CELLS);
        [next[a], next[b]] = [next[b], next[a]];
        return next;
      });
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className="relative py-14 sm:py-20 overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 transition-colors"
      style={{ overflowAnchor: 'none' }}
    >

      {/* XADREZ ESQUERDA */}
      <div className="absolute top-0 left-0 h-[500px] w-1/3 pointer-events-none" aria-hidden="true">
        <div className="grid grid-cols-6 grid-rows-6 w-full h-[800px] opacity-70 gap-0">
          {cells.map((isEven, index) => (
            <div
              key={index}
              className={`w-full h-full transition-colors duration-500 ${isEven ? 'bg-blue-500 dark:bg-blue-800' : 'bg-blue-400 dark:bg-blue-700'}`}
            />
          ))}
        </div>
      </div>

      {/* XADREZ DIREITA */}
      <div className="absolute top-0 right-0 h-[500px] w-1/3 pointer-events-none" aria-hidden="true">
        <div className="grid grid-cols-6 grid-rows-6 w-full h-[800px] opacity-70 gap-0">
          {cells.map((isEven, index) => (
            <div
              key={index + 100}
              className={`w-full h-full transition-colors duration-500 ${isEven ? 'bg-blue-500 dark:bg-blue-800' : 'bg-blue-400 dark:bg-blue-700'}`}
            />
          ))}
        </div>
      </div>

      {/* GRADIENTE SUAVE SOBRE O XADREZ */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-700/80 via-blue-700/40 to-blue-700/10 dark:from-gray-800/80 dark:via-gray-800/40 dark:to-gray-700/20 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-white dark:text-gray-100 font-medium mb-2"
          style={{ fontSize: '20px' }}
        >
          Pronto para simplificar sua contabilidade?
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-blue-100 dark:text-gray-300 max-w-2xl mx-auto mb-8 sm:mb-12 text-base leading-relaxed"
          style={{ fontSize: '10px' }}
        >
          Teste gratuitamente e descubra como a automação pode<br className="hidden sm:block" />
          transformar a gestão da sua empresa.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mb-12 sm:mb-20"
        >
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.6 }}
          className="relative z-10 max-w-5xl mx-auto"
        >
          <img
            src={dashboardPreview}
            alt="Dashboard do sistema"
            className="w-full object-contain drop-shadow-2xl"
          />
        </motion.div>

      </div>
    </section>
  );
}
