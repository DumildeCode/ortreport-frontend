import card1 from '../assets/images/feature-card1.webp'
import card2 from '../assets/images/feature-card2.webp'
import card3 from '../assets/images/feature-card3.webp'
import card4 from '../assets/images/feature-card4.webp'
import brain from '../assets/images/brain.webp'
import icon1 from '../assets/images/icon1.png'
import icon2 from '../assets/images/icon2.png'
import icon3 from '../assets/images/icon3.png'
import icon4 from '../assets/images/icon4.png'
import SnakeBackground from "./SnakeBackground";
import { revealAttrs } from '../utils/reveal';

export default function Features() {
  return (
   <>
    <section id="funcionalidades" className="py-16 sm:py-20 md:py-24 bg-white dark:bg-gray-950 transition-colors">
      <SnakeBackground />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">

        <h2 className="text-gray-800 dark:text-gray-100 font-medium leading-tight text-base sm:text-[20px]" {...revealAttrs('up-20', 0, 600)}>
          Funcionalidades que tornam a contabilidade mais fácil
        </h2>

        <p className="text-gray-600 dark:text-gray-300 mt-4 max-w-3xl mx-auto text-[11px] sm:text-[10px]" {...revealAttrs('up-20', 100, 600)}>
          Nosso sistema foi desenvolvido para simplificar todas as tarefas contábeis e financeiras da sua empresa, economizando tempo e reduzindo erros.
        </p>

        <div className="relative mt-12 sm:mt-20">

          {/* Brain center */}
          <img
            src={brain}
            alt="Inteligência central"
            width={116}
            height={116}
            loading="lazy"
            decoding="async"
            className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 md:w-32 z-20 pointer-events-none"
            {...revealAttrs('fade', 200, 800)}
          />

          {/* SVG Linhas */}
          <svg className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 1400 900">
            <path d="M700 450 L700 300 L400 300" stroke="#3B82F6" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round"/>
            <path d="M700 450 L700 300 L1000 300" stroke="#3B82F6" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round"/>
            <path d="M700 450 L700 600 L400 600" stroke="#3B82F6" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round"/>
            <path d="M700 450 L700 600 L1000 600" stroke="#3B82F6" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round"/>
          </svg>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-12 sm:gap-16 md:gap-20 justify-items-center relative z-30">

            {/* Card 1 */}
            <div className="flex justify-center w-full" {...revealAttrs('up-40', 0, 600)}>
              <div className="relative w-full max-w-[300px] h-[270px]">
                <div className="absolute w-full max-w-[320px] h-[260px] bg-blue-600 rounded-xl -right-[8px] sm:-right-[15px] top-[25px] z-0"></div>

                <div className="relative z-10 w-full h-full text-center rounded-xl overflow-hidden
                  shadow-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800
                  transition-all duration-300 ease-out
                  hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] cursor-pointer
                ">
                  <div className="p-5 sm:p-6">
                    <div className="flex items-center gap-4 mb-2">
                      <img src={icon1} alt="" width={19} height={19} loading="lazy" decoding="async" className="w-4 h-4 flex-shrink-0" />
                      <h3 className="font-medium text-gray-800 dark:text-gray-100 text-xs">
                        Gestão de Contas a Pagar e Receber
                      </h3>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-2 text-[10px] sm:text-[8px]">
                      Controle suas despesas e receitas de forma organizada e centralizada.
                    </p>
                    <img src={card1} alt="Integração" width={476} height={308} loading="lazy" decoding="async" className="w-full max-w-[260px] h-auto sm:h-[170px] object-cover rounded-2xl mx-auto block" />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="flex justify-center w-full" {...revealAttrs('up-40', 100, 600)}>
              <div className="w-full max-w-[320px] h-[270px] text-center rounded-xl overflow-hidden
                shadow-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800
                transition-all duration-300 ease-out
                hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] cursor-pointer
              ">
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-4 mb-2">
                    <img src={icon2} alt="" width={19} height={21} loading="lazy" decoding="async" className="w-4 h-4 flex-shrink-0" />
                    <h3 className="font-medium text-gray-800 dark:text-gray-100 text-xs">
                      Emissão de Relatórios Financeiros
                    </h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mb-2 text-[10px] sm:text-[8px]">
                    Gere balancetes, fluxo de caixa e demonstrativos contábeis em poucos cliques.
                  </p>
                  <img src={card2} alt="Integração" width={476} height={308} loading="lazy" decoding="async" className="w-full max-w-[260px] h-auto sm:h-[170px] object-cover rounded-2xl mx-auto block" />
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="flex justify-center w-full" {...revealAttrs('up-40', 200, 600)}>
              <div className="w-full max-w-[320px] h-[270px] text-center rounded-xl overflow-hidden
                shadow-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800
                transition-all duration-300 ease-out
                hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] cursor-pointer
              ">
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-4 mb-2">
                    <img src={icon3} alt="" width={22} height={22} loading="lazy" decoding="async" className="w-4 h-4 flex-shrink-0" />
                    <h3 className="font-medium text-gray-800 dark:text-gray-100 text-xs">
                      Conciliação Contábil
                    </h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mb-2 text-[10px] sm:text-[8px]">
                    Verifique e ajuste automaticamente os lançamentos contábeis da sua empresa.
                  </p>
                  <img src={card3} alt="Integração" width={476} height={308} loading="lazy" decoding="async" className="w-full max-w-[260px] h-auto sm:h-[170px] object-cover rounded-2xl mx-auto block" />
                </div>
              </div>
            </div>

            {/* Card 4 */}
            <div className="flex justify-center w-full" {...revealAttrs('up-40', 300, 600)}>
              <div className="w-full max-w-[320px] h-[270px] text-center rounded-xl overflow-hidden
                shadow-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800
                transition-all duration-300 ease-out
                hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] cursor-pointer
              ">
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-4 mb-2">
                    <img src={icon4} alt="" width={21} height={23} loading="lazy" decoding="async" className="w-4 h-4 flex-shrink-0" />
                    <h3 className="font-medium text-gray-800 dark:text-gray-100 text-xs">
                      Integração Bancária Automática
                    </h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mb-2 text-[10px] sm:text-[8px]">
                    Concilie suas contas com o banco em tempo real, sem digitação manual.
                  </p>
                  <img src={card4} alt="Integração" width={476} height={308} loading="lazy" decoding="async" className="w-full max-w-[260px] h-auto sm:h-[170px] object-cover rounded-2xl mx-auto block" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
    </>
  )

}
