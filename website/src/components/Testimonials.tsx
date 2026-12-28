import { Star } from 'lucide-react';
import QuoteTop from '../assets/images/quote-top.png';
import QuoteBottom from '../assets/images/quote-bottom.png';
import { revealAttrs } from '../utils/reveal';

interface Testimonial {
  readonly quote: string;
  readonly author: string;
  readonly role: string;
  readonly company: string;
  readonly rating: number;
  readonly highlighted?: boolean;
}

const testimonials: readonly Testimonial[] = [
  { quote: "Desde que começamos a usar o sistema, eliminamos completamente os erros manuais e reduzimos o tempo de fechamento contábil em quase 60%...", author: "Carlos Mendes", role: "Contabilista Sénior", company: "Escritório Contabilizando Lda.", rating: 5},
  { quote: "Antes, geríamos tudo em planilhas e era um caos. Agora, conseguimos acompanhar as finanças da empresa em tempo real...", author: "Ana Luísa", role: "CEO da Connecta", company: "StartUp Connecta Angola", rating: 5 },
  { quote: "Como escritório de contabilidade, gerimos mais de 50 empresas dentro da plataforma sem dificuldades...", author: "Mário Domingos", role: "Fundador da Contas Fácil", company: "Contas Fácil Consultoria", rating: 5 },
  { quote: "O sistema trouxe agilidade e transparência para toda a equipe. A integração bancária automática e o painel de indicadores são simplesmente incríveis...", author: "João Pedro", role: "Gestor Financeiro", company: "Grupo Finance Pro", rating: 5 },
  { quote: "Automatizar os processos contábeis foi a melhor decisão que tomámos. Reduzimos drasticamente o tempo gasto em tarefas repetitivas...", author: "Sandra Costa", role: "Diretora Financeira", company: "AngoReal S.A.", rating: 5 },
  { quote: "Finalmente uma solução que entende as necessidades das empresas angolanas. Tudo funciona perfeitamente e o suporte é excepcional. Recomendo a todos os colegas do sector.", author: "Ricardo Silva", role: "Contabilista Certificado", company: "Silva & Associados", rating: 5, highlighted: true },
];

export default function Testimonials() {
  return (
    <section id="depoimentos" className="py-16 sm:py-24 bg-white dark:bg-gray-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <div className="text-center mb-10 sm:mb-16">
          <h2
            className="text-gray-800 dark:text-gray-100 font-medium"
            style={{ fontSize: '20px' }}
            {...revealAttrs('up-20', 0, 600)}
          >
            Testemunhos
          </h2>
          <p
            className="text-gray-600 dark:text-gray-300 mt-3 max-w-2xl mx-auto text-xs leading-relaxed"
            {...revealAttrs('up-10', 200, 600)}
          >
            Empresas de diferentes sectores já transformaram sua rotina contábil com a nossa sistema.<br className="hidden sm:block" />
            Veja o que alguns dos nossos clientes têm a dizer.
          </p>
        </div>

        {/* Primeiro bloco – 3 cards */}
        <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-5 sm:mb-3">
          {testimonials.slice(0, 3).map((t, i) => (
            <TestimonialCard key={i} {...t} index={i} />
          ))}
        </div>

        {/* Segundo bloco – 3 cards */}
        <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.slice(3).map((t, i) => (
            <TestimonialCard key={i + 3} {...t} index={i + 3} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({
  quote,
  author,
  role,
  company,
  rating,
  highlighted,
  index,
}: Testimonial & { readonly index: number }) {
  return (
    <div
      className={`relative rounded-2xl p-6 sm:p-8 lg:p-10 border transition-all duration-300 cursor-pointer hover:scale-105 hover:-translate-y-2 hover:shadow-[0px_25px_45px_rgba(0,0,0,0.15)] ${
        highlighted
          ? 'bg-blue-50/80 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700'
          : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'
      }`}
      style={{ minHeight: '280px' }}
      {...revealAttrs('up-50', index * 100, 700)}
    >
      {/* Se destacado, aplica leve flutuação */}
      {highlighted && (
        <div className="absolute inset-0 rounded-2xl pointer-events-none testimonial-float" />
      )}

      <img
        src={QuoteTop}
        alt="quote"
        width={53}
        height={186}
        loading="lazy"
        decoding="async"
        className="absolute top-[-2px] left-1 w-12 h-12 sm:w-16 sm:h-16 object-contain opacity-90"
      />
      <img
        src={QuoteBottom}
        alt="quote"
        width={55}
        height={188}
        loading="lazy"
        decoding="async"
        className={`absolute bottom-0 right-4 sm:right-6 object-contain ${
          highlighted ? 'w-24 h-24 sm:w-28 sm:h-28 opacity-70' : 'w-12 h-12 sm:w-16 sm:h-16 opacity-60'
        }`}
      />

      <div className="relative z-10">
        <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed mb-5 italic">
          "{quote}"
        </p>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-300 dark:bg-gray-700 border-2 border-dashed rounded-full flex-shrink-0" />
          <div>
            <div className="font-bold text-gray-900 dark:text-gray-100 text-sm">{author}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">{role}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{company}</div>

            <div className="flex gap-0.5 mt-1">
              {[...Array(rating)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
