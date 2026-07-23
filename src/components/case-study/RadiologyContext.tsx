import React, { createContext, useContext, useState } from 'react'

interface RadiologyContextType {
  activeScreen: 'dashboard' | 'worklist' | 'viewer' | 'reporting' | 'analytics' | 'admin' | 'settings' | 'components' | 'showcase' | 'workflow'
  highlightedFeature: string | null
  isFullscreen: boolean
  setIsFullscreen: (isFullscreen: boolean) => void
  setPrototypeState: (screen: 'dashboard' | 'worklist' | 'viewer' | 'reporting' | 'analytics' | 'admin' | 'settings' | 'components' | 'showcase' | 'workflow', highlight: string | null) => void
}

const RadiologyContext = createContext<RadiologyContextType | undefined>(undefined)

export function RadiologyProvider({ children }: { children: React.ReactNode }) {
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'worklist' | 'viewer' | 'reporting' | 'analytics' | 'admin' | 'settings' | 'components' | 'showcase' | 'workflow'>('dashboard')
  const [highlightedFeature, setHighlightedFeature] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const setPrototypeState = (
    screen: 'dashboard' | 'worklist' | 'viewer' | 'reporting' | 'analytics' | 'admin' | 'settings' | 'components' | 'showcase' | 'workflow',
    highlight: string | null
  ) => {
    setActiveScreen(screen)
    setHighlightedFeature(highlight)
    
    // Scroll to the prototype container
    const element = document.getElementById('interactive-prototype-container')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <RadiologyContext.Provider value={{ activeScreen, highlightedFeature, isFullscreen, setIsFullscreen, setPrototypeState }}>
      {children}
    </RadiologyContext.Provider>
  )
}

export function useRadiology() {
  const context = useContext(RadiologyContext)
  return context
}
