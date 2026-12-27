import { Instagram, Twitter, Facebook, Linkedin, MapPin, Phone, Mail } from 'lucide-react';
import LogoWhite from '../assets/images/logo.png';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { AI_DOCS_URL, API_DOCS_URL, APP_LOGIN_URL } from '../config/site';

export default function Footer() {
  const [squares, setSquares] = useState(
    Array.from({ length: 128 }, (_, i) => i)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setSquares(prev => {
        const newArr = [...prev];
        const a = Math.floor(Math.random() * 128);
        let b = Math.floor(Math.random() * 128);
        while (b === a) b = Math.floor(Math.random() * 128);
        [newArr[a], newArr[b]] = [newArr[b], newArr[a]];
        return newArr;
      });
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="relative bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 text-white dark:from-gray-800 dark:via-gray-900 dark:to-gray-950 overflow-hidden transition-colors">

      {/* Grid animado */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="h-full w-full">
          <div className="grid grid-cols-8 md:grid-cols-16 gap-0 h-full">
            {squares.map((i, index) => {
              const row = Math.floor(index / 16);
              const col = index % 16;
              const isEven = (row + col) % 2 === 0;
              return (
                <motion.div
                  key={i}
                  layout
                  className={`w-full h-full ${isEven ? 'bg-white/10 dark:bg-gray-700/20' : 'bg-white/5 dark:bg-gray-700/10'}`}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-12">

          {/* Logo e redes sociais */}
          <div className="space-y-8">
            <div className="flex items-start gap-6 -mt-3">
              <a href="/"><img src={LogoWhite} alt="ORT Report" className="h-16 w-20 flex-shrink-0" /></a>
              <div>
                <p className="text-xs leading-relaxed text-blue-100 dark:text-gray-300 max-w-sm">
                  Simplifique a contabilidade da sua empresa com uma plataforma 100% segura e automatizada. 
                  Gere relatórios, controle o fluxo de caixa e tome decisões inteligentes tudo em um só lugar.
                </p>

                <div className="flex gap-4 mt-6">
                  <a href="#" className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/30 dark:hover:bg-gray-300/20 transition">
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/30 dark:hover:bg-gray-300/20 transition">
                    <Twitter className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/30 dark:hover:bg-gray-300/20 transition">
                    <Facebook className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/30 dark:hover:bg-gray-300/20 transition">
                    <Linkedin className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Navegação Rápida */}
          <div>
            <h3 className="font-semibold text-base mb-6 text-white dark:text-gray-100">Navegação Rápida</h3>
            <ul className="space-y-3 text-xs text-blue-100 dark:text-gray-300">
              <li><a href="/" className="hover:text-white dark:hover:text-gray-50 transition">Página Inicial</a></li>
              <li><a href="#funcionalidades" className="hover:text-white dark:hover:text-gray-50 transition">Funcionalidades</a></li>
              <li><a href="#como-funciona" className="hover:text-white dark:hover:text-gray-50 transition">Como Funciona</a></li>
              <li><a href="#precos" className="hover:text-white dark:hover:text-gray-50 transition">Planos e Preços</a></li>
              <li><a href="#faq" className="hover:text-white dark:hover:text-gray-50 transition">Perguntas Frequentes</a></li>
              <li><a href={APP_LOGIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white dark:hover:text-gray-50 transition">Entrar no Sistema</a></li>
              <li><a href={API_DOCS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white dark:hover:text-gray-50 transition">Documentação da API</a></li>
              <li><a href={AI_DOCS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white dark:hover:text-gray-50 transition">Plataforma de IA</a></li>
            </ul>
          </div>

          {/* Contatos */}
          <div>
            <h3 className="font-semibold text-base mb-6 text-white dark:text-gray-100">Contatos</h3>
            <ul className="space-y-4 text-xs text-blue-100 dark:text-gray-300">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-white dark:text-gray-100 flex-shrink-0 mt-0.5" />
                <span>Endereço: Rua das Empresas, nº 120 – Luanda, Angola</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-white dark:text-gray-100" />
                <span>Telefone: +244 999 000 123</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-white dark:text-gray-100" />
                <span>E-mail: suporte@ortreport.ao</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/20 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center text-xs text-blue-100 dark:text-gray-300">
          <p>© 2025 ORT REPORT. Todos os direitos reservados.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white dark:hover:text-gray-50 transition">Termos de Uso</a>
            <a href="#" className="hover:text-white dark:hover:text-gray-50 transition">Política de Privacidade</a>
            <a href="#" className="hover:text-white dark:hover:text-gray-50 transition">Política de Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
