import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles, ExternalLink, Wallet, Receipt, CreditCard, TrendingUp,
  ArrowUpRight, Layers, ShieldCheck, Cpu, Globe
} from 'lucide-react'
import { HeroDashboardMockup } from '../../../../../finflow/src/components/hero/HeroDashboardMockup'
import { CashFlowDashboard } from '../../../../../finflow/src/components/sections/CashFlowDashboard'
import './finflow-embed.css'

// ==========================================
// 1. PRODUCT OVERVIEW & METADATA CARD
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

export function FinFlowOverview({
  role,
  timeline,
  industry,
  platform,
  responsibilities,
  tools,
  children,
}: OverviewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 my-10 items-start relative select-none">
      <div className="lg:col-span-2 text-[var(--fg-muted)] leading-relaxed text-sm max-w-2xl">
        {children}
      </div>

      <div className="lg:sticky lg:top-24 bg-[var(--bg-muted)]/40 backdrop-blur-md border border-[var(--border)] rounded-[var(--radius-xl)] p-6 shadow-xl space-y-4 text-xs">
        <h3 className="text-xs font-bold text-[var(--fg)] uppercase tracking-widest border-b border-[var(--border)] pb-3">
          Project Overview
        </h3>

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
                <span
                  key={r}
                  className="px-2 py-0.5 bg-[var(--bg-muted)] text-[10px] text-[var(--fg-muted)] rounded font-medium border border-[var(--border)]/60"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)]">
            <span className="text-[var(--fg-subtle)] font-medium block mb-2">Design & Tech Stack</span>
            <div className="flex flex-wrap gap-1.5">
              {tools.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)]/20 text-[var(--color-brand-400)] rounded text-[10px] font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 2. LIVE INTERACTIVE WEBSITE PREVIEW
// ==========================================
export function FinFlowPrototypeContainer() {
  const navigate = useNavigate()
  const [activeView, setActiveView] = useState<'dashboard' | 'analytics'>('dashboard')

  return (
    <div id="finflow-prototype-container" className="w-full my-12 select-none relative">
      {/* Onboarding Tip */}
      <div className="bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)]/20 rounded-xl p-3.5 mb-6 text-xs text-[var(--color-brand-400)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles size={16} className="shrink-0 animate-pulse text-[var(--color-brand-500)]" />
          <span>
            <strong>Live Interactive Modules:</strong> Switch timeframes, inspect transaction flows, or launch the full 3D WebGL FinFlow website.
          </span>
        </div>

        <button
          onClick={() => navigate('/projects/finflow/prototype')}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-[11px] font-bold bg-[#A1E705] hover:bg-[#b2f518] text-[#070908] shadow-md transition-all cursor-pointer shrink-0 active:scale-95"
        >
          <Globe size={13} />
          Launch Full Website
          <ExternalLink size={12} />
        </button>
      </div>

      {/* Browser Frame */}
      <div className="rounded-2xl overflow-hidden border border-[#222B24] bg-[#070908] shadow-2xl">
        {/* Browser Chrome */}
        <div className="px-4 py-2.5 bg-[#0E120F] border-b border-[#222B24] flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
          </div>

          <div className="flex-1 max-w-sm mx-auto px-3 py-1 rounded-md bg-[#141A15] border border-[#222B24] text-[10px] font-mono text-[#9EA69F] text-center truncate">
            finflow.in — Live Interactive Experience
          </div>

          {/* Module Toggle */}
          <div className="flex items-center gap-1 bg-[#141A15] p-0.5 rounded-lg border border-[#222B24]">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
                activeView === 'dashboard'
                  ? 'bg-[#A1E705] text-[#070908]'
                  : 'text-[#9EA69F] hover:text-[#F8FAF7]'
              }`}
            >
              Hero UI
            </button>
            <button
              onClick={() => setActiveView('analytics')}
              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
                activeView === 'analytics'
                  ? 'bg-[#A1E705] text-[#070908]'
                  : 'text-[#9EA69F] hover:text-[#F8FAF7]'
              }`}
            >
              Cash Flow
            </button>
          </div>
        </div>

        {/* Scoped Live FinFlow Preview */}
        <div className="finflow-embed p-4 sm:p-6 overflow-x-auto bg-[#070908] relative">
          {activeView === 'dashboard' ? (
            <HeroDashboardMockup />
          ) : (
            <div className="-my-12">
              <CashFlowDashboard />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Launch Bar */}
      <div className="flex justify-center mt-6">
        <button
          onClick={() => navigate('/projects/finflow/prototype')}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white shadow-lg shadow-[var(--color-brand-500)]/25 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
        >
          Open Full FinFlow Website (3D WebGL + Full Experience)
          <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  )
}

// ==========================================
// 3. PRODUCT IMPACT METRICS
// ==========================================
export function FinFlowImpact() {
  const metrics = [
    {
      value: '-64%',
      label: 'Collection Cycle',
      detail: 'Automated GST e-invoicing & WhatsApp payment nudges cut receivable lag from 45 to 16 days.',
    },
    {
      value: '60s',
      label: 'Multi-Bank Sync',
      detail: 'Instant read-only aggregation across HDFC, ICICI, Axis, and payment gateways.',
    },
    {
      value: '60fps',
      label: '3D WebGL Hero',
      detail: 'Interactive Three.js particle wave & ACES Filmic sculpture capped at 2x pixel ratio.',
    },
    {
      value: '100%',
      label: 'Runway Visibility',
      detail: 'Real-time weekly, monthly, and 5-month forward cash-flow simulations.',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-8 select-none">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="p-5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--border)] hover:border-[var(--color-brand-500)]/40 transition-colors"
        >
          <div className="text-3xl font-bold font-display text-[var(--color-brand-500)] mb-1">
            {m.value}
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--fg)] mb-2">
            {m.label}
          </div>
          <p className="text-xs text-[var(--fg-muted)] leading-relaxed m-0">{m.detail}</p>
        </div>
      ))}
    </div>
  )
}

// ==========================================
// 4. CORE CAPABILITIES & ARCHITECTURE
// ==========================================
export function FinFlowFeatures() {
  const pillars = [
    {
      icon: Wallet,
      title: 'Consolidated Multi-Bank Intelligence',
      description:
        'Unifies current accounts and gateway settlements into one high-contrast ledger, removing tab-switching across banking portals.',
      tag: 'Real-Time Sync',
    },
    {
      icon: Receipt,
      title: 'Automated GST E-Invoicing & Nudges',
      description:
        'Generates IRN-compliant GST invoices and reconciles GSTR-2B input credits automatically with scheduled receivable reminders.',
      tag: '-64% Lag',
    },
    {
      icon: CreditCard,
      title: 'Virtual Corporate Cards & Spend Rules',
      description:
        'Issues metallic lime-gradient virtual cards with per-vendor spend caps and instant receipt matching.',
      tag: 'Zero Leakage',
    },
    {
      icon: TrendingUp,
      title: 'Interactive Runway Simulation',
      description:
        'Cursor-tracked SVG cash-flow charts let founders inspect weekly, monthly, and forecasted inflows vs. outflows before committing to hires or leases.',
      tag: 'Predictive UI',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 my-8 select-none">
      {pillars.map((item) => {
        const Icon = item.icon
        return (
          <div
            key={item.title}
            className="p-6 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--border)] hover:border-[var(--color-brand-500)]/40 transition-all flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)]/20 flex items-center justify-center text-[var(--color-brand-500)]">
                  <Icon size={18} />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--fg-muted)]">
                  {item.tag}
                </span>
              </div>
              <h4 className="text-base font-bold text-[var(--fg)] mb-2">{item.title}</h4>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed m-0">{item.description}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ==========================================
// 5. DESIGN SYSTEM & 3D MOTION TOKENS
// ==========================================
export function FinFlowDesignSystem() {
  const colors = [
    { name: 'Obsidian Canvas', hex: '#070908', desc: 'Deep neutral backdrop for high-contrast KPIs' },
    { name: 'Elevated Surface', hex: '#101411', desc: 'Glassmorphic cards with 20px backdrop blur' },
    { name: 'Acid Lime Primary', hex: '#A1E705', desc: 'High-energy action & positive growth signal' },
    { name: 'Forest Border', hex: '#222B24', desc: 'Subtle structural hairline across Bento grids' },
  ]

  return (
    <div className="my-8 space-y-6 select-none">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {colors.map((c) => (
          <div
            key={c.hex}
            className="p-4 rounded-2xl bg-[#0E120F] border border-[#222B24] text-white space-y-3"
          >
            <div
              className="h-14 rounded-xl border border-white/10 shadow-inner"
              style={{ backgroundColor: c.hex }}
            />
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#F8FAF7]">{c.name}</span>
                <span className="text-[10px] font-mono text-[#A1E705]">{c.hex}</span>
              </div>
              <p className="text-[11px] text-[#9EA69F] mt-1 m-0">{c.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--border)] flex items-start gap-3">
          <Cpu size={18} className="text-[var(--color-brand-500)] shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-[var(--fg)] mb-1">Three.js WebGL Engine</h4>
            <p className="text-xs text-[var(--fg-muted)] m-0">
              56x44 interactive particle wave & floating ₹ currency sculpture with full GPU geometry/material disposal on unmount.
            </p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--border)] flex items-start gap-3">
          <Layers size={18} className="text-[var(--color-brand-500)] shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-[var(--fg)] mb-1">Typography Hierarchy</h4>
            <p className="text-xs text-[var(--fg-muted)] m-0">
              Space Grotesk display headlines paired with Inter UI copy and tabular JetBrains Mono financial figures.
            </p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--border)] flex items-start gap-3">
          <ShieldCheck size={18} className="text-[var(--color-brand-500)] shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-[var(--fg)] mb-1">Cross-Browser Ready</h4>
            <p className="text-xs text-[var(--fg-muted)] m-0">
              WebKit-prefixed glassmorphism, passive scroll listeners, and pointer-event parity across desktop and mobile.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 6. STICKY LAUNCH CTA
// ==========================================
export function FinFlowStickyCTA() {
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 450)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!visible) return null

  return (
    <div className="fixed bottom-6 right-6 z-[90] select-none">
      <button
        onClick={() => navigate('/projects/finflow/prototype')}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold bg-[#A1E705] hover:bg-[#b2f518] text-[#070908] shadow-xl shadow-[#A1E705]/25 active:scale-95 transition-all cursor-pointer hover:scale-105"
      >
        <Globe size={14} />
        Launch Live FinFlow Site
      </button>
    </div>
  )
}
