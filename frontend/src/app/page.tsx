'use client'

import { useState } from 'react'
import { MainLanding } from '@/components/main/main-landing'
import { LandingPage } from '@/components/landing/landing-page'
import { motion, AnimatePresence } from 'framer-motion'

type PageView = 'main' | 'gemini'

export default function HomePage() {
  const [currentView, setCurrentView] = useState<PageView>('main')

  // Main Landing → Gemini Page
  const handleNavigateToGemini = () => {
    setCurrentView('gemini')
  }

  // Back to Main Landing
  const handleGoBack = () => {
    setCurrentView('main')
  }

  return (
    <AnimatePresence mode="wait">
      {currentView === 'main' && (
        <motion.div
          key="main"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <MainLanding onNavigateToGemini={handleNavigateToGemini} />
        </motion.div>
      )}

      {currentView === 'gemini' && (
        <motion.div
          key="gemini"
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.3 }}
        >
          <LandingPage onGoBack={handleGoBack} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}