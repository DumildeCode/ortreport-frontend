// src/components/Hero.tsx
import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { APP_LOGIN_URL } from '../config/site'
// @ts-ignore
import dashboard from '../assets/images/dashboard.png'
// @ts-ignore
import circle1 from '../assets/images/circle1.png'
// @ts-ignore
import circle2 from '../assets/images/circle2.png'
// @ts-ignore
import circle4 from '../assets/images/circle4.png'

export default function Hero() {
  const particles = useMemo(
    () =>
      [...Array(25)].map(() => ({
        size: 3 + Math.random() * 4,
        leftStart: Math.random() * 100,
        top: Math.random() * 100,
        duration: 5 + Math.random() * 5,
        delay: Math.random() * 3,
        yOffset: 50 + Math.random() * 60,
        xOffset: Math.random() * 40 - 20,
      })),
    [],
  )

  return (
    <section className="relative pt-32 sm:pt-36 md:pt-40 pb-12 sm:pb-16 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 dark:from-gray-800 dark:via-gray-900 dark:to-gray-950">
      {/* Partículas animadas */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white/70 dark:bg-white/30"
            style={{ width: particle.size, height: particle.size, left: `${particle.leftStart}%`, top: `${particle.top}%` }}
            animate={{
              y: [0, -particle.yOffset, 0],
              x: [0, particle.xOffset, 0],
              opacity: [0.3, 0.8, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{ repeat: Infinity, duration: particle.duration, delay: particle.delay, ease: 'easeInOut' }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 0.8, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-blue-100 dark:text-gray-300 font-medium mb-4 text-xs sm:text-sm"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
        >
          Transforme a Gestão Contábil da Sua Empresa com Simplicidade e Segurança
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-white dark:text-gray-100 leading-snug sm:leading-tight max-w-5xl mx-auto text-xl sm:text-2xl md:text-[25px]"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
        >
          Nosso sistema contabilístico ajuda empresas de todos os tamanhos a organizar finanças, emitir relatórios e tomar decisões estratégicas com confiança.
        </motion.h1>

        <motion.a
          href={APP_LOGIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="inline-flex items-center gap-2 mt-6 sm:mt-8 bg-white dark:bg-gray-800 text-black dark:text-white font-bold px-7 sm:px-10 py-3.5 sm:py-4 rounded-lg shadow-xl hover:shadow-blue-500/50 hover:scale-105 transition-all text-xs sm:text-sm"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
        >
          Experimente gratuitamente
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </motion.a>

        <div className="relative mt-10 sm:mt-16">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="flex justify-center"
          >
            <img src={dashboard} alt="Dashboard ContaFácil" className="rounded-2xl sm:rounded-3xl w-full max-w-full h-auto lg:max-w-4xl z-10 relative" />
          </motion.div>

          <img src={circle1} alt="" className="hidden md:block absolute right-0 top-16 w-[85px] h-[85px] -translate-x-8 md:-translate-x-20 z-20 pointer-events-none" />
          <img src={circle2} alt="" className="hidden md:block absolute left-40 bottom-40 w-[115px] h-[115px] -translate-x-20 md:-translate-x-20 -translate-y-2 z-20 pointer-events-none" />
          <img src={circle4} alt="" className="hidden md:block absolute right-0 top-1/2 w-[200px] h-[200px] -translate-x-20 md:-translate-x-20 translate-y-20 z-20 pointer-events-none" />
        </div>
      </div>
    </section>
  )
}
