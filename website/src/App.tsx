// src/App.tsx
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from './components/Header'
import Hero from './components/Hero'
import Features from './components/Features'
import HowItWorks from './components/HowItWorks'
import Pricing from './components/Pricing'
import Testimonials from './components/Testimonials'
import FAQ from './components/FAQ'
import FinalCTA from './components/FinalCTA'
import Footer from './components/Footer'
import LoadingScreen from './components/Loader'
import { useDarkMode } from './hooks/useDarkMode'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const { isDark, toggleDarkMode } = useDarkMode() // ✅ hook global

  useEffect(() => {
    const interval = setInterval(() => {
      const iframe = document.querySelector('iframe.goog-te-banner-frame') as HTMLIFrameElement
      if (iframe) {
        iframe.style.display = 'none'
        document.body.style.top = '0px'
        clearInterval(interval)
      }
    }, 100)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading && <LoadingScreen />}
      </AnimatePresence>

      {!isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="min-h-screen bg-white dark:bg-gray-950"
        >
          <Header isDark={isDark} toggleDarkMode={toggleDarkMode} />
          <Hero />
          <Features />
          <HowItWorks />
          <Pricing />
          <FinalCTA />
          <Testimonials />
          <FAQ />
          <Footer />
        </motion.div>
      )}
    </>
  )
}

export default App
