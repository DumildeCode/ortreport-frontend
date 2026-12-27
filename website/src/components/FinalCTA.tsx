import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import dashboardPreview from '../assets/images/dashboard-preview.png';
import { APP_LOGIN_URL } from '../config/site';

export default function FinalCTA() {
  const [squares, setSquares] = useState(
    Array.from({ length: 36 }, (_, i) => i)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setSquares(prev => {
        const newArr = [...prev];
        const a = Math.floor(Math.random() * 36);
        let b = Math.floor(Math.random() * 36);
        while (b === a) b = Math.floor(Math.random() * 36);
        [newArr[a], newArr[b]] = [newArr[b], newArr[a]];
        return newArr;
      });
    }, 500); 
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 transition-colors">

      <style>
        {`
          @keyframes ticTac {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
          .tic-tac {
            animation: ticTac 2s infinite ease-in-out;
          }
        `}
      </style>

      {/* XADREZ ESQUERDA */}
      <div className="absolute top-0 left-0 h-[500px] w-1/3 pointer-events-none">
        <div className="grid grid-cols-6 grid-rows-6 w-full h-[800px] opacity-70 gap-0">
          {squares.map((i, index) => {
            const row = Math.floor(index / 6);
            const col = index % 6;
            const isEven = (row + col) % 2 === 0;

            return (
              <motion.div
                key={i}
                layout
                className={`w-full h-full ${isEven ? 'bg-blue-500 dark:bg-blue-800' : 'bg-blue-400 dark:bg-blue-700'}`}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              />
            );
          })}
        </div>
      </div>

      {/* XADREZ DIREITA */}
      <div className="absolute top-0 right-0 h-[500px] w-1/3 pointer-events-none">
        <div className="grid grid-cols-6 grid-rows-6 w-full h-[800px] opacity-70 gap-0">
          {squares.map((i, index) => {
            const row = Math.floor(index / 6);
            const col = index % 6;
            const isEven = (row + col) % 2 === 0;

            return (
              <motion.div
                key={i + 100}
                layout
                className={`w-full h-full ${isEven ? 'bg-blue-500 dark:bg-blue-800' : 'bg-blue-400 dark:bg-blue-700'}`}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              />
            );
          })}
        </div>
      </div>

      {/* GRADIENTE SUAVE SOBRE O XADREZ */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-700/80 via-blue-700/40 to-blue-700/10 dark:from-gray-800/80 dark:via-gray-800/40 dark:to-gray-700/20 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 text-center">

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
          className="text-blue-100 dark:text-gray-300 max-w-2xl mx-auto mb-12 text-base leading-relaxed"
          style={{ fontSize: '10px' }}
        >
          Teste gratuitamente e descubra como a automação pode<br />
          transformar a gestão da sua empresa.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mb-20"
        >
          <a
            href={APP_LOGIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="
              inline-block
              bg-blue-500
              dark:bg-blue-600
              text-black
              dark:text-white
              px-10 
              py-4 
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
