// src/App.tsx
import Header from './components/Header'
import Hero from './components/Hero'
import Features from './components/Features'
import HowItWorks from './components/HowItWorks'
import Pricing from './components/Pricing'
import Testimonials from './components/Testimonials'
import FAQ from './components/FAQ'
import FinalCTA from './components/FinalCTA'
import Footer from './components/Footer'
import { useDarkMode } from './hooks/useDarkMode'

function App() {
  const { isDark, toggleDarkMode } = useDarkMode() // hook global

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header isDark={isDark} toggleDarkMode={toggleDarkMode} />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <FinalCTA />
      <Testimonials />
      <FAQ />
      <Footer />
    </div>
  )
}

export default App
