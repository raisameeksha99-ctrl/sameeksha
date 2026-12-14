import React, { useState } from 'react'
import { Sparkles, TrendingUp, ShieldCheck, Check, Wallet, Receipt, CreditCard } from 'lucide-react'
import { HeroDashboardMockup } from '../../../../../finflow/src/components/hero/HeroDashboardMockup'
import { CashFlowDashboard } from '../../../../../finflow/src/components/sections/CashFlowDashboard'
import '@/components/case-study/finflow/finflow-embed.css'

/**
 * Reusable MacBook-style Laptop Hardware Mockup Frame
 */
export function LaptopFrame({
  url = 'finflow.in',
  children,
}: {
  url?: string
  children: React.ReactNode
}) {
  return (
    <div className="w-full select-none">
      {/* Screen Lid */}
      <div className="relative rounded-t-[20px] sm:rounded-t-[24px] bg-slate-900 border-[3px] sm:border-4 border-slate-800 p-2 sm:p-3 shadow-2xl">
        {/* Webcam Dot */}
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-950 border border-slate-700 z-20" />

        {/* Screen Canvas */}
        <div className="rounded-[10px] sm:rounded-[12px] overflow-hidden border border-[#222B24] bg-[#070908]">
          {/* Browser Chrome */}
          <div className="px-3 sm:px-4 py-2 bg-[#0E120F] border-b border-[#222B24] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-rose-500/85" />
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-amber-400/85" />
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500/85" />
            </div>
            <div className="px-3 py-0.5 rounded-md bg-[#151A16] border border-[#222B24] text-[10px] font-mono text-[#9EA69F] truncate">
              {url}
            </div>
            <span className="text-[9px] font-mono text-[#A1E705] hidden sm:inline">256-BIT SSL</span>
          </div>

          {children}
        </div>
      </div>

      {/* Metallic Keyboard Base Lip */}
      <div className="relative mx-[-6px] sm:mx-[-12px]">
        <div className="h-3 sm:h-3.5 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 rounded-b-xl border-t border-slate-600/60 shadow-xl" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 sm:w-28 h-1.5 bg-slate-950 rounded-b-md" />
      </div>
    </div>
  )
}

/**
 * Reusable iPhone-style Mobile Hardware Mockup Frame
 */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-[260px] sm:w-[285px] shrink-0 rounded-[34px] bg-slate-900 border-[3px] border-slate-800 p-2.5 shadow-2xl relative select-none">
      {/* Dynamic Island */}
      <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-14 h-3 rounded-full bg-black border border-slate-800 z-20" />
      <div className="rounded-[24px] overflow-hidden border border-[#222B24] bg-[#070908]">
        {children}
      </div>
    </div>
  )
}

/**
 * Responsive Home Page Showcase: Desktop shows Laptop mockup only; Mobile shows Phone mockup only
 */
export function OverviewDeviceMockup() {
  return (
    <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:p-7 shadow-[var(--shadow-soft)] overflow-hidden">
      {/* Subtle Ambient Accent Glow Behind Device */}
      <div
        aria-hidden
        className="absolute -top-20 right-10 w-72 h-72 rounded-full opacity-[0.08] blur-[90px] pointer-events-none"
        style={{ background: 'var(--color-brand-500)' }}
      />

      {/* Desktop / Tablet View (>= 768px): Show ONLY Desktop Laptop Mockup */}
      <div className="hidden md:block relative w-full">
        <LaptopFrame url="finflow.in — Home Page">
          <div className="finflow-embed p-5 sm:p-7 relative overflow-hidden space-y-5">
            <div className="absolute -top-10 -left-10 w-44 h-44 beam-light-flare opacity-75 pointer-events-none" />
            <div className="absolute inset-0 bg-grid-blueprint opacity-30 pointer-events-none" />

            {/* Mini Top Navbar */}
            <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#9EA69F] border-b border-[#1C241E] pb-2.5">
              <div className="flex items-center gap-1.5 font-display font-bold text-xs text-[#F8FAF7]">
                <span className="w-2 h-2 rounded-full bg-[#A1E705]" />
                FinFlow
              </div>
              <div className="flex items-center gap-5">
                <span>Features</span>
                <span>Pricing</span>
                <span>Resources</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#A1E705] text-[#070908] font-bold text-[9px]">
                Try Free
              </span>
            </div>

            {/* Hero Copy + Cockpit */}
            <div className="relative z-10 grid grid-cols-12 gap-5 items-center">
              <div className="col-span-6 space-y-3 text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#141A15] border border-[#232C25] text-[9px] font-mono">
                  <span className="px-1.5 rounded bg-[#2A3728] text-[#A1E705] font-semibold">Popular</span>
                  <span className="text-[#9EA69F]">★ 5000+ 5 Star Review</span>
                </div>
                <h2 className="text-2xl font-bold font-display leading-[1.1] text-[#F8FAF7]">
                  Trusted Accounting for{' '}
                  <span className="text-[#A1E705]">Thriving Businesses</span>
                </h2>
                <p className="text-xs text-[#9EA69F] leading-relaxed m-0">
                  Manage money, track spending, and forecast runway in one unified SaaS workspace.
                </p>
                <div className="flex items-center justify-between p-1 rounded-full bg-[#131914] border border-[#263229] text-[10px] max-w-sm">
                  <span className="text-[#6E776F] pl-3 truncate">What&apos;s your work email?</span>
                  <span className="px-3.5 py-1 rounded-full bg-[#A1E705] text-[#0A0D0B] font-bold shrink-0">
                    Get Started
                  </span>
                </div>
              </div>

              <div className="col-span-6 rounded-xl bg-[#0E120F] border border-[#232C25] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-mono text-[#6E776F] uppercase block">Net Cash Balance</span>
                    <span className="text-xl font-bold font-mono text-[#F8FAF7]">₹24,80,450</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1C261E] text-[#A1E705] text-[9px] font-mono font-bold">
                    <TrendingUp size={10} /> +14.8%
                  </span>
                </div>

                <div className="flex items-end gap-1.5 h-20 pt-2 border-t border-[#1C241E]">
                  {[35, 50, 42, 72, 58, 92, 66, 84, 96].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-sm"
                      style={{
                        height: `${h}%`,
                        background: i >= 7 ? '#A1E705' : 'rgba(161, 231, 5, 0.28)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </LaptopFrame>
      </div>

      {/* Mobile View (< 768px): Show ONLY Mobile Phone Mockup */}
      <div className="md:hidden relative flex justify-center">
        <PhoneFrame>
          <div className="finflow-embed p-4 pt-8 space-y-3.5 text-left relative overflow-hidden">
            <div className="absolute -top-8 -left-8 w-28 h-28 beam-light-flare opacity-75 pointer-events-none" />
            <div className="absolute inset-0 bg-grid-blueprint opacity-25 pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#9EA69F]">
              <span className="font-bold text-[#F8FAF7] font-display flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A1E705]" />
                FinFlow
              </span>
              <span className="text-[#A1E705]">★ 5000+</span>
            </div>

            <div className="relative z-10 space-y-1.5">
              <div className="text-base font-bold font-display leading-tight text-[#F8FAF7]">
                Trusted Accounting for <br />
                <span className="text-[#A1E705]">Thriving Businesses</span>
              </div>
              <p className="text-[10px] text-[#9EA69F] leading-snug m-0">
                Manage money &amp; forecast runway on the go.
              </p>
            </div>

            <div className="relative z-10 p-3 rounded-xl bg-[#0E120F] border border-[#232C25] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-mono text-[#6E776F] uppercase">Net Cash</span>
                <span className="text-[9px] font-mono text-[#A1E705] font-bold">+14.8%</span>
              </div>
              <span className="text-lg font-bold font-mono text-[#F8FAF7] block">₹24,80,450</span>
              <div className="flex items-end gap-1 h-10 pt-1 border-t border-[#1C241E]">
                {[38, 52, 44, 74, 60, 92, 80].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-xs"
                    style={{
                      height: `${h}%`,
                      background: i >= 5 ? '#A1E705' : 'rgba(161, 231, 5, 0.28)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="relative z-10 p-2 rounded-lg bg-[#141A15] border border-[#232C25] flex items-center justify-between text-[9px] font-mono">
              <span className="text-[#9EA69F]">Safe Runway</span>
              <span className="text-[#A1E705] font-bold">11.4 mo</span>
            </div>

            <div className="relative z-10 w-full py-2 rounded-full bg-[#A1E705] text-[#070908] text-center text-[10px] font-bold">
              Get Started Free
            </div>
          </div>
        </PhoneFrame>
      </div>
    </div>
  )
}

/**
 * Portfolio-themed User Flow & Site Map toggle board for UX Exploration slide
 */
export function ExplorationVisual() {
  const [tab, setTab] = useState<'flow' | 'sitemap'>('flow')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-mono text-[var(--fg-muted)]">
          UX Architecture Artifact
        </span>
        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-muted)] border border-[var(--border)] text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('flow')}
            className={
              tab === 'flow'
                ? 'px-3.5 py-1.5 rounded-lg bg-[var(--color-brand-500)] text-white font-semibold shadow-sm cursor-pointer transition-all'
                : 'px-3.5 py-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer transition-all'
            }
          >
            User Flow Chart
          </button>
          <button
            type="button"
            onClick={() => setTab('sitemap')}
            className={
              tab === 'sitemap'
                ? 'px-3.5 py-1.5 rounded-lg bg-[var(--color-brand-500)] text-white font-semibold shadow-sm cursor-pointer transition-all'
                : 'px-3.5 py-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer transition-all'
            }
          >
            Site Map (IA)
          </button>
        </div>
      </div>

      {tab === 'flow' ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] p-4 sm:p-6">
          <svg
            viewBox="0 0 680 280"
            className="w-full h-auto hidden sm:block"
            role="img"
            aria-label="FinFlow user flowchart from email signup to bank sync, auto-reconcile, and runway decision"
          >
            <defs>
              <marker id="pf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5" />
              </marker>
              <marker id="pf-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
              </marker>
            </defs>

            <rect x="16" y="112" width="124" height="44" rx="22" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.5" />
            <text x="78" y="132" textAnchor="middle" fill="#312e81" fontSize="10.5" fontFamily="Inter, sans-serif" fontWeight="700">
              Hero Email CTA
            </text>
            <text x="78" y="145" textAnchor="middle" fill="#4f46e5" fontSize="9" fontFamily="JetBrains Mono, monospace">
              Entry Point
            </text>
            <line x1="140" y1="134" x2="170" y2="134" stroke="#4f46e5" strokeWidth="1.5" markerEnd="url(#pf-arrow)" />

            <rect x="174" y="106" width="136" height="56" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="242" y="129" textAnchor="middle" fill="#0f172a" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="700">
              01. Connect Banks
            </text>
            <text x="242" y="146" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="Inter, sans-serif">
              60s · HDFC / ICICI / Axis
            </text>
            <line x1="310" y1="134" x2="340" y2="134" stroke="#4f46e5" strokeWidth="1.5" markerEnd="url(#pf-arrow)" />

            <rect x="344" y="106" width="142" height="56" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="415" y="129" textAnchor="middle" fill="#0f172a" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="700">
              02. Auto-Reconcile
            </text>
            <text x="415" y="146" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="Inter, sans-serif">
              GST + invoice matching
            </text>
            <line x1="486" y1="134" x2="514" y2="134" stroke="#4f46e5" strokeWidth="1.5" markerEnd="url(#pf-arrow)" />

            <polygon points="558,92 602,134 558,176 514,134" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.5" />
            <text x="558" y="131" textAnchor="middle" fill="#1e1b4b" fontSize="10" fontFamily="Inter, sans-serif" fontWeight="700">
              Runway
            </text>
            <text x="558" y="144" textAnchor="middle" fill="#4f46e5" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              Healthy?
            </text>

            <line x1="558" y1="92" x2="558" y2="58" stroke="#4f46e5" strokeWidth="1.5" markerEnd="url(#pf-arrow)" />
            <text x="574" y="76" fill="#16a34a" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">YES</text>
            <rect x="476" y="12" width="176" height="42" rx="10" fill="#ecfdf5" stroke="#16a34a" strokeWidth="1.4" />
            <text x="564" y="31" textAnchor="middle" fill="#065f46" fontSize="10.5" fontFamily="Inter, sans-serif" fontWeight="700">
              03. Simulate Hire &amp; Spend
            </text>
            <text x="564" y="45" textAnchor="middle" fill="#047857" fontSize="9" fontFamily="Inter, sans-serif">
              11.4 mo safe runway forecast
            </text>

            <line x1="558" y1="176" x2="558" y2="210" stroke="#d97706" strokeWidth="1.5" markerEnd="url(#pf-arrow-amber)" />
            <text x="574" y="198" fill="#d97706" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">NO</text>
            <rect x="476" y="214" width="176" height="42" rx="10" fill="#fffbeb" stroke="#d97706" strokeWidth="1.4" />
            <text x="564" y="233" textAnchor="middle" fill="#92400e" fontSize="10.5" fontFamily="Inter, sans-serif" fontWeight="700">
              Flag Overdue &amp; Tax Alert
            </text>
            <text x="564" y="247" textAnchor="middle" fill="#b45309" fontSize="9" fontFamily="Inter, sans-serif">
              Trigger WhatsApp GST nudges
            </text>
          </svg>

          <div className="sm:hidden flex flex-col items-center gap-2 text-center text-xs">
            <div className="px-4 py-1.5 rounded-full bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)] text-[var(--color-brand-600)] font-semibold">
              Hero Email CTA
            </div>
            <span className="text-[var(--color-brand-500)]">↓</span>
            <div className="w-full p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="font-bold text-[var(--fg)]">01. Connect Banks (60s)</div>
              <div className="text-[11px] text-[var(--fg-muted)]">HDFC · ICICI · Axis · Gateways</div>
            </div>
            <span className="text-[var(--color-brand-500)]">↓</span>
            <div className="w-full p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="font-bold text-[var(--fg)]">02. Auto-Reconcile</div>
              <div className="text-[11px] text-[var(--fg-muted)]">GST &amp; invoice matching</div>
            </div>
            <span className="text-[var(--color-brand-500)]">↓</span>
            <div className="grid grid-cols-2 gap-2 w-full">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-[9px] font-mono text-emerald-700 font-bold">YES · SAFE</div>
                <div className="text-[11px] font-bold text-emerald-950">Simulate Hire</div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-[9px] font-mono text-amber-700 font-bold">NO · RISK</div>
                <div className="text-[11px] font-bold text-amber-950">Flag Overdue</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] p-4 sm:p-6">
          <svg
            viewBox="0 0 640 260"
            className="w-full h-auto hidden sm:block"
            role="img"
            aria-label="FinFlow website sitemap branching into 5 sections and child nodes"
          >
            <rect x="230" y="8" width="180" height="34" rx="10" fill="#4f46e5" />
            <text x="320" y="29" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="Inter, sans-serif" fontWeight="700">
              FinFlow Website
            </text>
            <line x1="320" y1="42" x2="320" y2="64" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="68" y1="64" x2="572" y2="64" stroke="#94a3b8" strokeWidth="1.5" />

            {[
              { x: 68, title: '01 Hero', children: ['3D Backdrop', 'Email Input', 'Live Cockpit'] },
              { x: 194, title: '02 Bento', children: ['Multi-Bank', 'GST Invoices', 'Smart Cards', 'Tax Shield'] },
              { x: 320, title: '03 Cash Flow', children: ['Weekly View', 'Monthly View', 'Forecast'] },
              { x: 446, title: '04 Process', children: ['01 Connect', '02 Organize', '03 Decide'] },
              { x: 572, title: '05 Trust CTA', children: ['14-Day Trial', 'RBI & 256-bit', '99.99% Status'] },
            ].map((col) => (
              <g key={col.title}>
                <line x1={col.x} y1="64" x2={col.x} y2="82" stroke="#94a3b8" strokeWidth="1.5" />
                <rect x={col.x - 52} y="82" width="104" height="30" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.3" />
                <text x={col.x} y="101" textAnchor="middle" fill="#1e1b4b" fontSize="10.5" fontFamily="Inter, sans-serif" fontWeight="700">
                  {col.title}
                </text>
                {col.children.map((child, idx) => {
                  const cy = 128 + idx * 33
                  const prevBottom = idx === 0 ? 112 : cy - 9
                  return (
                    <g key={child}>
                      <line x1={col.x} y1={prevBottom} x2={col.x} y2={cy} stroke="#cbd5e1" strokeWidth="1.3" />
                      <rect x={col.x - 50} y={cy} width="100" height="24" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />
                      <text x={col.x} y={cy + 15} textAnchor="middle" fill="#475569" fontSize="9.5" fontFamily="Inter, sans-serif">
                        {child}
                      </text>
                    </g>
                  )
                })}
              </g>
            ))}
          </svg>

          <div className="sm:hidden space-y-2 text-xs">
            <div className="w-fit mx-auto px-4 py-1.5 rounded-lg bg-[var(--color-brand-500)] text-white font-semibold">
              FinFlow Website
            </div>
            <div className="grid grid-cols-1 gap-1.5 pl-3 border-l-2 border-[var(--color-brand-500)]/40">
              {[
                { title: '01 Hero', items: '3D Backdrop · Email CTA · Cockpit' },
                { title: '02 Bento', items: 'Multi-Bank · GST · Cards · Tax Shield' },
                { title: '03 Cash Flow', items: 'Weekly · Monthly · Forecast' },
                { title: '04 Process', items: 'Connect · Organize · Decide' },
                { title: '05 Trust CTA', items: '14-Day Trial · RBI & 256-bit' },
              ].map((node) => (
                <div key={node.title} className="p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <span className="text-[11px] font-bold text-[var(--color-brand-500)] block">{node.title}</span>
                  <span className="text-[11px] text-[var(--fg-muted)]">{node.items}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Behance-style MacBook Laptop Frame hosting interactive & multi-screen FinFlow mockups
 */
export function InteractiveSolutionStage() {
  const [moduleTab, setModuleTab] = useState<'cockpit' | 'cashflow' | 'screens'>('cockpit')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-brand-500)] font-semibold">
          <Sparkles size={14} />
          Interactive Final Solution — test screens inside the laptop mockup
        </span>
        <div className="inline-flex max-w-full overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden p-1 rounded-xl bg-[var(--bg-muted)] border border-[var(--border)] text-xs font-medium">
          <button
            type="button"
            onClick={() => setModuleTab('cockpit')}
            className={
              moduleTab === 'cockpit'
                ? 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[var(--color-brand-500)] text-white font-semibold shadow-sm cursor-pointer'
                : 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer'
            }
          >
            Hero Cockpit
          </button>
          <button
            type="button"
            onClick={() => setModuleTab('cashflow')}
            className={
              moduleTab === 'cashflow'
                ? 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[var(--color-brand-500)] text-white font-semibold shadow-sm cursor-pointer'
                : 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer'
            }
          >
            Cash Flow Forecast
          </button>
          <button
            type="button"
            onClick={() => setModuleTab('screens')}
            className={
              moduleTab === 'screens'
                ? 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[var(--color-brand-500)] text-white font-semibold shadow-sm cursor-pointer'
                : 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer'
            }
          >
            Bento &amp; Onboarding
          </button>
        </div>
      </div>

      <LaptopFrame
        url={
          moduleTab === 'cockpit'
            ? 'finflow.in — Hero Revenue Cockpit'
            : moduleTab === 'cashflow'
              ? 'finflow.in/#cash-flow — Runway Forecast'
              : 'finflow.in/#features — Bento & Conversion Screens'
        }
      >
        <div className="finflow-embed overflow-y-auto overflow-x-auto max-h-[370px] sm:max-h-[420px] p-3 sm:p-5">
          {moduleTab === 'cockpit' && <HeroDashboardMockup />}
          {moduleTab === 'cashflow' && (
            <div className="-my-14">
              <CashFlowDashboard />
            </div>
          )}
          {moduleTab === 'screens' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              {/* Screen Card 1: Features Bento */}
              <div className="rounded-xl bg-[#0E120F] border border-[#232C25] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-[#A1E705]">01 · Features Bento Screen</span>
                  <Wallet size={14} className="text-[#A1E705]" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
                  <div className="p-2 rounded-lg bg-[#141A15] border border-[#232C25]">
                    <span className="text-[#6E776F] block">HDFC</span>
                    <span className="text-[#F8FAF7] font-bold">₹26.1L</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#141A15] border border-[#232C25]">
                    <span className="text-[#6E776F] block">ICICI</span>
                    <span className="text-[#F8FAF7] font-bold">₹12.4L</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#141A15] border border-[#232C25]">
                    <span className="text-[#6E776F] block">Gateway</span>
                    <span className="text-[#A1E705] font-bold">₹4.3L</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="p-2.5 rounded-lg bg-[#141A15] border border-[#232C25] flex items-center gap-2">
                    <Receipt size={13} className="text-[#A1E705] shrink-0" />
                    <div>
                      <span className="text-[#F8FAF7] font-bold block">16 Days</span>
                      <span className="text-[#6E776F]">-64% GST Cycle</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#141A15] border border-[#232C25] flex items-center gap-2">
                    <CreditCard size={13} className="text-[#A1E705] shrink-0" />
                    <div>
                      <span className="text-[#F8FAF7] font-bold block">₹50,000</span>
                      <span className="text-[#6E776F]">Card Limit</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Screen Card 2: How It Works + Final CTA */}
              <div className="rounded-xl bg-[#0E120F] border border-[#232C25] p-4 space-y-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-[#A1E705]">02 · Onboarding &amp; Trust CTA</span>
                  <ShieldCheck size={14} className="text-[#A1E705]" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  {['01 Connect', '02 Organize', '03 Decide'].map((step) => (
                    <div key={step} className="p-2 rounded-lg bg-[#141A15] border border-[#232C25] font-mono text-[#F8FAF7] font-semibold text-center">
                      {step}
                    </div>
                  ))}
                </div>
                <div className="p-3 rounded-xl bg-[#131914] border border-[#A1E705]/30 flex items-center justify-between gap-2 text-[10px]">
                  <span className="text-[#9EA69F] flex items-center gap-1.5">
                    <Check size={12} className="text-[#A1E705]" />
                    14-day free trial • RBI-compliant
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#A1E705] text-[#070908] font-bold shrink-0">
                    Get Started
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </LaptopFrame>
    </div>
  )
}

/**
 * Behance-style Studio Mockup Board showcasing Hero + Bento screens with callout annotations
 */
export function BehanceScreensPresentation() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border)] bg-gradient-to-br from-slate-100 via-[var(--bg-subtle)] to-indigo-50/40 p-4 sm:p-6 shadow-[var(--shadow-soft)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Screen Mockup A: Hero + 3D Sculpture Glass Overlay */}
          <div className="lg:col-span-6 finflow-embed rounded-2xl border border-[#222B24] bg-[#070908] p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between gap-4">
            <div className="absolute -top-12 -left-12 w-44 h-44 beam-light-flare opacity-75 pointer-events-none" />
            <div className="absolute inset-0 bg-grid-blueprint opacity-30 pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between border-b border-[#1C241E] pb-2.5">
              <span className="text-[10px] font-mono text-[#A1E705] uppercase tracking-wider">
                Screen 01 · Hero Entry
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#A1E705] text-[#070908] text-[9px] font-mono font-bold">
                01
              </span>
            </div>

            <div className="relative z-10 space-y-2.5 text-left">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#141A15] border border-[#232C25] text-[9px] font-mono">
                <span className="text-[#A1E705]">★ 5000+ Reviews</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-display text-[#F8FAF7] leading-tight">
                Trusted Accounting for <span className="text-[#A1E705]">Thriving Businesses</span>
              </h3>
              <div className="flex items-center justify-between p-1 rounded-full bg-[#131914] border border-[#263229] text-[10px]">
                <span className="text-[#6E776F] pl-2.5 truncate">What&apos;s your work email?</span>
                <span className="px-2.5 py-1 rounded-full bg-[#A1E705] text-[#070908] font-bold shrink-0">
                  02 · CTA
                </span>
              </div>
            </div>

            {/* Floating Glass Balance & Cleared Toast */}
            <div className="relative z-10 grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl glass-panel space-y-1">
                <span className="text-[8px] font-mono text-[#9EA69F] uppercase block">Available Balance</span>
                <span className="text-base font-bold font-mono text-[#F8FAF7] block">₹18,45,600</span>
                <span className="text-[9px] font-mono text-[#A1E705]">Axis &amp; HDFC Sync</span>
              </div>
              <div className="p-3 rounded-xl glass-panel border border-[#A1E705]/40 space-y-1">
                <span className="text-[8px] font-mono text-[#A1E705] uppercase block">Payment Cleared</span>
                <span className="text-base font-bold font-mono text-[#F8FAF7] block">+₹84,200</span>
                <span className="text-[9px] text-[#9EA69F]">Auto-reconciled</span>
              </div>
            </div>
          </div>

          {/* Screen Mockup B: Features Bento & Corporate Card */}
          <div className="lg:col-span-6 finflow-embed rounded-2xl border border-[#222B24] bg-[#070908] p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between gap-4">
            <div className="relative z-10 flex items-center justify-between border-b border-[#1C241E] pb-2.5">
              <span className="text-[10px] font-mono text-[#A1E705] uppercase tracking-wider">
                Screen 02 · Features Bento
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#A1E705] text-[#070908] text-[9px] font-mono font-bold">
                03
              </span>
            </div>

            {/* Multi-Bank Row */}
            <div className="relative z-10 grid grid-cols-3 gap-2 text-[9px] font-mono">
              <div className="p-2.5 rounded-xl bg-[#0E120F] border border-[#232C25]">
                <span className="text-[#6E776F] block">HDFC A/c</span>
                <span className="text-xs font-bold text-[#F8FAF7]">₹26.1L</span>
                <span className="text-[#A1E705] block">● Live</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0E120F] border border-[#232C25]">
                <span className="text-[#6E776F] block">ICICI Current</span>
                <span className="text-xs font-bold text-[#F8FAF7]">₹12.4L</span>
                <span className="text-[#A1E705] block">● Live</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0E120F] border border-[#232C25]">
                <span className="text-[#6E776F] block">Gateway</span>
                <span className="text-xs font-bold text-[#A1E705]">₹4.3L</span>
                <span className="text-[#9EA69F] block">T+1 Sweep</span>
              </div>
            </div>

            {/* Metallic Card + Tax Shield */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-lime-card-gradient text-[#070908] flex flex-col justify-between gap-2 shadow-lg">
                <div className="flex items-center justify-between text-[9px] font-mono font-bold">
                  <span>CORP CARD</span>
                  <span>**7854</span>
                </div>
                <div className="text-sm font-bold font-mono">₹50,000 Limit</div>
              </div>
              <div className="p-3 rounded-xl bg-[#0E120F] border border-[#A1E705]/30 flex flex-col justify-between gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-[#A1E705]">04 · TAX SHIELD</span>
                </div>
                <div className="text-sm font-bold font-mono text-[#F8FAF7]">11.4 mo Runway</div>
                <span className="text-[9px] text-[#9EA69F]">₹3.85L quarantined</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Callout Annotation Legend */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        {[
          { num: '01', label: 'Volumetric Entry', desc: 'Dark obsidian + lime glow sets instant hierarchy' },
          { num: '02', label: 'Single-Field CTA', desc: 'Frictionless email capture above the fold' },
          { num: '03', label: 'Multi-Bank Bento', desc: 'All 3 cash pools surfaced side-by-side' },
          { num: '04', label: 'Tax & Card Guard', desc: 'Automated GST provision & spend caps' },
        ].map((pin) => (
          <div key={pin.num} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)] flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[var(--color-brand-500)] text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
              {pin.num}
            </span>
            <div>
              <div className="font-bold text-[var(--fg)] text-[11px]">{pin.label}</div>
              <p className="text-[10px] text-[var(--fg-muted)] m-0 leading-snug">{pin.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Behance-style Multi-Device Responsive Showcase (Desktop + Tablet + Mobile)
 */
export function ResponsiveDevicesPresentation() {
  const [mobileDeviceTab, setMobileDeviceTab] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  const desktopScreen = (
    <LaptopFrame url="finflow.in/#cash-flow">
      <div className="finflow-embed p-4 space-y-3 text-left">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[8px] font-mono text-[#6E776F] uppercase block">Cash Flow Forecast</span>
            <span className="text-base font-bold font-mono text-[#F8FAF7]">₹24,80,450</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#A1E705] text-[#070908] text-[9px] font-mono font-bold">
            Forecast
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5 items-end h-20 pt-2 border-t border-[#1C241E]">
          {[
            { m: 'Dec', a: 64, b: 40 },
            { m: 'Jan', a: 76, b: 34 },
            { m: 'Feb', a: 60, b: 36 },
            { m: 'Mar', a: 94, b: 46 },
            { m: 'Apr', a: 82, b: 38 },
          ].map((col) => (
            <div key={col.m} className="flex flex-col items-center gap-1 h-full justify-end">
              <div className="flex items-end gap-0.5 flex-1 w-full justify-center">
                <div className="w-2 rounded-t bg-[#A1E705]" style={{ height: `${col.a}%` }} />
                <div className="w-2 rounded-t bg-[#2C382F]" style={{ height: `${col.b}%` }} />
              </div>
              <span className="text-[8px] font-mono text-[#6E776F]">{col.m}</span>
            </div>
          ))}
        </div>
      </div>
    </LaptopFrame>
  )

  const tabletScreen = (
    <div className="w-full rounded-[20px] bg-slate-900 border-[3px] border-slate-800 p-2 shadow-2xl">
      <div className="rounded-[12px] overflow-hidden border border-[#222B24] bg-[#070908] finflow-embed p-3.5 space-y-2.5 text-left">
        <div className="flex items-center justify-between text-[9px] font-mono">
          <span className="text-[#A1E705] uppercase">Tablet · 3-Step Flow</span>
          <span className="text-[#6E776F]">iPad</span>
        </div>
        <div className="text-xs font-bold font-display text-[#F8FAF7]">
          Less Confusion. More Decisions.
        </div>
        <div className="space-y-1.5">
          {[
            { n: '01', t: 'Connect Accounts (60s)' },
            { n: '02', t: 'Auto-Reconcile GST' },
            { n: '03', t: 'Simulate Safe Runway' },
          ].map((s) => (
            <div key={s.n} className="p-2 rounded-lg bg-[#101411] border border-[#222B24] flex items-center gap-2 text-[10px]">
              <span className="font-mono font-bold text-[#A1E705]">{s.n}</span>
              <span className="text-[#F8FAF7] font-medium truncate">{s.t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const mobileScreen = (
    <div className="w-[180px] mx-auto rounded-[28px] bg-slate-900 border-[3px] border-slate-800 p-2 shadow-2xl relative">
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-10 h-2 rounded-full bg-black z-20" />
      <div className="rounded-[20px] overflow-hidden border border-[#222B24] bg-[#070908] finflow-embed p-3 pt-6 space-y-2.5 text-left">
        <div className="text-[9px] font-mono text-[#A1E705]">Mobile · Final CTA</div>
        <div className="text-xs font-bold font-display text-[#F8FAF7] leading-snug">
          Take Control of Business Accounting
        </div>
        <div className="p-2 rounded-lg bg-[#101411] border border-[#222B24] text-[9px] font-mono text-[#9EA69F]">
          14-day free trial • RBI-compliant
        </div>
        <div className="w-full py-1.5 rounded-full bg-[#A1E705] text-[#070908] text-center text-[9px] font-bold">
          Get Started Free
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border)] bg-gradient-to-br from-slate-100 via-[var(--bg-subtle)] to-indigo-50/40 p-4 sm:p-6 shadow-[var(--shadow-soft)]">
        {/* Desktop Composition: 3 Devices Side-by-Side */}
        <div className="hidden md:grid md:grid-cols-12 gap-5 items-end">
          <div className="md:col-span-6">{desktopScreen}</div>
          <div className="md:col-span-3">{tabletScreen}</div>
          <div className="md:col-span-3">{mobileScreen}</div>
        </div>

        {/* Mobile Composition: Clean Switcher */}
        <div className="md:hidden space-y-4">
          <div className="flex justify-center">
            <div className="inline-flex p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs font-medium">
              {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setMobileDeviceTab(d)}
                  className={
                    mobileDeviceTab === d
                      ? 'px-3 py-1 rounded-lg bg-[var(--color-brand-500)] text-white font-semibold capitalize cursor-pointer'
                      : 'px-3 py-1 rounded-lg text-[var(--fg-muted)] capitalize cursor-pointer'
                  }
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          {mobileDeviceTab === 'desktop' && desktopScreen}
          {mobileDeviceTab === 'tablet' && <div className="max-w-xs mx-auto">{tabletScreen}</div>}
          {mobileDeviceTab === 'mobile' && mobileScreen}
        </div>
      </div>

      {/* Multi-Device Adaptation Specs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
          <div className="font-bold text-[var(--fg)] mb-0.5">Fluid Grid Breakpoints</div>
          <p className="text-[11px] text-[var(--fg-muted)] m-0">12-col Bento collapses smoothly to 2-col tablet and single-col touch stack.</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
          <div className="font-bold text-[var(--fg)] mb-0.5">2× DPR WebGL Cap</div>
          <p className="text-[11px] text-[var(--fg-muted)] m-0">Prevents GPU memory spikes on 3× Retina iPhones while keeping edges crisp.</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
          <div className="font-bold text-[var(--fg)] mb-0.5">WebKit Glass &amp; Touch Parity</div>
          <p className="text-[11px] text-[var(--fg-muted)] m-0">Prefixed backdrop-filter and pointermove events across Safari, Chrome &amp; Edge.</p>
        </div>
      </div>
    </div>
  )
}
