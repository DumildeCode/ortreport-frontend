import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: "O sistema é seguro?",
    answer: "Sim. Todos os dados são protegidos por criptografia de nível bancário (SSL 256 bits) e armazenados em servidores com backup automático diário. Além disso, seguimos rigorosamente as normas de proteção de dados (LGPD)."
  },
  {
    question: "Posso testar antes de contratar?",
    answer: "Sim! Oferecemos um teste gratuito de 14 dias com acesso total às principais funcionalidades do sistema. Não precisa de cartão de crédito nem compromisso."
  },
  {
    question: "Quantos usuários posso cadastrar?",
    answer: "Depende do plano escolhido:\n• Plano Básico: 1 usuário\n• Plano Profissional: até 5 usuários\n• Plano Empresarial: número ilimitado de usuários com controle de permissões"
  },
  {
    question: "O sistema faz integração bancária?",
    answer: "Sim! Nosso sistema se conecta automaticamente com as principais instituições bancárias, importando e categorizando as movimentações de forma inteligente."
  },
  {
    question: "O sistema está de acordo com as normas contábeis e fiscais?",
    answer: "Sim. O sistema é atualizado constantemente para atender às normas contábeis em vigor e pode ser usado por contadores certificados ou empresas de qualquer porte."
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-16 sm:py-24 bg-white dark:bg-gray-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <div className="mb-10 sm:mb-16 max-w-3xl">
          <h2 className="text-gray-800 dark:text-gray-100 font-medium text-xl">
            Perguntas Frequentes (FAQ)
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mt-3 text-xs leading-relaxed">
            Reunimos as dúvidas mais comuns sobre o funcionamento e uso do nosso sistema contabilístico.
          </p>
        </div>

        {/* Grid 2 colunas */}
        <div className="grid lg:grid-cols-2 gap-5 lg:gap-8 max-w-5xl">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`rounded-2xl shadow-sm border-2 transition-all duration-300 cursor-pointer
                ${openIndex === index 
                  ? 'border-blue-500 dark:border-blue-400 shadow-lg bg-blue-50 dark:bg-gray-800'
                  : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-900'
                }
              `}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            >
              <div className="p-5 sm:p-6 flex justify-between items-start gap-4">
                <h3 className="text-gray-900 dark:text-gray-100 font-medium" style={{ fontSize: '12px' }}>
                  {faq.question}
                </h3>
                <ChevronDown
                  className={`w-5 h-5 text-blue-600 dark:text-blue-400 transition-transform duration-300 flex-shrink-0 mt-0.5
                    ${openIndex === index ? 'rotate-180' : ''}
                  `}
                />
              </div>

              <div
                className={`grid transition-[grid-template-rows] duration-[400ms] ease-in-out ${
                  openIndex === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line" style={{ fontSize: '12px' }}>
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
