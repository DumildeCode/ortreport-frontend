// src/components/Hero.tsx
import { motion } from 'framer-motion'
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
  const particles = [...Array(25)]

  return (
    <section className="relative pt-40 pb-16 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 dark:from-gray-800 dark:via-gray-900 dark:to-gray-950">
      {/* Partículas animadas */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {particles.map((_, i) => {
          const size = 3 + Math.random() * 4
          const leftStart = Math.random() * 100
          const duration = 5 + Math.random() * 5
          const delay = Math.random() * 3
          const yOffset = 50 + Math.random() * 60
          const xOffset = Math.random() * 40 - 20

          return (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white/70 dark:bg-white/30"
              style={{ width: size, height: size, left: `${leftStart}%`, top: `${Math.random() * 100}%` }}
              animate={{ y: [0, -yOffset, 0], x: [0, xOffset, 0], opacity: [0.3, 0.8, 0.3], scale: [0.8, 1.2, 0.8] }}
              transition={{ repeat: Infinity, duration, delay, ease: 'easeInOut' }}
            />
          )
        })}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 0.8, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-blue-100 dark:text-gray-300 font-medium mb-4"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '14px' }}
        >
          Transforme a Gestão Contábil da Sua Empresa com Simplicidade e Segurança
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-white dark:text-gray-100 leading-tight max-w-5xl mx-auto"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '25px', lineHeight: '1.3' }}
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
          className="inline-block mt-8 bg-white dark:bg-gray-800 text-black dark:text-white font-bold text-lg px-10 py-4 rounded-lg shadow-xl hover:shadow-blue-500/50 hover:scale-105 transition-all"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '10px' }}
        >
          Experimente gratuitamente
        </motion.a>

        <div className="relative mt-16">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="flex justify-center"
          >
            <img src={dashboard} alt="Dashboard ContaFácil" className="rounded-3xl max-w-full h-full lg:max-w-4xl z-10 relative" />
          </motion.div>

          <img src={circle1} alt="" className="hidden md:block absolute right-0 top-16 w-[85px] h-[85px] -translate-x-8 md:-translate-x-20 z-20 pointer-events-none" />
          <img src={circle2} alt="" className="hidden md:block absolute left-40 bottom-40 w-[115px] h-[115px] -translate-x-20 md:-translate-x-20 -translate-y-2 z-20 pointer-events-none" />
          <img src={circle4} alt="" className="hidden md:block absolute right-0 top-1/2 w-[200px] h-[200px] -translate-x-20 md:-translate-x-20 translate-y-20 z-20 pointer-events-none" />
        </div>
      </div>
    </section>
  )
}
