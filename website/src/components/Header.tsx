import { useState, useEffect } from 'react';
import { LogIn, Menu, Moon, Sun, X } from 'lucide-react';
import logo from '../assets/images/logo.webp';
import flagPt from '../assets/flags/ao.png';
import flagEn from '../assets/flags/gb.png';
import flagFr from '../assets/flags/fr.png';
import flagEs from '../assets/flags/es.png';
import { getSiteLanguage, setSiteLanguage, type SiteLanguage } from '../utils/deeplTranslate';
import { APP_LOGIN_URL } from '../config/site';

interface HeaderProps {
  isDark: boolean
  toggleDarkMode: () => void
}

interface LanguageOption {
  readonly code: SiteLanguage;
  readonly label: string;
  readonly img: string;
}

// Same high-resolution flags as before (PT/AO, EN/GB, FR, ES), self-hosted for instant loading.
const LANGUAGES: readonly LanguageOption[] = [
  { code: 'pt', label: 'Português', img: flagPt },
  { code: 'en', label: 'English', img: flagEn },
  { code: 'fr', label: 'Français', img: flagFr },
  { code: 'es', label: 'Español', img: flagEs },
];

export default function Header({ isDark, toggleDarkMode }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<SiteLanguage>(() => getSiteLanguage());
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuColor, setMenuColor] = useState('blue');
  const [applyShadow, setApplyShadow] = useState(false);

  const handleLangChange = (lang: SiteLanguage) => {
    setLanguage(lang);
    setSiteLanguage(lang);
    setDropdownOpen(false);
    setIsOpen(false);
  };

  const toggleMenu = () => setIsOpen(!isOpen);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('section'));
    const footer = document.querySelector('footer');
    let rafId = 0;

    const updateColors = () => {
      let currentColor = 'blue';
      setApplyShadow(window.scrollY > 20);

      const elements = footer ? [...sections, footer] : [...sections];

      elements.forEach(sec => {
        if (!sec) return;
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 120 && rect.bottom >= 120) {
          const bg = window.getComputedStyle(sec);
          const bgImage = bg.backgroundImage;

          if (
            bgImage.includes('blue') ||
            bgImage.includes('rgb(37') ||
            bgImage.includes('gradient')
          ) {
            currentColor = 'white';
          } else {
            currentColor = 'blue';
          }
        }
      });

      setMenuColor(currentColor);
      rafId = 0;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateColors);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const currentLanguageOption = LANGUAGES.find(l => l.code === language) ?? LANGUAGES[0];

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4">
      <div className="mx-auto w-full lg:w-[740px] max-w-full">

        {/* Desktop */}
        <nav className="hidden lg:flex bg-white dark:bg-gray-900 backdrop-blur-md rounded-full shadow-lg px-4 xl:px-8 py-3 items-center justify-center transition-colors">
          <div className="flex items-center gap-5 xl:gap-10">
            <a href="/">
              <img
                src={logo}
                alt="ContaFácil"
                width={76}
                height={76}
                decoding="async"
                className={`h-10 w-auto transition-all ${applyShadow ? 'drop-shadow-lg' : ''}`}
              />
            </a>

            <div
              className="flex items-center gap-8 text-black dark:text-white font-medium opacity-80"
              style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '10px' }}
            >
              <a href="#funcionalidades">Funcionalidades</a>
              <a href="#como-funciona">Como funciona</a>
              <a href="#precos">Preços</a>
              <a href="#depoimentos">Testemunhos</a>
              <a href="#faq">FAQ</a>
            </div>
          </div>

          {/* Idiomas desktop */}
          <div className="relative ml-4 flex items-center">

            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-label="Selecionar idioma"
              aria-expanded={dropdownOpen}
            >
              <img src={currentLanguageOption.img} alt={currentLanguageOption.label} title={currentLanguageOption.label} className="w-7 h-7 rounded-full" />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full w-10 right-0 mt-2 bg-white dark:bg-gray-800 shadow-lg rounded-xl p-2 flex flex-col gap-2 z-50">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLangChange(lang.code)}
                    aria-label={lang.label}
                    aria-current={language === lang.code ? 'true' : undefined}
                  >
                    <img
                      src={lang.img}
                      alt={lang.label}
                      title={lang.label}
                      className={`w-7 h-7 rounded-full hover:scale-110 transition ${language === lang.code ? 'ring-2 ring-blue-500' : ''}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Darkmode desktop — MESMO TAMANHO DAS BANDEIRAS */}
          <button
  onClick={toggleDarkMode}
  className="ml-4 w-7 h-7 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 align-middle"
>

            {isDark
              ? <Sun className="w-4 h-4 text-yellow-500" aria-hidden="true" />
              : <Moon className="w-4 h-4 text-blue-700 dark:text-blue-300" aria-hidden="true" />}
            <span className="sr-only">Alternar tema</span>
          </button>

          {/* Entrar no sistema */}
          <a
            href={APP_LOGIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
            style={{ fontFamily: 'Inter, sans-serif', fontSize: '11px' }}
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            Entrar
          </a>
        </nav>

        {/* Mobile header */}
        <div className="lg:hidden w-full flex items-center justify-between px-4">
          <a href="/">
            <img src={logo} alt="ContaFácil" width={76} height={76} decoding="async" className={`h-9 ${applyShadow ? 'drop-shadow-lg' : ''}`} />
          </a>

          <div className="flex items-center gap-2 leading-none">


            {/* Idiomas mobile */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-label="Selecionar idioma"
                aria-expanded={dropdownOpen}
              >
                <img src={currentLanguageOption.img} alt={currentLanguageOption.label} title={currentLanguageOption.label} className="w-8 h-8 rounded-full" />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full w-10 right-0 mt-2 bg-white dark:bg-gray-800 shadow-lg rounded-xl p-2 flex flex-col gap-2 z-50">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLangChange(lang.code)}
                      aria-label={lang.label}
                      aria-current={language === lang.code ? 'true' : undefined}
                    >
                      <img
                        src={lang.img}
                        alt={lang.label}
                        title={lang.label}
                        className={`w-7 h-7 rounded-full hover:scale-110 transition ${language === lang.code ? 'ring-2 ring-blue-500' : ''}`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Darkmode mobile — MESMO TAMANHO DAS BANDEIRAS */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700"
            >
              {isDark
                ? <Sun className="w-4 h-4 text-yellow-500" aria-hidden="true" />
                : <Moon className="w-4 h-4 text-blue-700 dark:text-blue-300" aria-hidden="true" />}
              <span className="sr-only">Alternar tema</span>
            </button>

            {/* Hamburger */}
            <button type="button" onClick={toggleMenu}>
              {isOpen
                ? <X size={28} className={menuColor === 'white' ? 'text-white' : 'text-blue-700'} />
                : <Menu size={28} className={menuColor === 'white' ? 'text-white' : 'text-blue-700'} />}
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {isOpen && (
          <div className="lg:hidden absolute top-16 left-1/2 -translate-x-1/2 w-11/12 max-w-sm bg-white dark:bg-gray-900 rounded-2xl shadow-2xl py-8 flex flex-col items-center gap-6">
            <a href="#funcionalidades" className="text-black dark:text-white" onClick={() => setIsOpen(false)}>Funcionalidades</a>
            <a href="#como-funciona" className="text-black dark:text-white" onClick={() => setIsOpen(false)}>Como funciona</a>
            <a href="#precos" className="text-black dark:text-white" onClick={() => setIsOpen(false)}>Preços</a>
            <a href="#depoimentos" className="text-black dark:text-white" onClick={() => setIsOpen(false)}>Testemunhos</a>
            <a href="#faq" className="text-black dark:text-white" onClick={() => setIsOpen(false)}>FAQ</a>
            <a
              href={APP_LOGIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
              onClick={() => setIsOpen(false)}
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              Entrar
            </a>
          </div>
        )}
      </div>
    </header>
  );
}



