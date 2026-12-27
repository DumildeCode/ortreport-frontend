import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

import step1 from '../assets/images/step1.png';
import step2 from '../assets/images/step2.png';
import step3 from '../assets/images/step3.png';

const cardVariants = {
  hidden: { opacity: 0, y: 60, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: 0.7, ease: "easeOut" }
  }
};

const blueBgVariants = {
  hidden: { opacity: 0, x: -40, y: 40 },
  visible: { 
    opacity: 1, 
    x: 0, 
    y: 0,
    transition: { duration: 0.8, delay: 0.2, ease: "easeOut" }
  }
};

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="py-16 sm:py-24 bg-white dark:bg-gray-950 transition-colors overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl ml-3 md:ml-28"
        >
          <h2 className="text-gray-800 dark:text-gray-100 font-medium leading-tight" style={{ fontSize: '20px' }}>
            Como funciona
          </h2>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed" style={{ fontSize: '10px' }}>
            Veja como é simples transformar a gestão contábil da sua empresa com nosso SaaS. Apenas alguns passos e <br className="hidden sm:block" />
            você estará pronto para controlar todas as suas finanças.
          </p>
        </motion.div>

        <div className="mt-12 sm:mt-20 space-y-20 md:space-y-32">

          {/* PASSO 1 */}
          <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-start justify-center">
            <div className="flex justify-center md:justify-end ml-0 md:ml-12">
              <motion.div 
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="relative w-full max-w-[410px] aspect-[410/310]"
              >
                {/* Fundo azul animado */}
                <motion.div 
                  variants={blueBgVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="absolute w-[calc(100%+6px)] h-[calc(100%+6px)] bg-blue-600 rounded-3xl -right-[3px] -top-[3px] z-0"
                />

                {/* Card branco */}
                <div className="relative z-10 w-full h-full rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 transition-all duration-500 hover:shadow-3xl hover:-translate-y-3 hover:scale-[1.02]">
                  <div className="w-full h-full flex items-center justify-center p-6">
                    <img 
                      src={step1} 
                      alt="Crie sua conta" 
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="pr-0 md:pr-16"
            >
              <h3 className="text-gray-800 dark:text-gray-100 font-medium mb-6" style={{ fontSize: '16px' }}>
                Crie sua conta e configure sua empresa
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed" style={{ fontSize: '10px' }}>
                O processo começa de forma simples e rápida.
              </p>
              <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed" style={{ fontSize: '10px' }}>
                Basta criar sua conta, inserir as informações básicas da empresa, cadastrar seus clientes, fornecedores e contas bancárias. Em poucos minutos, o sistema estará pronto para uso.
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Interface amigável e guiada passo a passo.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Sem necessidade de instalação, tudo pelo navegador.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Ambiente 100% seguro e criptografado.</span>
                </li>
              </ul>
            </motion.div>
          </motion.div>

          {/* PASSO 2 */}
          <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-start justify-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="ml-0 md:ml-12"
            >
              <h3 className="text-gray-800 dark:text-gray-100 font-medium mb-6" style={{ fontSize: '16px' }}>
                Lançamento e integração automática
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed" style={{ fontSize: '10px' }}>
                Após a configuração, você pode lançar suas transações financeiras manualmente ou integrar sua conta bancária.
              </p>
              <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed" style={{ fontSize: '10px' }}>
                O sistema importa e classifica automaticamente as movimentações, eliminando erros e economizando tempo.
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Importação automática de extratos bancários.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Classificação inteligente das receitas e despesas.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Lançamentos recorrentes e automáticos para agilizar processos.</span>
                </li>
              </ul>
            </motion.div>

            <div className="flex justify-center md:justify-start mr-0 md:mr-16">
              <motion.div 
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: 0.2 }}
                className="relative w-full max-w-[410px] aspect-[410/310]"
              >
                <motion.div 
                  variants={blueBgVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="absolute w-[calc(100%+6px)] h-[calc(100%+6px)] bg-blue-600 rounded-3xl -right-[3px] -top-[3px] z-0"
                />
                <div className="relative z-10 w-full h-full rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 transition-all duration-500 hover:shadow-3xl hover:-translate-y-3 hover:scale-[1.02]">
                  <div className="w-full h-full flex items-center justify-center p-6">
                    <img 
                      src={step2} 
                      alt="Lançamentos automáticos" 
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* PASSO 3 */}
          <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-start justify-center">
            <div className="flex justify-center md:justify-end ml-0 md:ml-12">
              <motion.div 
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: 0.4 }}
                className="relative w-full max-w-[410px] aspect-[410/310]"
              >
                <motion.div 
                  variants={blueBgVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="absolute w-[calc(100%+6px)] h-[calc(100%+6px)] bg-blue-600 rounded-3xl -right-[3px] -top-[3px] z-0"
                />
                <div className="relative z-10 w-full h-full rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 transition-all duration-500 hover:shadow-3xl hover:-translate-y-3 hover:scale-[1.02]">
                  <div className="w-full h-full flex items-center justify-center p-6">
                    <img 
                      src={step3} 
                      alt="Suporte contínuo" 
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
              className="pr-0 md:pr-16"
            >
              <h3 className="text-gray-800 dark:text-gray-100 font-medium mb-6" style={{ fontSize: '16px' }}>
                Conte com suporte e evolução contínua
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed" style={{ fontSize: '10px' }}>
                Nossa equipe de suporte está sempre pronta para ajudar.
              </p>
              <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed" style={{ fontSize: '10px' }}>
                Além disso, o sistema recebe atualizações constantes para atender às normas fiscais e contábeis em vigor, garantindo que você esteja sempre em conformidade.
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Suporte técnico via chat, e-mail e telefone</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Atualizações automáticas e gratuitas.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300" style={{ fontSize: '10px' }}>Tutoriais, vídeos e centro de ajuda integrado.</span>
                </li>
              </ul>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
