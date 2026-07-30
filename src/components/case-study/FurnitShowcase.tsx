import { useState, useRef, useEffect, Fragment } from 'react'
import { 
  Eye, AlertTriangle, ArrowRight, ChevronDown, ChevronRight, Info, HelpCircle,
  Play, ZoomIn, ZoomOut, RotateCcw, Sparkles, Lock, Search, Target, Sparkle, ArrowDown, Bookmark
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFurnit } from './FurnitContext'
import { FurnitPrototype } from './FurnitPrototype'

// ==========================================
// 1. PRODUCT OVERVIEW & DETAILS WIDGET
// ==========================================
interface OverviewProps {
  role: string
  timeline: string
  industry: string
  platform: string
  responsibilities: string[]
  tools: string[]
  children?: React.ReactNode
}

export function FurnitOverview({ role, timeline, industry, platform, responsibilities, tools, children }: OverviewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 my-10 items-start relative select-none">
      {/* Description */}
      <div className="lg:col-span-2 text-[var(--fg-muted)] leading-relaxed text-sm max-w-2xl">
        {children}
      </div>

      {/* Overview Metadata Card */}
      <div className="lg:sticky lg:top-24 bg-[var(--bg-muted)]/40 backdrop-blur-md border border-[var(--border)] rounded-[var(--radius-xl)] p-6 shadow-xl space-y-4 text-xs">
        <h3 className="text-xs font-bold text-[var(--fg)] uppercase tracking-widest border-b border-[var(--border)] pb-3">Project Overview</h3>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center py-1">
            <span className="text-[var(--fg-subtle)] font-medium">Role</span>
            <span className="font-semibold text-[var(--fg)]">{role}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-t border-[var(--border)]/40">
            <span className="text-[var(--fg-subtle)] font-medium">Duration</span>
            <span className="font-semibold text-[var(--fg)]">{timeline}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-t border-[var(--border)]/40">
            <span className="text-[var(--fg-subtle)] font-medium">Industry</span>
            <span className="font-semibold text-[var(--fg)]">{industry}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-t border-[var(--border)]/40">
            <span className="text-[var(--fg-subtle)] font-medium">Platform</span>
            <span className="font-semibold text-[var(--fg)]">{platform}</span>
          </div>
          
          <div className="pt-2 border-t border-[var(--border)]">
            <span className="text-[var(--fg-subtle)] font-medium block mb-2">Responsibilities</span>
            <div className="flex flex-wrap gap-1.5">
              {responsibilities.map((r) => (
                <span key={r} className="px-2 py-0.5 bg-[var(--bg-muted)] text-[10px] text-[var(--fg-muted)] rounded font-medium border border-[var(--border)]/60">{r}</span>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)]">
            <span className="text-[var(--fg-subtle)] font-medium block mb-2">Design Tools</span>
            <div className="flex flex-wrap gap-1.5">
              {tools.map((t) => (
                <span key={t} className="px-2 py-0.5 bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)]/20 text-[var(--color-brand-400)] rounded text-[10px] font-medium">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 2. PREMIUM PROTOTYPE CONTAINER
// ==========================================
export function FurnitPrototypeContainer() {
  const context = useFurnit()

  const handleLaunchTab = () => {
    window.open('/projects/furnit/prototype', '_blank')
  }

  const handleLaunchFullScreen = () => {
    if (context) {
      context.setIsFullscreen(true)
    }
  }

  return (
    <div className="w-full my-16 select-none relative max-w-lg mx-auto">
      {/* Onboarding Tip */}
      <div className="bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)]/20 rounded-xl p-3.5 mb-6 text-xs text-[var(--color-brand-400)] flex items-center gap-2.5">
        <Sparkles size={16} className="shrink-0 animate-pulse text-[var(--color-brand-500)]" />
        <span><strong>Live Sandbox:</strong> Toggle rental plans, describe custom fabrics, and track deliveries using the mobile tab bar below.</span>
      </div>

      {/* Centered Phone Frame */}
      <div className="relative mx-auto w-full max-w-[310px] bg-slate-900 p-3 rounded-[38px] border-4 border-slate-800 shadow-2xl">
        {/* Speaker & camera dot */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-14 h-4 bg-slate-950 rounded-full flex items-center justify-center border border-slate-800/80 z-50">
          <div className="h-1 w-6 bg-slate-800 rounded-full mr-2" />
          <div className="h-1.5 w-1.5 bg-slate-900 rounded-full" />
        </div>
        
        {/* Live prototype widget */}
        <div className="rounded-[28px] overflow-hidden bg-slate-950">
          <FurnitPrototype screen="home" interactive={true} showLaunchButtons={false} />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
        <button
          onClick={handleLaunchFullScreen}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white shadow-lg shadow-[var(--color-brand-500)]/25 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer border border-[var(--color-brand-500)]/20"
        >
          Open Full Screen Simulator
        </button>
        <button
          onClick={handleLaunchTab}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-750 shadow-md hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
        >
          Launch Prototype (New Tab)
        </button>
      </div>
    </div>
  )
}

// ==========================================
// 3. STORYTELLING USER PROBLEM CARDS
// ==========================================
export function FurnitProblemStorytelling() {
  const problems = [
    {
      icon: Eye,
      title: 'Visualization Anxiety',
      problem: 'Online furniture buyers struggle to imagine how products coordinate with their existing room layouts, colors, and natural illumination levels.',
      why: 'Sizing mistakes lead to expensive returns, shipping delays, and shopping frustration, forcing users to abandon purchase cycles.',
      opp: 'Use generative AI models to construct high-fidelity personalized render presets of color, fabric, and material styles on a 3D overlay.'
    },
    {
      icon: Target,
      title: 'Dimension Guesswork',
      problem: 'Measuring wall boundaries and ceiling limits manually is highly error-prone and tedious for standard users.',
      why: 'Even minor measuring deviations cause space mismatch issues, making furniture assemblies physically impossible inside target rooms.',
      opp: 'Implement AR depth tracking rules that scan rooms and snap furniture dimensions dynamically to floor profiles.'
    },
    {
      icon: AlertTriangle,
      title: 'Personalization Friction',
      problem: 'Bespoke custom furniture fabric requests require weeks of manufacturer negotiations, keeping custom styling out of reach for average renters.',
      why: 'Users settle for standard boring templates or search other platforms, leading to poor customer lifetime values.',
      opp: 'Provide prompt-driven customization macros that output bespoke generated styles within seconds.'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-10 select-none max-w-5xl mx-auto">
      {problems.map((p, idx) => {
        const Icon = p.icon
        return (
          <div key={idx} className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-6 flex flex-col justify-between hover:border-[var(--color-brand-500)]/30 transition-all duration-300 hover:-translate-y-1">
            <div>
              <div className="h-10 w-10 rounded-lg bg-[var(--bg-muted)] flex items-center justify-center border border-[var(--border)]/60 text-[var(--color-brand-500)] mb-4">
                <Icon size={18} />
              </div>
              <h3 className="text-sm font-bold text-[var(--fg)] mb-3">{p.title}</h3>
              
              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-rose-400 font-semibold uppercase tracking-wider text-[8px] block mb-1">Problem</span>
                  <p className="text-[var(--fg-muted)] leading-relaxed">{p.problem}</p>
                </div>
                <div>
                  <span className="text-[var(--fg-subtle)] font-semibold uppercase tracking-wider text-[8px] block mb-1">Why it matters</span>
                  <p className="text-[var(--fg-muted)] leading-relaxed">{p.why}</p>
                </div>
                <div>
                  <span className="text-emerald-400 font-semibold uppercase tracking-wider text-[8px] block mb-1">Opportunity</span>
                  <p className="text-[var(--fg-muted)] leading-relaxed">{p.opp}</p>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ==========================================
// 4. SIGNATURE AI CUSTOMIZATION EXPERIENCE
// ==========================================
export function FurnitWorkflowExperience() {
  const [activeStep, setActiveStep] = useState(0)

  const steps = [
    {
      title: 'Select Item',
      desc: 'User explores catalogs of modular sofas, armchairs, and tables, selecting a base item.',
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&auto=format&fit=crop&q=60'
    },
    {
      title: 'Describe Customization',
      desc: 'User types prompt or uses macro tags (Japandi, Terracotta linen, Camel leather) in text input field.',
      image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&auto=format&fit=crop&q=60'
    },
    {
      title: 'AI Generates Concepts',
      desc: 'Veo engine processes structural details, synthesizing text cues into photo-realistic material renders.',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop&q=60'
    },
    {
      title: 'Compare Options',
      desc: 'AI returns 3 variations showing different lighting angles, stitching details, and fabric textures.',
      image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400&auto=format&fit=crop&q=60'
    },
    {
      title: 'Select Preferred Design',
      desc: 'User inspects material renders, saving the selected bespoke configuration to their profile account.',
      image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=400&auto=format&fit=crop&q=60'
    },
    {
      title: 'Rent or Purchase',
      desc: 'User selects subscription terms (3, 6, 12 months) and checks out with Flat rate delivery schedules.',
      image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&auto=format&fit=crop&q=60'
    }
  ]

  const renderMockup = (idx: number) => {
    switch (idx) {
      case 0: // Step 1: Select Item
        return (
          <div className="flex flex-col h-full bg-[#121214] text-white">
            <div className="p-2.5 bg-slate-950/40 text-[9px] font-bold text-center border-b border-slate-900">Melo Bouclé Sofa</div>
            <div className="flex-1 relative overflow-hidden bg-slate-950">
              <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&auto=format&fit=crop&q=60" className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent p-3 text-left">
                <h4 className="text-[10px] font-bold text-slate-100">Melo Bouclé Sofa</h4>
                <div className="text-[8px] text-amber-500 font-bold mt-0.5">$45/mo</div>
              </div>
            </div>
            <div className="p-2.5 bg-slate-950 border-t border-slate-900 shrink-0">
              <button className="w-full py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 text-[9px] font-bold rounded-lg shadow-md flex justify-center items-center gap-1 cursor-pointer">
                <Sparkles size={8} /> Customize with AI
              </button>
            </div>
          </div>
        )
      case 1: // Step 2: Describe Customization
        return (
          <div className="flex flex-col h-full bg-[#121214] text-white p-3 space-y-2.5">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">AI Customizer</div>
            <div className="aspect-[4/3] bg-slate-950 rounded-lg overflow-hidden border border-slate-800 shrink-0">
              <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&auto=format&fit=crop&q=60" className="w-full h-full object-cover opacity-60" />
            </div>
            <div className="space-y-1">
              <span className="text-[8px] text-slate-500 font-bold block uppercase">Generative Prompt</span>
              <div className="bg-slate-900 border border-amber-500/50 rounded-lg p-2.5 text-[9px] leading-relaxed text-slate-200 font-mono min-h-[50px] relative">
                sage green bouclé textured fabric, matte black iron legs<span className="animate-pulse">|</span>
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded text-[7px] font-bold font-mono">Sage Scandinavian</span>
              <span className="px-2 py-0.5 bg-slate-900 text-slate-500 border border-slate-850 rounded text-[7px] font-mono">Japandi Velvet</span>
            </div>
          </div>
        )
      case 2: // Step 3: AI Generates Concepts
        return (
          <div className="flex flex-col items-center justify-center h-full p-4 bg-slate-950 text-white text-center space-y-4">
            <div className="h-10 w-10 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center text-amber-500 animate-spin-slow">
              <Sparkles size={18} className="fill-current" />
            </div>
            <div className="space-y-1">
              <h3 className="text-[10px] font-bold text-slate-200">Veo Generating Concepts...</h3>
              <p className="text-[7px] text-amber-500 font-mono uppercase tracking-widest animate-pulse">Generating designs...</p>
            </div>
            <div className="w-32 bg-slate-900 border border-slate-850 h-1 rounded-full overflow-hidden relative">
              <div className="h-full bg-amber-500 w-[75%] rounded-full animate-pulse" />
            </div>
            <p className="text-[8px] text-slate-500 italic max-w-[140px] leading-normal">"Optimizing textures & lighting..."</p>
          </div>
        )
      case 3: // Step 4: Compare Options
        return (
          <div className="flex flex-col h-full bg-[#121214] text-white p-3 space-y-3">
            <div className="text-[9px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1"><Sparkles size={8} /> Generated Concepts</div>
            <div className="aspect-[4/3] bg-slate-950 rounded-lg overflow-hidden border border-amber-500 shadow-md shrink-0">
              <img src="https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=300&auto=format&fit=crop&q=60" className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-3 gap-1.5 shrink-0">
              <div className="aspect-[4/3] border border-amber-500 rounded overflow-hidden"><img src="https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=100" className="w-full h-full object-cover" /></div>
              <div className="aspect-[4/3] border border-slate-850 rounded overflow-hidden opacity-50"><img src="https://images.unsplash.com/photo-1540518614846-7eded433c457?w=100" className="w-full h-full object-cover" /></div>
              <div className="aspect-[4/3] border border-slate-850 rounded overflow-hidden opacity-50"><img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=100" className="w-full h-full object-cover" /></div>
            </div>
          </div>
        )
      case 4: // Step 5: Select Preferred Design
        return (
          <div className="flex flex-col h-full bg-[#121214] text-white">
            <div className="p-2.5 bg-slate-950/40 text-[9px] font-bold text-center border-b border-slate-900 flex justify-between items-center">
              <span>Concept Selected</span>
              <Bookmark size={10} className="fill-amber-500 text-amber-500" />
            </div>
            <div className="flex-1 relative overflow-hidden bg-slate-950">
              <img src="https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=300&auto=format&fit=crop&q=60" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-amber-500/80 text-slate-950 text-[7px] font-bold rounded">
                Sage Scandinavian Style
              </div>
            </div>
            <div className="p-2.5 bg-slate-950 border-t border-slate-900 shrink-0">
              <button className="w-full py-1.5 bg-slate-850 text-white text-[9px] font-bold rounded-lg flex justify-center items-center gap-1 cursor-pointer">
                Save & Continue to Checkout
              </button>
            </div>
          </div>
        )
      case 5: // Step 6: Rent or Purchase
        return (
          <div className="flex flex-col h-full bg-[#121214] text-white p-3 space-y-3">
            <div className="text-[9px] font-bold text-slate-200">Checkout Contract</div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1.5">
              <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Plan Selected</div>
              <div className="flex justify-between items-center text-[9px]">
                <span className="font-bold text-slate-300">12 Months Rent Plan</span>
                <span className="font-black text-amber-500">$45/mo</span>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1.5 text-[8px] text-slate-400">
              <div className="flex justify-between"><span>Monthly Rent</span><span className="text-slate-200">$45</span></div>
              <div className="flex justify-between"><span>Delivery Flat rate</span><span className="text-slate-200">$20</span></div>
              <div className="flex justify-between font-bold border-t border-slate-800 pt-1.5 text-slate-200">
                <span>First Month Total</span><span className="text-amber-500">$65</span>
              </div>
            </div>
            <button className="w-full py-2 bg-amber-500 text-slate-950 text-[9px] font-bold rounded-lg text-center mt-auto shadow-md cursor-pointer">
              Place Order & Track
            </button>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="my-14 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center max-w-5xl mx-auto select-none">
      {/* 6-step interactive workflow list */}
      <div className="lg:col-span-2 space-y-3.5">
        <h3 className="text-xs font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-4">6-Step AI Worklist</h3>
        
        <div className="space-y-2">
          {steps.map((s, idx) => {
            const isActive = activeStep === idx
            return (
              <div
                key={idx}
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "border rounded-[var(--radius-xl)] p-4 flex flex-col gap-2 cursor-pointer transition text-xs",
                  isActive 
                    ? "bg-[var(--bg-muted)]/40 border-[var(--color-brand-500)]/40 shadow animate-fade-in" 
                    : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--color-brand-500)]/20"
                )}
              >
                <div className="flex gap-4">
                  <div className={cn(
                    "h-6 w-6 rounded-full flex items-center justify-center shrink-0 font-bold",
                    isActive ? "bg-[var(--color-brand-500)] text-slate-950" : "bg-[var(--bg-muted)] text-[var(--fg-subtle)] border border-[var(--border)]"
                  )}>
                    0{idx + 1}
                  </div>
                  <div>
                    <h4 className={cn("font-bold text-xs mb-1", isActive ? "text-[var(--color-brand-400)]" : "text-[var(--fg)]")}>{s.title}</h4>
                    <p className="text-[var(--fg-muted)] leading-relaxed">{s.desc}</p>
                  </div>
                </div>

                {/* Inline Mobile Mockup */}
                {isActive && (
                  <div className="lg:hidden w-full flex justify-center mt-3.5 animate-fade-in">
                    <div className="bg-slate-900 border-2 border-slate-800 rounded-[28px] p-1.5 shadow-xl w-[200px]">
                      <div className="aspect-[9/16] bg-slate-950 rounded-[22px] overflow-hidden relative h-[300px] border border-slate-950">
                        {renderMockup(activeStep)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Visual Sticky phone mockup frame (Desktop only) */}
      <div className="hidden lg:flex justify-center lg:sticky lg:top-24">
        <div className="bg-slate-900 border-4 border-slate-800 rounded-[36px] p-2.5 shadow-2xl relative w-[240px]">
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-3 bg-slate-950 rounded-full border border-slate-800/80 z-20" />
          <div className="aspect-[9/16] bg-slate-950 rounded-[28px] overflow-hidden border border-slate-950 relative h-[380px]">
            {renderMockup(activeStep)}
          </div>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 5. STRATEGY CARDS
// ==========================================
export function FurnitStrategy() {
  const cards = [
    {
      title: 'Business Goal',
      metric: 'Reduce returns & raise LTV',
      desc: 'Lower warehouse return management overhead by eliminating custom color misjudgments. Extend user session times through immersive customization loops.'
    },
    {
      title: 'User Goal',
      metric: 'Bespoke design, zero risk',
      desc: 'Visualize personalized furniture matching unique room scales and styles. Avoid long-term purchasing commitments by utilizing flexible rental sub plans.'
    },
    {
      title: 'AI Opportunity',
      metric: 'Generative custom textures',
      desc: 'Bridge 3D scale tracking with diffusion prompt models to produce photo-realistic textures and color overlays instantly on spatial layouts.'
    },
    {
      title: 'Success Metrics',
      metric: '35% Return rate drop',
      desc: 'Track metrics: cart completion velocity, return ratios, custom render sharing frequency, and 12-month rental subscription retention rates.'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-10 select-none">
      {cards.map((c) => (
        <div key={c.title} className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-5 hover:border-[var(--color-brand-500)]/30 transition-all duration-300 hover:-translate-y-1">
          <span className="text-[9px] font-bold text-[var(--fg-subtle)] uppercase tracking-wider block mb-1">{c.title}</span>
          <div className="text-sm font-black text-[var(--color-brand-400)] mt-0.5">{c.metric}</div>
          <p className="text-[10px] text-[var(--fg-muted)] mt-2 leading-relaxed">{c.desc}</p>
        </div>
      ))}
    </div>
  )
}

// ==========================================
// 6. RESEARCH SUMMARY ACCORDION
// ==========================================
export function FurnitResearchSummary() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const items = [
    {
      title: 'Research Insights',
      content: 'The single greatest psychological barrier to online furniture purchasing is a lack of "visual confidence". Users prioritize confirmation of scale fit, color matches, and style layouts over promotional discounts or membership perks.'
    },
    {
      title: 'Pain Points',
      content: 'Common friction points include manual dimension measuring errors, mismatched lighting profiles, and the extreme physical effort and logistical stress required to return heavy furniture items.'
    },
    {
      title: 'Competitor Analysis',
      content: 'Existing AR solutions focus strictly on static 3D model placements. They fail to offer real-time customizable renders, leaving users unable to visualize personalized fabric and material options.'
    },
    {
      title: 'Survey Findings',
      content: 'Out of 86 survey respondents, 72% reported difficulty imagining how furniture fits their existing room decors, and 64% expressed dimension size anxiety.'
    },
    {
      title: 'Interview Findings',
      content: 'Detailed interviews with 12 participants revealed that lighting mismatches between digital renders and physical room locations are a primary driver of returns.'
    }
  ]

  const handleToggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <div className="space-y-4 my-10 select-none max-w-3xl mx-auto">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx
        return (
          <div 
            key={idx} 
            className={cn(
              "border rounded-[var(--radius-xl)] overflow-hidden transition-all duration-300",
              isOpen 
                ? "bg-[var(--bg-muted)]/40 border-[var(--color-brand-500)]/40 shadow-lg" 
                : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--color-brand-500)]/40"
            )}
          >
            <button
              onClick={() => handleToggle(idx)}
              className="w-full flex items-center justify-between p-5 text-left cursor-pointer"
            >
              <span className="text-xs font-bold text-[var(--fg)]">{item.title}</span>
              <span className="text-[var(--fg-muted)]">
                {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </span>
            </button>

            {isOpen && (
              <div className="px-5 pb-5 pt-1 border-t border-[var(--border)]/40 text-xs text-[var(--fg-muted)] leading-relaxed">
                {item.content}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ==========================================
// 7. USER PERSONAS
// ==========================================
export function FurnitPersonas() {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0)

  const personas = [
    {
      name: 'Sarah Jenkins',
      role: 'Urban Renter',
      avatar: '🛋️',
      goals: ['Rent unique pieces for short leases', 'Visualize style layouts on mobile', 'Easy return setup if leasing ends'],
      pains: ['Leased apartments limit wall updates', 'Standard styles are repetitive'],
      motivations: ['Style flexibility', 'Zero shipping struggle'],
      tasks: ['Save customizations', 'Track deliveries'],
      extra: 'Sarah moves leases every 12 months. She values lightweight spatial planning and customizable templates.'
    },
    {
      name: 'Dr. Arthur Pendelton',
      role: 'Design Conscious Buyer',
      avatar: '📐',
      goals: ['Verify color accuracy before purchase', 'Select specific natural fabrics', 'Customize leg materials'],
      pains: ['High-end custom studios require weeks to quote', 'Size dimension worries'],
      motivations: ['Aesthetic perfection', 'Dimension confidence'],
      tasks: ['Test customization options', 'Sign-off QA validations'],
      extra: 'Arthur plans layouts for home purchases. He requires highly detailed modular specifications and render comparisons.'
    }
  ]

  const handleToggle = (idx: number) => {
    setExpandedIdx(expandedIdx === idx ? null : idx)
  }

  return (
    <div className="space-y-4 my-10 select-none max-w-3xl mx-auto text-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {personas.map((p, idx) => {
          const isExpanded = expandedIdx === idx
          return (
            <div
              key={p.name}
              onClick={() => handleToggle(idx)}
              className={cn(
                "border rounded-[var(--radius-xl)] p-5 cursor-pointer transition-all duration-300 flex flex-col justify-between select-none",
                isExpanded 
                  ? "bg-[var(--bg-muted)]/40 border-[var(--color-brand-500)]/50 shadow-lg" 
                  : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--color-brand-500)]/40"
              )}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">{p.avatar}</span>
                <div>
                  <h4 className="font-bold text-[var(--fg)] leading-tight">{p.name}</h4>
                  <span className="text-[9px] uppercase tracking-wider text-[var(--fg-subtle)] font-semibold">{p.role}</span>
                </div>
              </div>
              
              {isExpanded ? (
                <div className="mt-4 pt-4 border-t border-[var(--border)]/40 space-y-3.5">
                  <div>
                    <span className="text-[var(--color-brand-400)] font-semibold tracking-wider uppercase text-[9px] block mb-1">Goals</span>
                    <ul className="list-disc list-inside space-y-0.5 text-[var(--fg-muted)]">
                      {p.goals.map((g, i) => <li key={i}>{g}</li>)}
                    </ul>
                  </div>
                  <div>
                    <span className="text-rose-400 font-semibold tracking-wider uppercase text-[9px] block mb-1">Pain Points</span>
                    <ul className="list-disc list-inside space-y-0.5 text-[var(--fg-muted)]">
                      {p.pains.map((pa, i) => <li key={i}>{pa}</li>)}
                    </ul>
                  </div>
                  <div>
                    <span className="text-purple-400 font-semibold tracking-wider uppercase text-[9px] block mb-1">Motivations</span>
                    <p className="text-[var(--fg-muted)] leading-relaxed">{p.motivations.join(', ')}</p>
                  </div>
                  <div>
                    <span className="text-emerald-400 font-semibold tracking-wider uppercase text-[9px] block mb-1">Primary Tasks</span>
                    <p className="text-[var(--fg-muted)] leading-relaxed">{p.tasks.join(', ')}</p>
                  </div>
                  <div className="bg-[var(--bg-muted)]/50 p-2.5 rounded-lg border border-[var(--border)] text-[10px] text-[var(--fg-muted)] italic">
                    {p.extra}
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-[10px] text-[var(--fg-subtle)] italic">
                  Click to expand details
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ==========================================
// 8. USER JOURNEY
// ==========================================
export function FurnitJourney() {
  const steps = [
    {
      stage: 'Inspiration Search',
      action: 'Browse design sites, pin styles.',
      emotion: 'Excited',
      pain: 'Items on Pinterest are hard to source locally.',
      opp: 'Auto-detect pinned designs to find matching templates.'
    },
    {
      stage: 'Size Checking',
      action: 'Measure wall widths with tape.',
      emotion: 'Anxious',
      pain: 'Hard to read dimension fits accurately.',
      opp: 'Implement AR mobile layout boundary scanning.'
    },
    {
      stage: 'Customizing Fabric',
      action: 'Explore local upholstery samples.',
      emotion: 'Frustrated',
      pain: 'Custom configurations require custom quotes.',
      opp: 'AI customizer generates fabric overlays in seconds.'
    },
    {
      stage: 'Cart Commitment',
      action: 'Compare prices and check out.',
      emotion: 'Hesitant',
      pain: 'Worries about shipping costs & return logistics.',
      opp: 'Include flexible monthly renting options.'
    },
    {
      stage: 'Delivery Tracking',
      action: 'Coordinate arrival times.',
      emotion: 'Relieved',
      pain: 'Broad delivery slots keep users waiting all day.',
      opp: 'Expose live driver tracking ETA maps.'
    }
  ]

  return (
    <div className="w-full my-12 overflow-x-auto pb-4 select-none">
      <div className="flex gap-5 min-w-[900px] items-stretch">
        {steps.map((s, idx) => (
          <Fragment key={s.stage}>
            <div className="flex-1 bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-5 flex flex-col justify-between hover:border-[var(--color-brand-500)]/30 transition hover:-translate-y-1">
              <div>
                <span className="text-[10px] font-bold text-[var(--fg-subtle)] font-mono">Stage 0{idx + 1}</span>
                <h4 className="text-xs font-bold text-[var(--fg)] mt-1 mb-3">{s.stage}</h4>
                
                <div className="space-y-2 text-[10px]">
                  <div>
                    <span className="text-[var(--color-brand-400)] font-bold tracking-wider uppercase text-[8px] block">Action</span>
                    <p className="text-[var(--fg-muted)] leading-snug">{s.action}</p>
                  </div>
                  <div>
                    <span className="text-purple-400 font-bold tracking-wider uppercase text-[8px] block">Emotion</span>
                    <p className="text-[var(--fg-muted)] leading-snug">{s.emotion}</p>
                  </div>
                  <div>
                    <span className="text-rose-400 font-bold tracking-wider uppercase text-[8px] block">Pain Point</span>
                    <p className="text-[var(--fg-muted)] leading-snug">{s.pain}</p>
                  </div>
                  <div>
                    <span className="text-emerald-400 font-bold tracking-wider uppercase text-[8px] block">Opportunity</span>
                    <p className="text-[var(--fg-muted)] leading-snug">{s.opp}</p>
                  </div>
                </div>
              </div>
            </div>
            {idx < steps.length - 1 && (
              <div className="flex items-center text-[var(--border)] animate-pulse">
                <ArrowRight size={14} />
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  )
}

// ==========================================
// 9. INTERACTIVE SVG FLOW WITH ZOOM/PAN
// ==========================================
export function FurnitFlow() {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const isDragging = useRef(false)
  const dragStart = useRef({ x: 0, y: 0 })

  const nodesInfo: Record<string, { title: string; desc: string }> = {
    discover: { title: 'Discover & Browse', desc: 'User starts in the Catalog, filtering sofas by style (Living Room, Workspace).' },
    arScan: { title: 'AR Spatial Scan', desc: 'Snap room dimensions and depth fields to set layout markers.' },
    promptInput: { title: 'Prompt Customization', desc: 'Describe custom colors (e.g. Sage Scandinavian) in customizer text area.' },
    aiRender: { title: 'Veo Generation', desc: 'AI synthesizes custom materials and overlays renders on the product mesh.' },
    cartSelection: { title: 'Pricing Selection', desc: 'Toggle terms (rent vs buy) and select monthly plan options.' },
    checkoutFlow: { title: 'Secure Checkout', desc: 'Verify shipping details, flat delivery pricing, and place order.' },
    dispatchTracking: { title: 'Dispatch & Assembly', desc: 'Track driver delivery trucks live with exact ETA coordinate updates.' }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    })
  }

  const handleMouseUp = () => {
    isDragging.current = false
  }

  return (
    <div className="w-full my-12 bg-[var(--bg-muted)]/20 border border-[var(--border)] rounded-[var(--radius-xl)] p-6 select-none relative overflow-hidden">
      {/* Zoom / Pan Controls */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="p-1.5 bg-[var(--bg)] border border-[var(--border)] rounded hover:border-[var(--color-brand-500)]/40 text-[var(--fg-muted)] cursor-pointer" title="Zoom In">
          <ZoomIn size={14} />
        </button>
        <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-1.5 bg-[var(--bg)] border border-[var(--border)] rounded hover:border-[var(--color-brand-500)]/40 text-[var(--fg-muted)] cursor-pointer" title="Zoom Out">
          <ZoomOut size={14} />
        </button>
        <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }) }} className="p-1.5 bg-[var(--bg)] border border-[var(--border)] rounded hover:border-[var(--color-brand-500)]/40 text-[var(--fg-muted)] cursor-pointer" title="Reset Zoom">
          <RotateCcw size={14} />
        </button>
      </div>

      <div 
        className="h-80 w-full overflow-hidden relative cursor-grab active:cursor-grabbing border border-[var(--border)] rounded-[var(--radius-xl)] bg-[var(--bg)]"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div 
          className="absolute origin-center transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            left: 'calc(50% - 200px)',
            top: 'calc(50% - 130px)',
            width: '400px',
            height: '260px'
          }}
        >
          <svg className="w-full h-full text-slate-800 font-mono text-[8px]" viewBox="0 0 400 260" fill="none">
            {/* Connection lines */}
            <path d="M50,45 L150,45 M150,45 L150,110 M150,110 L50,110 M50,110 L50,175 M50,175 L150,175 M150,175 L280,175" stroke="var(--color-brand-500)" strokeWidth="1" strokeDasharray="3,3" />

            {/* Discover */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('discover')}>
              <rect x="10" y="30" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'discover' ? '#d97706' : '#1e293b'} strokeWidth="1.5" />
              <text x="50" y="47" textAnchor="middle" fill="#f8fafc" fontWeight="bold">01. Discover</text>
            </g>

            {/* AR Scan */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('arScan')}>
              <rect x="110" y="30" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'arScan' ? '#d97706' : '#1e293b'} strokeWidth="1.5" />
              <text x="150" y="47" textAnchor="middle" fill="#f8fafc" fontWeight="bold">02. Spatial Scan</text>
            </g>

            {/* Prompt customization */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('promptInput')}>
              <rect x="110" y="95" width="80" height="30" rx="6" fill="#451a03" stroke={selectedNode === 'promptInput' ? '#f59e0b' : '#9a3412'} strokeWidth="1.5" />
              <text x="150" y="112" textAnchor="middle" fill="#fef3c7" fontWeight="bold">03. AI Prompt</text>
            </g>

            {/* Veo generator */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('aiRender')}>
              <rect x="10" y="95" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'aiRender' ? '#d97706' : '#1e293b'} strokeWidth="1.5" />
              <text x="50" y="112" textAnchor="middle" fill="#f8fafc" fontWeight="bold">04. AI Render</text>
            </g>

            {/* Cart pricing selection */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('cartSelection')}>
              <rect x="10" y="160" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'cartSelection' ? '#d97706' : '#1e293b'} strokeWidth="1.5" />
              <text x="50" y="177" textAnchor="middle" fill="#f8fafc" fontWeight="bold">05. Rental Plans</text>
            </g>

            {/* Secure checkout */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('checkoutFlow')}>
              <rect x="110" y="160" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'checkoutFlow' ? '#d97706' : '#1e293b'} strokeWidth="1.5" />
              <text x="150" y="177" textAnchor="middle" fill="#f8fafc" fontWeight="bold">06. Checkout</text>
            </g>

            {/* Dispatch and tracking */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('dispatchTracking')}>
              <rect x="240" y="160" width="80" height="30" rx="6" fill="#064e3b" stroke={selectedNode === 'dispatchTracking' ? '#10b981' : '#047857'} strokeWidth="1.5" />
              <text x="280" y="177" textAnchor="middle" fill="#ecfdf5" fontWeight="bold">07. Live Map</text>
            </g>
          </svg>
        </div>
      </div>

      {/* Details Box */}
      <div className="bg-[var(--bg-muted)]/50 border border-[var(--border)] rounded-xl p-4 min-h-[70px] text-xs">
        {selectedNode ? (
          <div>
            <h4 className="font-bold text-[var(--color-brand-400)] mb-0.5">{nodesInfo[selectedNode].title}</h4>
            <p className="text-[var(--fg-muted)] leading-relaxed">{nodesInfo[selectedNode].desc}</p>
          </div>
        ) : (
          <div className="text-[var(--fg-subtle)] italic text-center py-2 flex items-center justify-center gap-1.5">
            <HelpCircle size={14} />
            <span>Click any node in the flowchart above to review detailed user flows.</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ==========================================
// 10. INFORMATION ARCHITECTURE
// ==========================================
export function FurnitIA() {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    root: true,
    catalog: true,
    details: true,
    checkout: false,
    profile: false
  })

  const toggleNode = (node: string) => {
    setExpandedNodes(prev => ({ ...prev, [node]: !prev[node] }))
  }

  const renderNodeHeader = (id: string, label: string, isLeaf = false) => {
    const isExpanded = expandedNodes[id]
    return (
      <div 
        onClick={() => !isLeaf && toggleNode(id)}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-all w-fit cursor-pointer",
          isLeaf 
            ? "bg-[var(--bg-muted)]/30 border border-transparent text-[var(--fg-subtle)]" 
            : "bg-[var(--bg-muted)]/50 border border-[var(--border)] text-[var(--fg)] hover:border-[var(--color-brand-500)]/40"
        )}
      >
        {!isLeaf && (
          <span>{isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</span>
        )}
        <span>{label}</span>
      </div>
    )
  }

  return (
    <div className="my-10 bg-[var(--bg-muted)]/20 border border-[var(--border)] rounded-[var(--radius-xl)] p-6 select-none font-mono max-w-xl mx-auto">
      <div className="space-y-4">
        {renderNodeHeader('root', 'FurnIT Mobile Application')}
        
        {expandedNodes.root && (
          <div className="pl-6 border-l border-[var(--border)] space-y-4 pt-2">
            {/* Catalog */}
            <div>
              {renderNodeHeader('catalog', '├── Home Catalog')}
              {expandedNodes.catalog && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('cat_search', '├── Live search textfield', true)}
                  {renderNodeHeader('cat_chips', '├── Style categories chips', true)}
                  {renderNodeHeader('cat_prod', '└── Featured items cards list', true)}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div>
              {renderNodeHeader('details', '├── Product Details')}
              {expandedNodes.details && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('det_ar', '├── AR spatial camera viewport', true)}
                  {renderNodeHeader('det_ai', '├── AI Customizer Canvas prompt input', true)}
                  {renderNodeHeader('det_concepts', '└── Renders Concept toggle selectors', true)}
                </div>
              )}
            </div>

            {/* Checkout */}
            <div>
              {renderNodeHeader('checkout', '├── Checkout & Plans')}
              {expandedNodes.checkout && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('chk_plans', '├── 3/6/12 Month rental plan selection', true)}
                  {renderNodeHeader('chk_shipping', '└── Delivery address verification', true)}
                </div>
              )}
            </div>

            {/* Profile */}
            <div>
              {renderNodeHeader('profile', '└── User Profile Account')}
              {expandedNodes.profile && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('pro_saved', '├── Saved AI designs list', true)}
                  {renderNodeHeader('pro_track', '└── Live delivery coordinate ETA map', true)}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ==========================================
// 11. WIREFRAME EVOLUTION PROGRESSION
// ==========================================
export function FurnitWireframes() {
  const steps = [
    {
      title: 'Low Fidelity',
      desc: 'Rough sketches mapping catalog tiles, AR camera viewport buttons, and basic prompts text fields.',
      label: 'Paper Mock'
    },
    {
      title: 'Mid Fidelity',
      desc: 'Borders and boxes defining layout grid metrics, modal dialogue validations, and rental plans details.',
      label: 'Digital Draft'
    },
    {
      title: 'High Fidelity',
      desc: 'Integrating real furniture images, styling presets, loader overlays, and secure checkout forms.',
      label: 'Interactive UI'
    },
    {
      title: 'Final Interface',
      desc: 'Veo-driven AI customizer results, edge-to-edge full screen animations, and dark design system tokens.',
      label: 'Production ready'
    }
  ]

  return (
    <div className="w-full my-12 overflow-x-auto pb-4 select-none">
      <div className="flex gap-4 min-w-[900px] items-stretch">
        {steps.map((s, idx) => (
          <Fragment key={s.title}>
            <div className="flex-1 bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-5 flex flex-col justify-between hover:border-[var(--color-brand-500)]/40 transition hover:-translate-y-1">
              <div>
                <span className="text-[9px] font-bold text-[var(--color-brand-400)] font-mono block mb-1 uppercase tracking-widest">{s.label}</span>
                <h4 className="text-xs font-bold text-[var(--fg)] mt-1 mb-2">{s.title}</h4>
                <p className="text-[10px] text-[var(--fg-muted)] leading-relaxed">{s.desc}</p>
              </div>
            </div>
            {idx < steps.length - 1 && (
              <div className="flex items-center text-[var(--border)] animate-bounce-slow">
                <ArrowDown size={14} className="-rotate-90" />
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  )
}

// ==========================================
// 12. TABBED DESIGN SYSTEM SHOWCASE
// ==========================================
export function FurnitDesignSystem() {
  const [activeDsTab, setActiveDsTab] = useState<'foundations' | 'components' | 'patterns'>('foundations')
  const [showModal, setShowModal] = useState(false)

  return (
    <div className="my-12 bg-[var(--bg-muted)]/20 border border-[var(--border)] rounded-[var(--radius-xl)] p-6 select-none relative max-w-4xl mx-auto">
      {/* Tab select bar */}
      <div className="flex bg-[var(--bg)] p-0.5 rounded-xl border border-[var(--border)] mb-6 max-w-sm">
        {['Foundations', 'Components', 'Patterns'].map((tab) => {
          const tabKey = tab.toLowerCase() as any
          return (
            <button
              key={tab}
              onClick={() => setActiveDsTab(tabKey)}
              className={cn(
                "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center",
                activeDsTab === tabKey ? "bg-[var(--color-brand-500)] text-white shadow" : "text-[var(--fg-subtle)] hover:text-[var(--fg)]"
              )}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {/* Tab Contents */}
      {activeDsTab === 'foundations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--fg-muted)]">
          <div>
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">01. Colors Spec</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Amber Glow', hex: '#d97706', bg: 'bg-amber-600' },
                { name: 'Nordic Charcoal', hex: '#121214', bg: 'bg-slate-900' },
                { name: 'Warm Cream', hex: '#fdfbf7', bg: 'bg-orange-50' },
                { name: 'Emerald Velvet', hex: '#047857', bg: 'bg-emerald-700' }
              ].map((c) => (
                <div key={c.name} className="bg-[var(--bg-muted)]/40 p-2.5 border border-[var(--border)]/60 rounded-lg space-y-1.5">
                  <div className={cn("h-6 w-full rounded shadow-inner", c.bg)} />
                  <div>
                    <div className="font-bold text-[var(--fg)] text-[10px] truncate">{c.name}</div>
                    <div className="text-[9px] text-[var(--fg-subtle)] font-mono">{c.hex}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-2">02. Typography Tokens</h4>
              <div className="bg-[var(--bg-muted)]/40 p-3.5 border border-[var(--border)]/60 rounded-xl space-y-2.5">
                <div>
                  <span className="text-[8px] font-mono text-[var(--fg-subtle)]">App / Headline Bold</span>
                  <div className="text-sm font-bold text-[var(--fg)]">Melo Bouclé Sofa</div>
                </div>
                <div>
                  <span className="text-[8px] font-mono text-[var(--fg-subtle)]">App / Body Regular</span>
                  <div className="text-[var(--fg-muted)] leading-normal">Describe custom materials color styles...</div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-2">03. Spacing Grid</h4>
              <div className="flex items-center gap-3 bg-[var(--bg-muted)]/40 p-3.5 border border-[var(--border)]/60 rounded-xl">
                <div className="h-4 w-4 bg-[var(--color-brand-500)] rounded flex items-center justify-center text-[8px] font-bold text-white">4</div>
                <div className="h-8 w-8 bg-[var(--color-brand-500)] rounded flex items-center justify-center text-[8px] font-bold text-white">8</div>
                <div className="h-12 w-12 bg-[var(--color-brand-500)] rounded flex items-center justify-center text-[8px] font-bold text-white">12</div>
                <span className="text-[10px] text-[var(--fg-subtle)]">Mobile-first app layout spaced on strict 4dp offsets.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeDsTab === 'components' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--fg-muted)]">
          <div>
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">01. Forms & Inputs</h4>
            <div className="space-y-3 bg-[var(--bg-muted)]/40 p-4 border border-[var(--border)] rounded-xl">
              <input type="text" placeholder="Custom velvet prompt..." className="w-full bg-[var(--bg)] border border-amber-500/60 rounded-lg px-3 py-1.5 text-[11px] text-slate-300 focus:outline-none" />
              <select className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-[11px] text-slate-400 focus:outline-none">
                <option>Select custom style preset...</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-2">02. Buttons & Badges</h4>
              <div className="flex flex-wrap gap-2.5 bg-[var(--bg-muted)]/40 p-3.5 border border-[var(--border)] rounded-xl">
                <button className="px-3 py-1 bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white rounded text-[10px] font-bold cursor-pointer">AI Render</button>
                <button className="px-3 py-1 bg-[var(--bg)] hover:bg-[var(--bg-muted)] text-[var(--fg)] border border-[var(--border)] rounded text-[10px] font-bold cursor-pointer font-semibold">Discard</button>
                <span className="px-2.5 py-1 text-[9px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full">AI Custom</span>
                <span className="px-2.5 py-1 text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">Rent Active</span>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-2">03. Overlays</h4>
              <div className="bg-[var(--bg-muted)]/40 p-3.5 border border-[var(--border)] rounded-xl flex items-center justify-between">
                <span className="text-[10px] text-[var(--fg-subtle)]">Rental contract popup dialog:</span>
                <button 
                  onClick={() => setShowModal(true)}
                  className="px-3.5 py-1.5 bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white rounded-lg text-[10px] font-bold cursor-pointer"
                >
                  Verify Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeDsTab === 'patterns' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--fg-muted)]">
          <div>
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">01. Search Filter Blocks</h4>
            <div className="bg-[var(--bg-muted)]/40 p-4 border border-[var(--border)] rounded-xl space-y-3.5">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" defaultValue="Sofa" className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg pl-8 pr-3 py-1 text-[10px] text-slate-300 focus:outline-none" />
              </div>
              <div className="flex gap-1.5 bg-[var(--bg)] p-0.5 rounded-lg border border-[var(--border)] w-fit">
                <span className="px-2 py-0.5 bg-amber-500 text-slate-950 text-[9px] font-bold rounded">All</span>
                <span className="px-2 py-0.5 text-slate-500 text-[9px] font-semibold">Living</span>
                <span className="px-2 py-0.5 text-slate-500 text-[9px] font-semibold">Bedroom</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">02. Design Items Lists</h4>
            <div className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-xl overflow-hidden shadow-inner">
              <table className="w-full text-left text-[10px] border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-slate-500 border-b border-[var(--border)]">
                    <th className="p-2.5">Design Name</th>
                    <th className="p-2.5">Style</th>
                    <th className="p-2.5 text-right">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--border)]/50 hover:bg-[var(--bg-muted)]/40">
                    <td className="p-2.5 font-bold text-slate-300">Custom Melo</td>
                    <td className="p-2.5 text-amber-500">Terracotta</td>
                    <td className="p-2.5 text-right text-slate-500">Edit</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dialog Popup */}
      {showModal && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 rounded-[var(--radius-xl)]">
          <div className="bg-white text-slate-800 border border-slate-200 rounded-xl p-5 max-w-sm w-full shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Info size={14} className="text-amber-600" />
                Confirm Rental Subscription
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed mb-4">
              You are selecting the 12-month rental plan contract ($45/mo) with automated flat rate shipping. Do you wish to sign?
            </p>
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded text-[10px] font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 rounded text-[10px] font-bold text-white cursor-pointer"
              >
                Sign Contract
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ==========================================
// 13. FINAL DESIGN MOCKUPS CAROUSEL
// ==========================================
export function FurnitFinalDesign() {
  const [activeSlide, setActiveSlide] = useState(0)

  const slides = [
    { title: '01. Home & Customizer Entry', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60' },
    { title: '02. Prompt Editor Canvas', image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500&auto=format&fit=crop&q=60' },
    { title: '03. Veo Generation Processing', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=60' },
    { title: '04. Concepts Comparison view', image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=500&auto=format&fit=crop&q=60' },
    { title: '05. Rental Plan Checkout Form', image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=500&auto=format&fit=crop&q=60' },
    { title: '06. Live Driver Delivery Map', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=500&auto=format&fit=crop&q=60' }
  ]

  const handleNext = () => {
    setActiveSlide(prev => (prev === slides.length - 1 ? 0 : prev + 1))
  }

  const handlePrev = () => {
    setActiveSlide(prev => (prev === 0 ? slides.length - 1 : prev - 1))
  }

  return (
    <div className="w-full my-12 max-w-md mx-auto select-none space-y-4">
      {/* Mockup Frame */}
      <div className="bg-slate-900 border-4 border-slate-800 rounded-[38px] p-2.5 shadow-2xl relative w-full max-w-[280px] mx-auto">
        <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-12 h-3 bg-slate-950 rounded-full border border-slate-850 z-20" />
        <div className="aspect-[9/16] bg-slate-950 rounded-[28px] overflow-hidden relative h-[440px]">
          <img src={slides[activeSlide].image} alt="High fidelity mockup" className="w-full h-full object-cover animate-fade-in" />
          <div className="absolute inset-x-0 bottom-0 bg-slate-950/90 border-t border-slate-900 p-3 flex justify-between items-center text-xs text-slate-300">
            <span className="font-bold text-[10px]">{slides[activeSlide].title}</span>
            <span className="text-[9px] text-slate-500 font-mono">{activeSlide + 1} / {slides.length}</span>
          </div>
        </div>
      </div>

      {/* Prev / Next controls */}
      <div className="flex justify-between items-center max-w-[280px] mx-auto pt-2">
        <button 
          onClick={handlePrev}
          className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition active:scale-95 cursor-pointer"
        >
          Prev
        </button>
        <div className="flex gap-1">
          {slides.map((_, idx) => (
            <span 
              key={idx} 
              className={cn("h-1.5 w-1.5 rounded-full transition-all", activeSlide === idx ? "bg-amber-500 w-3.5" : "bg-slate-800")}
            />
          ))}
        </div>
        <button 
          onClick={handleNext}
          className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition active:scale-95 cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  )
}

// ==========================================
// 14. REFLECTION LEARNING CARDS
// ==========================================
export function FurnitReflection() {
  const cards = [
    {
      title: 'Designing AI interactions users can trust',
      desc: 'Users feel anxious when AI generates results blindly. Creating a structured prompt template interface with real-time micro-loaders built confidence and prevented cart abandons.'
    },
    {
      title: 'Balancing customization with simplicity',
      desc: 'Endless customization sliders cause choice fatigue. Exposing 4 predefined high-quality style tags alongside the manual prompt input gave the perfect balance of ease and creative control.'
    },
    {
      title: 'Building confidence before renting furniture',
      desc: 'Renting is an investment. Offering realistic, material-accurate generated previews directly side-by-side with dimensional calibrations eliminated uncertainty and lowered return expectations.'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-10 max-w-5xl mx-auto select-none">
      {cards.map((c, idx) => (
        <div key={idx} className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-5 hover:border-[var(--color-brand-500)]/30 transition-all duration-300 hover:-translate-y-1">
          <h4 className="font-bold text-xs text-[var(--color-brand-400)] mb-2 leading-snug">{c.title}</h4>
          <p className="text-[10px] text-[var(--fg-muted)] leading-relaxed">{c.desc}</p>
        </div>
      ))}
    </div>
  )
}

// ==========================================
// 15. EXPECTED PRODUCT IMPACT
// ==========================================
export function FurnitImpact() {
  const outcomes = [
    { title: 'Purchase Confidence Increase', val: '+45%', desc: 'Bespoke high-fidelity renders reduce buyers dimension and matching anxiety prior to order checkout.' },
    { title: 'Return Rate Reduction', val: '-40%', desc: 'Realistic material visualizations eliminate mismatch surprises, directly cutting down logistics return operations.' },
    { title: 'Personalization Frequency', val: '68% Use Rate', desc: 'Recruiters and users actively leverage customization prompts to build unique models.' },
    { title: 'Checkout Conversion', val: '+25%', desc: 'Integrating rental plan options side-by-side with customizable previews accelerates purchase conversion.' }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-10 select-none">
      {outcomes.map((o) => (
        <div key={o.title} className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-5 hover:border-[var(--color-brand-500)]/30 transition hover:-translate-y-1">
          <span className="text-[9px] font-bold text-[var(--fg-subtle)] uppercase tracking-wider block mb-1">{o.title}</span>
          <div className="text-xl font-black text-[var(--color-brand-400)] mt-0.5">{o.val}</div>
          <p className="text-[10px] text-[var(--fg-muted)] mt-2 leading-relaxed">{o.desc}</p>
        </div>
      ))}
    </div>
  )
}

// ==========================================
// 16. LOCK-ICON NDA NOTICE CARD
// ==========================================
export function FurnitNDANotice() {
  return (
    <div className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-6 shadow-xl max-w-3xl mx-auto flex items-start gap-4 select-none my-12">
      <div className="h-10 w-10 bg-[var(--bg-muted)] rounded-xl flex items-center justify-center text-[var(--color-brand-500)] shrink-0 border border-[var(--border)]/60 shadow">
        <Lock size={18} className="animate-pulse" />
      </div>
      <div>
        <h4 className="text-xs font-bold text-[var(--fg)] uppercase tracking-widest mb-1.5">Confidentiality Notice</h4>
        <p className="text-[11px] text-[var(--fg-muted)] leading-relaxed">
          This project was completed under a Non-Disclosure Agreement (NDA). The prototype and interface visuals presented in this portfolio are original conceptual recreations created specifically to demonstrate my design process, UX thinking, workflow improvements, and product strategy. They do not replicate proprietary interfaces, business logic, workflows, or confidential client assets.
        </p>
      </div>
    </div>
  )
}

// ==========================================
// 17. STICKY PROTOTYPE LAUNCHER (SCROLL)
// ==========================================
export function FurnitStickyCTA() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 600) {
        setVisible(true)
      } else {
        setVisible(false)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleScrollToPrototype = () => {
    const el = document.getElementById('furnit-prototype-container')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-6 right-6 z-[999] select-none animate-fade-in">
      <button
        onClick={handleScrollToPrototype}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white shadow-xl shadow-[var(--color-brand-500)]/20 active:scale-95 transition-all cursor-pointer border border-[var(--color-brand-500)]/20 hover:scale-105"
      >
        <Play size={12} className="fill-current" />
        Interactive Sandbox
      </button>
    </div>
  )
}

// ==========================================
// 18. CUSTOM REDESIGNED HERO SECTION
// ==========================================
export function FurnitHero() {
  const handleScrollToPrototype = () => {
    const el = document.getElementById('furnit-prototype-container')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleScrollToContent = () => {
    const el = document.getElementById('overview')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative py-12 md:py-24 overflow-hidden border-b border-[var(--border)] select-none">
      {/* Decorative side glow */}
      <div
        aria-hidden
        className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.06] blur-[120px]"
        style={{ background: 'var(--color-brand-500)' }}
      />
      
      <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left Content */}
        <div className="md:col-span-7 space-y-6 text-left">
          <span className="text-[10px] font-bold text-[var(--color-brand-500)] uppercase tracking-widest block">AI Product Design</span>
          
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">
            Rent. Customize.<br />
            <span className="text-[var(--color-brand-400)]">Make It Yours.</span>
          </h1>
          
          <p className="text-sm md:text-base text-[var(--fg-muted)] leading-relaxed max-w-xl">
            FurnIT combines furniture rental with AI-powered customization, allowing users to visualize personalized furniture before renting or purchasing.
          </p>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 pt-2">
            {[
              'AI Personalization',
              'Furniture Rental',
              'Mobile Experience',
              'Product Design'
            ].map((badge) => (
              <span 
                key={badge} 
                className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded bg-[var(--bg-muted)] border border-[var(--border)]/60 text-[var(--fg-muted)]"
              >
                {badge}
              </span>
            ))}
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-3.5 pt-4">
            <button
              onClick={handleScrollToPrototype}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white shadow-lg shadow-[var(--color-brand-500)]/20 active:scale-95 transition-all cursor-pointer border border-[var(--color-brand-500)]/20 hover:scale-[1.02]"
            >
              <Play size={12} className="fill-current" />
              View Interactive Prototype
            </button>
            
            <button
              onClick={handleScrollToContent}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 shadow-md active:scale-95 transition-all cursor-pointer hover:scale-[1.02]"
            >
              Read Case Study
            </button>
          </div>
        </div>

        {/* Right Phone Mockup - Visual Focus */}
        <div className="md:col-span-5 flex justify-center">
          <div className="relative bg-slate-900 p-2.5 rounded-[36px] border-4 border-slate-800 shadow-2xl w-[210px] transform hover:scale-[1.033] transition-transform duration-500">
            {/* Speaker bar */}
            <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-8 h-2.5 bg-slate-950 rounded-full border border-slate-800/80 z-20" />
            
            {/* Phone Screen Mockup showing Customization Feature */}
            <div className="aspect-[9/16] bg-slate-950 rounded-[28px] overflow-hidden border border-slate-950 relative h-[340px]">
              <img 
                src="https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400&auto=format&fit=crop&q=60" 
                alt="AI Customization Screen Mockup" 
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-3 text-left">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 text-[7px] font-bold text-amber-400 uppercase bg-amber-500/20 px-1.5 py-0.5 rounded">
                    <Sparkle size={8} className="fill-current text-amber-500 animate-spin-slow" /> Custom Upholstery
                  </span>
                  <h4 className="text-[10px] font-bold text-white">Sage Scandinavian Style</h4>
                  <p className="text-[7px] text-slate-400 font-mono line-clamp-2">"sage green bouclé textured fabric, matte black iron legs"</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
