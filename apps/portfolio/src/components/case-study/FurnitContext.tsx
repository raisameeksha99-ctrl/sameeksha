import React, { createContext, useContext, useState } from 'react'

export type FurnitScreen = 
  | 'home' 
  | 'categories' 
  | 'details' 
  | 'customization' 
  | 'prompt' 
  | 'generated' 
  | 'wishlist' 
  | 'checkout' 
  | 'rental' 
  | 'saved' 
  | 'profile' 
  | 'tracking'

interface FurnitContextType {
  activeScreen: FurnitScreen
  highlightedFeature: string | null
  isFullscreen: boolean
  setIsFullscreen: (isFullscreen: boolean) => void
  setPrototypeState: (screen: FurnitScreen, highlight: string | null) => void
  selectedItem: any
  setSelectedItem: (item: any) => void
  customPrompt: string
  setCustomPrompt: (prompt: string) => void
  customStyle: string
  setCustomStyle: (style: string) => void
  generatedImages: string[]
  setGeneratedImages: (images: string[]) => void
}

const FurnitContext = createContext<FurnitContextType | undefined>(undefined)

export function FurnitProvider({ children }: { children: React.ReactNode }) {
  const [activeScreen, setActiveScreen] = useState<FurnitScreen>('home')
  const [highlightedFeature, setHighlightedFeature] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>({
    id: 'sofa-1',
    name: 'Melo Bouclé Sofa',
    price: '$45/mo',
    fullPrice: '$1,299',
    rating: '4.8',
    reviews: '128',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60',
    desc: 'Deep-seated comfort wrapped in texturized bouclé fabric. Featuring modular segments that adjust to any floor plan.',
    dimensions: '88"W x 38"D x 30"H',
    material: 'Bouclé Fabric, Oak wood legs',
    availableColors: ['#f1f0ea', '#2b2a29', '#546b5a']
  })
  const [customPrompt, setCustomPrompt] = useState('scandinavian minimalist style in sage green bouclé fabric with black steel legs')
  const [customStyle, setCustomStyle] = useState('Sage Scandinavian')
  const [generatedImages, setGeneratedImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=60'
  ])

  const setPrototypeState = (screen: FurnitScreen, highlight: string | null) => {
    setActiveScreen(screen)
    setHighlightedFeature(highlight)
    
    // Scroll to the prototype container
    const element = document.getElementById('furnit-prototype-container')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <FurnitContext.Provider 
      value={{ 
        activeScreen, 
        highlightedFeature, 
        isFullscreen, 
        setIsFullscreen, 
        setPrototypeState,
        selectedItem,
        setSelectedItem,
        customPrompt,
        setCustomPrompt,
        customStyle,
        setCustomStyle,
        generatedImages,
        setGeneratedImages
      }}
    >
      {children}
    </FurnitContext.Provider>
  )
}

export function useFurnit() {
  const context = useContext(FurnitContext)
  return context
}
