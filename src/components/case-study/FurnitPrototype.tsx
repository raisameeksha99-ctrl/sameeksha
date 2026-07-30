import { useState, useEffect } from 'react'
import { 
  Search, Heart, User, ArrowLeft, Sparkles, Send, 
  Layers, Compass, Eye, Bookmark, X, Menu
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFurnit } from './FurnitContext'
import type { FurnitScreen } from './FurnitContext'

interface PrototypeProps {
  screen: FurnitScreen
  interactive?: boolean
  className?: string
  showLaunchButtons?: boolean
}

const FURNITURE_ITEMS = [
  {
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
  },
  {
    id: 'chair-1',
    name: 'Hans Lounge Chair',
    price: '$18/mo',
    fullPrice: '$499',
    rating: '4.9',
    reviews: '92',
    image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=500&auto=format&fit=crop&q=60',
    desc: 'Mid-century lounge chair with molded walnut shell frame and top-grain leather cushions.',
    dimensions: '32"W x 32"D x 31"H',
    material: 'Walnut Plywood, Leather',
    availableColors: ['#1e1b18', '#78350f', '#fef3c7']
  },
  {
    id: 'table-1',
    name: 'Tulum Dining Table',
    price: '$35/mo',
    fullPrice: '$950',
    rating: '4.7',
    reviews: '64',
    image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=500&auto=format&fit=crop&q=60',
    desc: 'Solid white oak dining table featuring organic rounded edges and sturdy cylindrical pillar legs.',
    dimensions: '76"W x 38"D x 30"H',
    material: 'Solid White Oak',
    availableColors: ['#f5e6d3', '#3e2723']
  },
  {
    id: 'cabinet-1',
    name: 'Japandi Sideboard',
    price: '$28/mo',
    fullPrice: '$780',
    rating: '4.8',
    reviews: '41',
    image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500&auto=format&fit=crop&q=60',
    desc: 'Minimalist media console with sliding slatted doors and adjustable shelving units inside.',
    dimensions: '60"W x 18"D x 26"H',
    material: 'White Oak, Brass hardware',
    availableColors: ['#eed9c4', '#2d2013']
  }
]

export function FurnitPrototype({ screen, interactive = true, className, showLaunchButtons = true }: PrototypeProps) {
  const context = useFurnit()
  
  // Local state fallbacks if context is missing
  const [localActiveTab, setLocalActiveTab] = useState(screen)
  const activeTab = context ? context.activeScreen : localActiveTab
  const setActiveTab = context 
    ? (tab: FurnitScreen) => context.setPrototypeState(tab, null) 
    : setLocalActiveTab

  const highlightedFeature = context ? context.highlightedFeature : null
  
  const [localIsFullScreen, setLocalIsFullScreen] = useState(false)
  const isFullScreen = context ? context.isFullscreen : localIsFullScreen
  const setIsFullScreen = context 
    ? (val: boolean) => context.setIsFullscreen(val) 
    : setLocalIsFullScreen

  const selectedItem = context ? context.selectedItem : FURNITURE_ITEMS[0]
  const setSelectedItem = context ? context.setSelectedItem : () => {}

  const customPrompt = context ? context.customPrompt : ''
  const setCustomPrompt = context ? context.setCustomPrompt : () => {}

  const customStyle = context ? context.customStyle : ''
  const setCustomStyle = context ? context.setCustomStyle : () => {}

  const generatedImages = context ? context.generatedImages : []
  const setGeneratedImages = context ? context.setGeneratedImages : () => {}

  // App specific states
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedPlan, setSelectedPlan] = useState('12') // 3, 6, 12 months
  const [wishlist, setWishlist] = useState<string[]>(['chair-1'])
  const [savedDesigns, setSavedDesigns] = useState<any[]>([
    {
      id: 'saved-1',
      name: 'Custom Melo Sofa',
      style: 'Bohemian Velvet',
      image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=500&auto=format&fit=crop&q=60',
      prompt: 'Orange velvet fabric upholstery with walnut legs'
    }
  ])
  
  // Customization Animation States
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generationStep, setGenerationStep] = useState('')
  const [activeConceptIdx, setActiveConceptIdx] = useState(0)

  // Mobile navigation overlay
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  // Simulation of AI customizer loading
  useEffect(() => {
    let interval: any
    if (activeTab === 'prompt' && generationProgress < 100) {
      const steps = [
        'Extracting structural layout...',
        'Applying text descriptors...',
        'Optimizing textures & lighting...',
        'Generating concepts...'
      ]
      interval = setInterval(() => {
        setGenerationProgress(prev => {
          const next = prev + 5
          const stepIndex = Math.min(Math.floor((next / 100) * steps.length), steps.length - 1)
          setGenerationStep(steps[stepIndex])
          if (next >= 100) {
            clearInterval(interval)
            setActiveTab('generated')
          }
          return next
        })
      }, 150)
    }
    return () => clearInterval(interval)
  }, [activeTab, generationProgress])

  const triggerCustomization = (promptText: string, styleText: string) => {
    setCustomPrompt(promptText)
    setCustomStyle(styleText)
    setGenerationProgress(0)
    setGenerationStep('Extracting structural layout...')
    setActiveTab('prompt')
  }

  // Handle wishlist toggle
  const toggleWishlist = (id: string) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const handleLaunchFullScreen = () => {
    setIsFullScreen(true)
  }

  // Predefined Customization Styles & Prompts
  const promptsList = [
    { label: 'Emerald Japandi', prompt: 'deep emerald velvet upholstery, light oak frames, minimalist design', style: 'Japandi Velvet' },
    { label: 'Sunset Terracotta', prompt: 'burnt terracotta linen fabric, dark mahogany wood frames, warm aesthetic', style: 'Terracotta Linen' },
    { label: 'Sage Scandinavian', prompt: 'sage green bouclé textured fabric, matte black iron legs, Nordic clean style', style: 'Sage Scandinavian' },
    { label: 'Classic Camel Leather', prompt: 'aged tan camel leather, steel industrial frame, heritage look', style: 'Camel Leather' }
  ]

  // Render sub-screens inside phone mockup
  const renderScreenContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            {/* Header */}
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Find your style</span>
                <h2 className="text-base font-bold text-white mt-0.5">Explore Furniture</h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setActiveTab('wishlist')} className="p-2 bg-slate-800/80 rounded-full border border-slate-700/60 text-slate-300 relative">
                  <Heart size={14} className={wishlist.length > 0 ? "fill-amber-500 text-amber-500" : ""} />
                  {wishlist.length > 0 && <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-amber-500 rounded-full text-[8px] font-bold text-slate-950 flex items-center justify-center">{wishlist.length}</span>}
                </button>
                <button onClick={() => setActiveTab('profile')} className="p-2 bg-slate-800/80 rounded-full border border-slate-700/60 text-slate-300">
                  <User size={14} />
                </button>
              </div>
            </div>

            {/* AI Callout Banner */}
            <div className="bg-gradient-to-r from-amber-500/20 to-amber-600/5 border border-amber-500/30 rounded-xl p-4 flex justify-between items-center gap-3 shadow-inner">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-400 uppercase bg-amber-500/10 px-1.5 py-0.5 rounded">
                  <Sparkles size={8} /> AI Visualize
                </span>
                <p className="text-xs font-bold text-slate-100">Bored of standard presets?</p>
                <p className="text-[10px] text-slate-400 leading-snug">Generate custom materials and shapes in real-time.</p>
              </div>
              <button 
                onClick={() => {
                  setSelectedItem(FURNITURE_ITEMS[0])
                  setActiveTab('customization')
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 p-2 rounded-lg text-[10px] font-bold shadow-md shadow-amber-500/10 cursor-pointer"
              >
                Try Now
              </button>
            </div>

            {/* Categories scrollable */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Categories</h3>
              <div className="flex gap-2 overflow-x-auto pb-1 select-none no-scrollbar">
                {['All', 'Living Room', 'Bedroom', 'Dining', 'Workspace'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-semibold whitespace-nowrap cursor-pointer transition-all border",
                      activeCategory === cat 
                        ? "bg-amber-500 border-amber-500 text-slate-950 font-bold" 
                        : "bg-slate-850/60 border-slate-800 text-slate-400 hover:text-white"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Furniture Grid */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Featured Products</h3>
              <div className="grid grid-cols-2 gap-3.5">
                {FURNITURE_ITEMS.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => {
                      setSelectedItem(item)
                      setActiveTab('details')
                    }}
                    className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden cursor-pointer hover:border-amber-500/40 transition group"
                  >
                    <div className="aspect-[4/3] relative overflow-hidden bg-slate-950">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover transition duration-500 group-hover:scale-105" />
                      <button 
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleWishlist(item.id)
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-slate-950/70 backdrop-blur-sm rounded-full border border-slate-800 text-slate-300 hover:text-rose-400 transition"
                      >
                        <Heart size={10} className={wishlist.includes(item.id) ? "fill-rose-500 text-rose-500" : ""} />
                      </button>
                    </div>
                    <div className="p-3 space-y-1">
                      <h4 className="font-bold text-xs text-slate-200 truncate">{item.name}</h4>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-amber-500">{item.price}</span>
                        <span className="text-slate-400">★ {item.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      case 'categories':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab('home')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <h2 className="text-sm font-bold text-slate-200">Catalog</h2>
            </div>
            
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search sofas, sideboards, desks..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-[11px] text-slate-300 focus:outline-none focus:border-amber-500/50"
              />
            </div>

            <div className="space-y-3">
              {[
                { name: 'Living Room', count: '18 items', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&auto=format&fit=crop&q=60' },
                { name: 'Bedroom Suite', count: '12 items', image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=200&auto=format&fit=crop&q=60' },
                { name: 'Dining Room', count: '9 items', image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=200&auto=format&fit=crop&q=60' },
                { name: 'Workspace Office', count: '14 items', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200&auto=format&fit=crop&q=60' }
              ].map((c) => (
                <div 
                  key={c.name}
                  onClick={() => {
                    setActiveCategory(c.name === 'Living Room' ? 'Living Room' : 'All')
                    setActiveTab('home')
                  }}
                  className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex items-center justify-between cursor-pointer hover:border-amber-500/30 transition p-2.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-12 rounded-lg overflow-hidden bg-slate-950 shrink-0">
                      <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-200">{c.name}</h4>
                      <span className="text-[9px] text-slate-500">{c.count}</span>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-slate-500" />
                </div>
              ))}
            </div>
          </div>
        )
      case 'details':
        return (
          <div className="flex flex-col h-full overflow-hidden bg-[#121214] text-white">
            {/* Top Toolbar */}
            <div className="p-4 flex justify-between items-center bg-slate-950/40 shrink-0">
              <button onClick={() => setActiveTab('home')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Product Details</span>
              <button onClick={() => toggleWishlist(selectedItem.id)} className="p-1.5 bg-slate-850 rounded-lg text-slate-300">
                <Heart size={14} className={wishlist.includes(selectedItem.id) ? "fill-rose-500 text-rose-500" : ""} />
              </button>
            </div>

            {/* Body scroll */}
            <div className="flex-1 overflow-y-auto pb-20">
              <div className="aspect-[4/3] bg-slate-950 relative overflow-hidden">
                <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-cover" />
                <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-slate-950/80 text-[8px] font-mono text-slate-400 border border-slate-800">
                  {selectedItem.dimensions}
                </span>
              </div>

              <div className="p-4 space-y-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h2 className="text-sm font-bold text-white">{selectedItem.name}</h2>
                    <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400">
                      <span className="text-amber-500 font-semibold">★ {selectedItem.rating}</span>
                      <span>({selectedItem.reviews} reviews)</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-bold text-amber-500 block">{selectedItem.price}</span>
                    <span className="text-[9px] text-slate-500">outright: {selectedItem.fullPrice}</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-[10px] text-slate-400 leading-relaxed border-t border-b border-slate-850 py-3">
                  <p>{selectedItem.desc}</p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[9px]">
                    <div><span className="text-slate-500 uppercase font-semibold">Materials:</span> {selectedItem.material}</div>
                    <div><span className="text-slate-500 uppercase font-semibold">Dimensions:</span> {selectedItem.dimensions}</div>
                  </div>
                </div>

                {/* AI Showcase action triggers */}
                <div className={cn(
                  "bg-gradient-to-r from-amber-500/10 to-transparent border rounded-xl p-4 space-y-3",
                  highlightedFeature === 'ai_customizer' ? "border-amber-500 ring-2 ring-amber-500/20" : "border-slate-800"
                )}>
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-amber-500 animate-pulse" />
                    <span className="text-xs font-bold text-slate-200">AI Customization Engine</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-snug">Generate bespoke textures, custom fabrics, and oak patterns via prompt engineering.</p>
                  <button 
                    onClick={() => interactive && setActiveTab('customization')}
                    className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-bold rounded-lg transition-all shadow-md shadow-amber-500/10 cursor-pointer flex justify-center items-center gap-1.5"
                  >
                    <Sparkles size={12} className="fill-current" />
                    Customize Materials with AI
                  </button>
                </div>
              </div>
            </div>

            {/* Footer Pricing Options */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-slate-950 border-t border-slate-900 flex gap-2.5 z-10 shrink-0">
              <button 
                onClick={() => interactive && setActiveTab('rental')}
                className="flex-1 py-2 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Rental Plans
              </button>
              <button 
                onClick={() => interactive && setActiveTab('checkout')}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-755 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          </div>
        )
      case 'customization':
        return (
          <div className="flex flex-col h-full bg-[#121214] text-white">
            {/* Header */}
            <div className="p-4 flex justify-between items-center bg-slate-950/40 shrink-0">
              <button onClick={() => setActiveTab('details')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1">
                <Sparkles size={12} className="fill-current text-amber-500 animate-spin-slow" /> Customizer
              </span>
              <div className="w-8 h-8" />
            </div>

            {/* Scroll area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5 pb-24">
              <div className="aspect-[4/3] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative">
                <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-cover opacity-80" />
                <div className="absolute inset-0 bg-slate-950/20" />
                <div className="absolute bottom-3 left-3 bg-slate-950/80 px-2 py-0.5 rounded text-[8px] text-slate-400 font-mono border border-slate-850">
                  Original Canvas
                </div>
              </div>

              {/* Prompt engineering box */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">AI Prompt Generator</label>
                <div className="relative">
                  <textarea 
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Describe custom colors, textures, fabrics..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 h-20 leading-relaxed resize-none"
                  />
                  <div className="absolute bottom-2.5 right-2.5">
                    <button 
                      onClick={() => triggerCustomization(customPrompt, 'Bespoke Upholstery')}
                      className="p-1.5 bg-amber-500 text-slate-950 rounded-lg hover:bg-amber-600 transition cursor-pointer"
                    >
                      <Send size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick style templates */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Predefined Styles</span>
                <div className="grid grid-cols-2 gap-2">
                  {promptsList.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => triggerCustomization(p.prompt, p.style)}
                      className="p-2.5 bg-slate-900/60 hover:bg-slate-850/80 border border-slate-800/80 rounded-xl text-left hover:border-amber-500/40 transition cursor-pointer group"
                    >
                      <div className="font-bold text-[10px] text-slate-300 group-hover:text-amber-500 transition">{p.label}</div>
                      <div className="text-[8px] text-slate-500 truncate mt-0.5 font-mono">{p.prompt}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      case 'prompt':
        return (
          <div className="flex flex-col items-center justify-center h-full p-6 bg-slate-950 text-white space-y-6 text-center select-none">
            {/* Spinning Sparkles */}
            <div className="h-16 w-16 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center text-amber-500 animate-spin-slow">
              <Sparkles size={28} className="fill-current" />
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-200">Generating Designs</h3>
              <p className="text-[10px] text-amber-500/80 font-mono tracking-widest uppercase">{generationStep}</p>
            </div>

            {/* Progress line */}
            <div className="w-48 bg-slate-900 border border-slate-850 h-1.5 rounded-full overflow-hidden relative">
              <div 
                className="h-full bg-amber-500 transition-all duration-150"
                style={{ width: `${generationProgress}%` }}
              />
            </div>

            <p className="text-[10px] text-slate-500 italic max-w-xs">
              "FurnIT AI synthesizes text descriptions with 3D product geometry to render physical custom presets."
            </p>
          </div>
        )
      case 'generated':
        return (
          <div className="flex flex-col h-full bg-[#121214] text-white overflow-hidden">
            {/* Header */}
            <div className="p-4 flex justify-between items-center bg-slate-950/40 shrink-0">
              <button onClick={() => setActiveTab('customization')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles size={12} className="fill-current animate-pulse text-amber-500" /> Generated Concepts
              </span>
              <button 
                onClick={() => {
                  const newDesign = {
                    id: `saved-${Date.now()}`,
                    name: `Custom ${selectedItem.name}`,
                    style: customStyle,
                    image: generatedImages[activeConceptIdx],
                    prompt: customPrompt
                  }
                  setSavedDesigns(prev => [newDesign, ...prev])
                  setActiveTab('saved')
                }}
                className="p-1.5 bg-slate-850 rounded-lg text-slate-300 hover:text-amber-500 transition"
                title="Save Design"
              >
                <Bookmark size={14} />
              </button>
            </div>

            {/* Concepts canvas */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 pb-20">
              <div className="aspect-[4/3] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative">
                <img 
                  src={generatedImages[activeConceptIdx]} 
                  alt="AI concept" 
                  className="w-full h-full object-cover animate-fade-in" 
                />
                <div className="absolute bottom-3 left-3 bg-slate-950/80 px-2 py-0.5 rounded text-[8px] text-slate-400 font-mono border border-slate-850">
                  Concept 0{activeConceptIdx + 1}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex gap-2">
                {generatedImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveConceptIdx(idx)}
                    className={cn(
                      "flex-1 aspect-[4/3] bg-slate-900 border rounded-lg overflow-hidden cursor-pointer hover:scale-102 transition",
                      activeConceptIdx === idx ? "border-amber-500 shadow-lg shadow-amber-500/10" : "border-slate-850 opacity-60"
                    )}
                  >
                    <img src={img} alt="concept thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Metadata display */}
              <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-3.5 space-y-2 text-[10px] text-slate-400">
                <div>
                  <span className="text-slate-500 uppercase font-bold tracking-wider">Style Variant:</span>
                  <div className="font-semibold text-slate-200 mt-0.5">{customStyle}</div>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-bold tracking-wider">Generative Prompt:</span>
                  <div className="font-mono text-slate-300 mt-0.5 leading-relaxed bg-slate-950 p-2 rounded border border-slate-850">{customPrompt}</div>
                </div>
              </div>
            </div>

            {/* Footer Add to Cart Actions */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-slate-950 border-t border-slate-900 flex gap-2.5 z-10 shrink-0">
              <button 
                onClick={() => interactive && setActiveTab('rental')}
                className="flex-1 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-bold rounded-lg transition-all shadow-md shadow-amber-500/10 cursor-pointer flex justify-center items-center gap-1.5"
              >
                Renting Options
              </button>
              <button 
                onClick={() => interactive && setActiveTab('checkout')}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Purchase Custom
              </button>
            </div>
          </div>
        )
      case 'wishlist':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab('home')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <h2 className="text-sm font-bold text-slate-200">My Wishlist</h2>
            </div>

            {wishlist.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500 space-y-3">
                <Heart size={32} />
                <span className="text-xs italic">Wishlist is empty</span>
              </div>
            ) : (
              <div className="space-y-3.5">
                {FURNITURE_ITEMS.filter(item => wishlist.includes(item.id)).map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => {
                      setSelectedItem(item)
                      setActiveTab('details')
                    }}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-slate-750 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-16 rounded-lg overflow-hidden bg-slate-950 shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-200">{item.name}</h4>
                        <span className="text-[10px] text-amber-500 font-bold">{item.price}</span>
                      </div>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleWishlist(item.id)
                      }}
                      className="p-1.5 hover:bg-slate-800 rounded-lg text-rose-500 transition"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      case 'rental':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab('details')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <h2 className="text-sm font-bold text-slate-200">Rental Plans</h2>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="font-bold text-xs text-slate-200">{selectedItem.name}</h3>
              <p className="text-[10px] text-slate-400">Renting is flexible. Choose your commitment duration to customize pricing.</p>
            </div>

            {/* Plans List */}
            <div className="space-y-3 select-none">
              {[
                { id: '3', duration: '3 Months', price: '$58/mo', discount: 'Base rate' },
                { id: '6', duration: '6 Months', price: '$49/mo', discount: 'Save 15%' },
                { id: '12', duration: '12 Months', price: '$45/mo', discount: 'Save 22% (Best Value)' }
              ].map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlan(p.id)}
                  className={cn(
                    "bg-slate-900 border rounded-xl p-4 flex justify-between items-center cursor-pointer transition",
                    selectedPlan === p.id ? "border-amber-500 ring-2 ring-amber-500/20" : "border-slate-800 hover:border-slate-750"
                  )}
                >
                  <div>
                    <h4 className="font-bold text-xs text-slate-200">{p.duration}</h4>
                    <span className="text-[9px] text-amber-500 font-semibold">{p.discount}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-200 block">{p.price}</span>
                    <span className="text-[8px] text-slate-500">per month</span>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => interactive && setActiveTab('checkout')}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 cursor-pointer text-center"
            >
              Select Plan & Checkout
            </button>
          </div>
        )
      case 'checkout':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab('details')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <h2 className="text-sm font-bold text-slate-200">Checkout</h2>
            </div>

            {/* Address */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Delivery Address</span>
              <div className="text-xs font-bold text-slate-200">842 Ocean Drive</div>
              <div className="text-[10px] text-slate-400">Miami, FL 33139</div>
            </div>

            {/* Items Summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3.5">
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Items Summary</span>
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-10 bg-slate-950 rounded overflow-hidden">
                    <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="font-semibold text-slate-200">{selectedItem.name}</span>
                </div>
                <span className="font-bold text-slate-300">{selectedItem.price}</span>
              </div>
            </div>

            {/* Pricing breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Monthly Rent</span>
                <span className="text-slate-200">{selectedItem.price}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery & Assembly</span>
                <span className="text-slate-200">$20 (Flat rate)</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 font-bold text-slate-200">
                <span>First Month Total</span>
                <span className="text-amber-500">$65</span>
              </div>
            </div>

            <button 
              onClick={() => interactive && setActiveTab('tracking')}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 cursor-pointer text-center"
            >
              Place Order
            </button>
          </div>
        )
      case 'saved':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab('home')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <h2 className="text-sm font-bold text-slate-200">Saved Designs</h2>
            </div>

            {savedDesigns.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500 space-y-3">
                <Bookmark size={32} />
                <span className="text-xs italic">No saved designs</span>
              </div>
            ) : (
              <div className="space-y-4">
                {savedDesigns.map((sd) => (
                  <div 
                    key={sd.id}
                    onClick={() => {
                      setSelectedItem(FURNITURE_ITEMS[0])
                      setCustomPrompt(sd.prompt)
                      setCustomStyle(sd.style)
                      setGeneratedImages([sd.image, sd.image, sd.image])
                      setActiveTab('generated')
                    }}
                    className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden cursor-pointer hover:border-slate-750 transition"
                  >
                    <div className="aspect-[2/1] relative overflow-hidden bg-slate-950">
                      <img src={sd.image} alt={sd.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3.5 space-y-1">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-xs text-slate-200">{sd.name}</h4>
                        <span className="text-[8px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded font-bold font-mono uppercase">{sd.style}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono truncate">{sd.prompt}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      case 'profile':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <button onClick={() => setActiveTab('home')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                  <ArrowLeft size={14} />
                </button>
                <h2 className="text-sm font-bold text-slate-200">Account</h2>
              </div>
              <span className="text-[8px] font-bold text-slate-500 font-mono">ID: user-4122</span>
            </div>

            {/* Profile Info */}
            <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="h-10 w-10 rounded-full bg-slate-850 border border-slate-700 flex items-center justify-center font-bold text-amber-500">
                SC
              </div>
              <div>
                <h3 className="font-bold text-xs text-slate-200">Sarah Connor</h3>
                <span className="text-[10px] text-slate-400">sarah.connor@sky.net</span>
              </div>
            </div>

            {/* Menu Items */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800 overflow-hidden text-xs">
              <button onClick={() => setActiveTab('saved')} className="w-full flex justify-between items-center p-3.5 hover:bg-slate-850/40 text-left text-slate-200">
                <span>My Saved Customizations</span>
                <ChevronRight size={14} className="text-slate-500" />
              </button>
              <button onClick={() => setActiveTab('tracking')} className="w-full flex justify-between items-center p-3.5 hover:bg-slate-850/40 text-left text-slate-200">
                <span>Track Active Orders</span>
                <ChevronRight size={14} className="text-slate-500" />
              </button>
              <button className="w-full flex justify-between items-center p-3.5 hover:bg-slate-850/40 text-left text-slate-200">
                <span>Payment Methods</span>
                <ChevronRight size={14} className="text-slate-500" />
              </button>
            </div>
          </div>
        )
      case 'tracking':
        return (
          <div className="p-4 space-y-5 h-full overflow-y-auto pb-16 bg-[#121214] text-white">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab('profile')} className="p-1.5 bg-slate-800/80 rounded-lg text-slate-400 hover:text-white">
                <ArrowLeft size={14} />
              </button>
              <h2 className="text-sm font-bold text-slate-200">Track Order</h2>
            </div>

            {/* Delivery Map Mockup */}
            <div className="h-44 bg-slate-950 border border-slate-800 rounded-xl relative overflow-hidden flex items-center justify-center">
              {/* Fake abstract maps path */}
              <svg className="w-full h-full text-slate-800 opacity-20" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M0,20 L100,80 M10,0 L90,100 M40,0 L40,100 M0,60 L100,60" />
              </svg>
              <div className="absolute top-1/2 left-1/3 h-2.5 w-2.5 bg-amber-500 rounded-full animate-ping" />
              <div className="absolute top-1/2 left-1/3 h-2.5 w-2.5 bg-amber-500 rounded-full border border-white" />
              
              <div className="absolute bottom-3 right-3 bg-slate-900/90 border border-slate-800 rounded px-2 py-0.5 text-[8px] text-slate-400 font-mono">
                ETA: Today, 3:30 PM
              </div>
            </div>

            {/* Order Timeline */}
            <div className="space-y-4 text-xs">
              {[
                { title: 'Out for delivery', desc: 'Driver is 12 mins away', done: true, current: true },
                { title: 'Item loaded to vehicle', desc: 'Miami Warehouse center', done: true, current: false },
                { title: 'Customization sign-off QA passed', desc: 'Material overlay validation completed', done: true, current: false },
                { title: 'Order submitted', desc: 'Renting plan contract approved', done: true, current: false }
              ].map((step, idx) => (
                <div key={idx} className="flex gap-4 items-start relative">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      "h-5 w-5 rounded-full flex items-center justify-center border shrink-0 text-[10px]",
                      step.current ? "bg-amber-500 border-amber-500 text-slate-950 font-bold" :
                      step.done ? "bg-slate-900 border-slate-700 text-slate-400" :
                      "bg-slate-950 border-slate-800 text-slate-600"
                    )}>
                      {step.current ? '●' : '✓'}
                    </div>
                    {idx < 3 && <div className="w-0.5 bg-slate-800 flex-grow h-10 absolute top-5 left-2" />}
                  </div>
                  <div>
                    <h4 className={cn("font-bold text-xs", step.current ? "text-amber-500" : "text-slate-200")}>{step.title}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      default:
        return null
    }
  }

  // Mobile navigation overlay menu
  const renderMobileMenuOverlay = () => {
    if (!showMobileMenu) return null
    return (
      <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col p-5 text-slate-300 md:hidden animate-fade-in select-none">
        <div className="flex items-center justify-between border-b border-slate-850 pb-4 mb-4">
          <span className="font-bold text-white text-xs tracking-wider uppercase">FurnIT Navigation</span>
          <button onClick={() => setShowMobileMenu(false)} className="p-1.5 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition">
            <X size={16} />
          </button>
        </div>
        <nav className="flex-grow space-y-1.5">
          {[
            { id: 'home', label: 'Home Catalogue', icon: Compass },
            { id: 'categories', label: 'Furniture Categories', icon: Layers },
            { id: 'details', label: 'Product Details', icon: Eye },
            { id: 'customization', label: 'AI Customization Panel', icon: Sparkles },
            { id: 'saved', label: 'My Saved Designs', icon: Bookmark },
            { id: 'profile', label: 'Sarah Profile Account', icon: User }
          ].map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (interactive) {
                    setActiveTab(item.id as any)
                    setShowMobileMenu(false)
                  }
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer",
                  isActive ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20" : "hover:bg-slate-900/60"
                )}
              >
                <Icon size={16} className={isActive ? "text-slate-950" : "text-amber-500/80"} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    )
  }

  const renderPrototypeWidget = () => (
    <div className={cn(
      "w-full bg-[#121214] text-slate-100 border border-slate-800 rounded-[28px] overflow-hidden shadow-2xl h-[560px] flex flex-col relative",
      className
    )}>
      {/* Phone status bar */}
      <header className="bg-slate-950 px-5 py-2 flex items-center justify-between select-none shadow-sm shrink-0 border-b border-slate-900/50">
        <div className="flex items-center gap-2">
          {/* Hamburger Menu on mobile */}
          <button 
            onClick={() => setShowMobileMenu(true)}
            className="p-1 hover:bg-slate-900 rounded-md text-slate-400 active:text-white transition md:hidden cursor-pointer"
          >
            <Menu size={14} />
          </button>
          <span className="text-[9px] font-bold font-mono tracking-widest text-slate-400 hidden sm:inline-block">9:41</span>
        </div>
        
        {/* Active Portal Info */}
        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span>{navItems.find(n => n.id === activeTab)?.label || 'Bespoke UI'}</span>
        </div>
        
        <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500">
          {isFullScreen && (
            <button 
              onClick={() => setIsFullScreen(false)}
              className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
          <span className="hidden sm:inline-block">5G Lte</span>
        </div>
      </header>

      {/* Dynamic Screen View */}
      <div className="flex-1 overflow-hidden relative">
        {renderScreenContent()}
        {renderMobileMenuOverlay()}
      </div>

      {/* Mobile-Style Bottom Navigation Tab Bar (Replaces desktop sidebar) */}
      <nav className="h-14 bg-slate-950 border-t border-slate-900/80 flex justify-around items-center px-2 select-none z-20 shrink-0">
        {[
          { id: 'home', label: 'Explore', icon: Compass },
          { id: 'categories', label: 'Catalog', icon: Layers },
          { id: 'customization', label: 'AI Custom', icon: Sparkles },
          { id: 'saved', label: 'Saved', icon: Bookmark },
          { id: 'profile', label: 'Profile', icon: User },
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => interactive && setActiveTab(tab.id as any)}
              className="flex flex-col items-center justify-center flex-1 h-full cursor-pointer relative"
            >
              <Icon size={15} className={isActive ? "text-amber-500" : "text-slate-500 hover:text-slate-300 transition"} />
              <span className={cn(
                "text-[8px] font-bold uppercase tracking-wider mt-1 transition-colors",
                isActive ? "text-amber-500" : "text-slate-600"
              )}>
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-1 h-0.5 w-4 bg-amber-500 rounded-full" />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )

  const navItems = [
    { id: 'home', label: 'Home Catalogue' },
    { id: 'categories', label: 'Furniture Categories' },
    { id: 'details', label: 'Product Details' },
    { id: 'customization', label: 'AI Customizer' },
    { id: 'prompt', label: 'Veo Generation Engine' },
    { id: 'generated', label: 'Generated Concepts' },
    { id: 'wishlist', label: 'Wishlist' },
    { id: 'checkout', label: 'Checkout Summary' },
    { id: 'rental', label: 'Rental Plans Selection' },
    { id: 'saved', label: 'My Saved Designs' },
    { id: 'profile', label: 'Sarah Account' },
    { id: 'tracking', label: 'Order Tracking Map' }
  ]

  return (
    <>
      <div id="furnit-prototype-container" className="w-full space-y-4 max-w-sm mx-auto">
        {renderPrototypeWidget()}
        
        {/* Launch Actions */}
        {interactive && showLaunchButtons && (
          <div className="flex justify-center pt-2">
            <button
              onClick={handleLaunchFullScreen}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-md hover:scale-[1.02] active:scale-95 transition-all cursor-pointer select-none"
            >
              Open Full Screen Simulator
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen Overlay */}
      {isFullScreen && (
        <div className="fixed inset-0 z-[99999] bg-slate-950 w-screen h-screen flex flex-col select-none">
          {/* Simulation Header */}
          <div className="bg-slate-900 px-4 py-2 border-b border-slate-850 flex items-center justify-between text-xs text-slate-300 shrink-0">
            <span className="font-bold text-white">FurnIT Simulator (NDA Demonstration)</span>
            <button 
              onClick={() => setIsFullScreen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg cursor-pointer transition-all active:scale-95 border border-slate-750"
            >
              <X size={14} />
              Exit Simulator
            </button>
          </div>
          {/* Main Full-Screen Area */}
          <div className="flex-grow w-full overflow-hidden relative flex items-center justify-center p-4">
            <div className="w-full max-w-sm h-full max-h-[85vh]">
              {renderPrototypeWidget()}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

const ChevronRight = ({ size, className }: { size: number; className?: string }) => (
  <svg className={className} width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
)
