import { motion } from 'framer-motion';
import { ArrowRight, Check, Flame } from 'lucide-react';
import { useState } from 'react';
import { APP_LOGIN_URL } from '../config/site';

export default function Pricing() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const plans = [
    {
      title: "Plano básico",
      priceMonthly: "Kz 240/mês",
      priceYearly: "Kz 199/ano",
      description: "Pequenas empresas e empreendedores que estão começando a organizar sua contabilidade.",
      features: [
        "Gestão de contas a pagar e receber",
        "Emissão de relatórios financeiros simples (balancete, fluxo de caixa)",
        "Cadastro de até 1 empresa",
        "Acesso para 1 usuário",
        "Backup automático de dados",
        "Suporte via e-mail",
        "Atualizações automáticas"
      ],
      button: "Assinar plano base",
      popular: false,
    },
    {
      title: "Plano Profissional",
      priceMonthly: "Kz 499/mês",
      priceYearly: "Kz 429/ano",
      description: "Empresas em crescimento que precisam de automação e relatórios completos.",
      features: [
        "Todas as funcionalidades do plano Básico",
        "Integração bancária automática",
        "Conciliação contábil inteligente",
        "Dashboard financeiro com indicadores e gráficos",
        "Cadastro de até 3 empresas",
        "Acesso para até 5 usuários",
        "Exportação de relatórios results em PDF e Excel",
        "Suporte via chat e e-mail",
        "Treinamento inicial gratuito"
      ],
      button: "Assinar plano profissional",
      popular: true,
    },
    {
      title: "Plano Enterprise",
      priceMonthly: "Kz 999/mês",
      priceYearly: "Kz 799/ano",
      description: "Escritórios de contabilidade e grandes empresas que precisam de recursos avançados e controle total.",
      features: [
        "Todas as funcionalidades do plano Profissional",
        "Controle multiusuário avançado com níveis de permissão",
        "Relatórios financeiros customizados",
        "Integração com sistemas ERP externos",
        "API de integração para automação personalizada",
        "Cadastro ilimitado de empresas",
        "Suporte prioritário (chat + telefone)",
        "Consultoria de implantação dedicada",
        "Acesso antecipado a novos recursos"
      ],
      button: "Solicitar Demonstração",
      popular: false,
    },
  ];

  const prev = () => setCurrentIndex((prev) => (prev === 0 ? plans.length - 1 : prev - 1));
  const next = () => setCurrentIndex((prev) => (prev === plans.length - 1 ? 0 : prev + 1));

  // Variantes de hover Framer Motion
  const cardHover = {
    hover: {
      scale: 1.05,
      y: -5,
      boxShadow: "0px 20px 40px rgba(0,0,0,0.15)",
      transition: { type: "spring", stiffness: 300, damping: 20 },
    },
  };

  return (
    <section id="precos" className="py-16 sm:py-20 bg-white dark:bg-gray-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <div className="text-center mb-10">
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-gray-800 dark:text-gray-100 font-medium leading-tight inline-block"
            style={{ fontSize: '20px' }}
          >
            Preços
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-gray-600 dark:text-gray-300 leading-relaxed mt-3 max-w-2xl mx-auto"
            style={{ fontSize: '15px' }}
          >
            <span className="block" style={{ fontSize: '10px' }}>Planos flexíveis e escaláveis para empresas de todos os tamanhos. Sem surpresas<br className="hidden sm:block" />
            e com total transparência.</span>
          </motion.p>
        </div>

        {/* CARROSSEL MOBILE */}
        <div className="lg:hidden relative flex items-center justify-center">
          <button
            onClick={prev}
            className="absolute left-0 z-10 bg-white dark:bg-gray-800 rounded-full p-2 shadow-md hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            ←
          </button>

          <div className="w-full max-w-5xl overflow-hidden">
            <motion.div
              animate={{ x: `-${currentIndex * 100}%` }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="flex w-full"
            >
              {plans.map((plan, index) => (
                <div key={index} className="flex-shrink-0 w-full px-2">
                  <motion.div
                    variants={cardHover}
                    whileHover="hover"
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: index * 0.1 }}
                    className={`bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-300 dark:border-gray-700 overflow-hidden cursor-pointer`}
                  >
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100" style={{ fontSize: '16px' }}>{plan.title}</h3>
                        {plan.popular && (
                          <span className="inline-flex items-center gap-1 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 text-white text-xs font-bold px-2 py-1.5 rounded-xl" style={{ fontSize: '9px' }}>
                            Mais Popular
                            <Flame className="w-3 h-3" aria-hidden="true" />
                          </span>
                        )}
                      </div>

                      <div className="mb-5">
                        <p className="text-3xl font-bold text-gray-800 dark:text-gray-100" style={{ fontSize: '12px' }}>{plan.priceMonthly}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-300 mt-1" style={{ fontSize: '12px' }}>
                          ou <span className="font-bold text-gray-800 dark:text-gray-100">{plan.priceYearly}</span>
                        </p>
                      </div>

                      <p className="text-gray-600 dark:text-gray-300 text-xs leading-relaxed mb-6" style={{ fontSize: '12px' }}>
                        {plan.description}
                      </p>

                      <ul className="space-y-3 mb-8 text-left" style={{ fontSize: '12px' }}>
                        {plan.features.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700 dark:text-gray-300 text-xs">{item}</span>
                          </li>
                        ))}
                      </ul>

                      <a href={APP_LOGIN_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center gap-1.5 w-full py-3.5 ${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800'} rounded-xl text-sm font-medium transition shadow-md`} style={{ fontSize: '12px' }}>
                        {plan.button}
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </motion.div>
                </div>
              ))}
            </motion.div>
          </div>

          <button
            onClick={next}
            className="absolute right-0 z-10 bg-white dark:bg-gray-800 rounded-full p-2 shadow-md hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            →
          </button>
        </div>

        {/* GRID DESKTOP */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-6 xl:gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              variants={cardHover}
              whileHover="hover"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: index * 0.1 }}
              className={`bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-300 dark:border-gray-700 overflow-hidden cursor-pointer`}
            >
              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100" style={{ fontSize: '16px' }}>{plan.title}</h3>
                  {plan.popular && (
                    <span className="inline-flex items-center gap-1 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 text-white text-xs font-bold px-2 py-1.5 rounded-xl" style={{ fontSize: '9px' }}>
                      Mais Popular
                      <Flame className="w-3 h-3" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="mb-5">
                  <p className="text-3xl font-bold text-gray-800 dark:text-gray-100" style={{ fontSize: '12px' }}>{plan.priceMonthly}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-300 mt-1" style={{ fontSize: '12px' }}>
                    ou <span className="font-bold text-gray-800 dark:text-gray-100">{plan.priceYearly}</span>
                  </p>
                </div>

                <p className="text-gray-600 dark:text-gray-300 text-xs leading-relaxed mb-6" style={{ fontSize: '12px' }}>
                  {plan.description}
                </p>

                <ul className="space-y-3 mb-8 text-left" style={{ fontSize: '12px' }}>
                  {plan.features.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300 text-xs">{item}</span>
                    </li>
                  ))}
                </ul>

                <a href={APP_LOGIN_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center gap-1.5 w-full py-3.5 ${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800'} rounded-xl text-sm font-medium transition shadow-md`} style={{ fontSize: '12px' }}>
                  {plan.button}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
