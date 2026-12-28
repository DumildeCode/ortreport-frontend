// src/components/Hero.tsx
import { useMemo, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { APP_LOGIN_URL } from '../config/site'
import dashboard from '../assets/images/dashboard.webp'
import dashboard640 from '../assets/images/dashboard-640.webp'
import dashboard960 from '../assets/images/dashboard-960.webp'
import circle1 from '../assets/images/circle1.webp'
import circle2 from '../assets/images/circle2.webp'
import circle4 from '../assets/images/circle4.webp'

interface ParticleStyle extends CSSProperties {
  '--particle-x': string
  '--particle-y': string
  '--particle-duration': string
  '--particle-delay': string
}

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
      {/* Partículas animadas (CSS compositor — sem animação JS contínua) */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {particles.map((particle, i) => (
          <div
            key={i}
            className="hero-particle absolute rounded-full bg-white/70 dark:bg-white/30"
            style={{
              width: particle.size,
              height: particle.size,
              left: `${particle.leftStart}%`,
              top: `${particle.top}%`,
              '--particle-x': `${particle.xOffset}px`,
              '--particle-y': `${particle.yOffset}px`,
              '--particle-duration': `${particle.duration}s`,
              '--particle-delay': `${particle.delay}s`,
            } as ParticleStyle}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <p
          className="hero-enter-p text-blue-100 dark:text-gray-300 font-medium mb-4 text-xs sm:text-sm opacity-80"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
        >
          Transforme a Gestão Contábil da Sua Empresa com Simplicidade e Segurança
        </p>

        <h1
          className="hero-enter-h1 text-white dark:text-gray-100 leading-snug sm:leading-tight max-w-5xl mx-auto text-xl sm:text-2xl md:text-[25px]"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
        >
          Nosso sistema contabilístico ajuda empresas de todos os tamanhos a organizar finanças, emitir relatórios e tomar decisões estratégicas com confiança.
        </h1>

        <a
          href={APP_LOGIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hero-enter-cta inline-flex items-center gap-2 mt-6 sm:mt-8 bg-white dark:bg-gray-800 text-black dark:text-white font-bold px-7 sm:px-10 py-3.5 sm:py-4 rounded-lg shadow-xl hover:shadow-blue-500/50 hover:scale-105 transition-all text-xs sm:text-sm"
          style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
        >
          Experimente gratuitamente
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>

        <div className="relative mt-10 sm:mt-16">
          <div className="hero-enter-dashboard flex justify-center">
            <img
              src={dashboard}
              srcSet={`${dashboard640} 640w, ${dashboard960} 960w, ${dashboard} 1306w`}
              sizes="(min-width: 1024px) 896px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
              width={1306}
              height={1262}
              loading="eager"
              decoding="async"
              alt="Dashboard ContaFácil"
              className="rounded-2xl sm:rounded-3xl w-full max-w-full h-auto lg:max-w-4xl z-10 relative"
            />
          </div>

          <img src={circle1} alt="" width={116} height={116} decoding="async" className="hidden md:block absolute right-0 top-16 w-[85px] h-[85px] -translate-x-8 md:-translate-x-20 z-20 pointer-events-none" />
          <img src={circle2} alt="" width={202} height={202} decoding="async" className="hidden md:block absolute left-40 bottom-40 w-[115px] h-[115px] -translate-x-20 md:-translate-x-20 -translate-y-2 z-20 pointer-events-none" />
          <img src={circle4} alt="" width={288} height={288} decoding="async" className="hidden md:block absolute right-0 top-1/2 w-[200px] h-[200px] -translate-x-20 md:-translate-x-20 translate-y-20 z-20 pointer-events-none" />
        </div>
      </div>
    </section>
  )
}
