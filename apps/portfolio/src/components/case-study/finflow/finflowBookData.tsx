import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, CheckCircle2, Quote } from 'lucide-react'
import type { BookSlide } from '@/components/case-study/book/BookCaseStudy'
import {
  ExplorationVisual,
  InteractiveSolutionStage,
  OverviewDeviceMockup,
  BehanceScreensPresentation,
  ResponsiveDevicesPresentation,
} from './FinFlowBookVisuals'
import '@/components/case-study/finflow/finflow-embed.css'

export const finflowBookSlides: BookSlide[] = [
  // ── 01: CASE STUDY NAME, OVERVIEW & HOME PAGE SHOWCASE ─────────────────
  {
    id: 'overview',
    chapterNumber: '01',
    chapterLabel: 'Overview',
    content: (
      <div className="space-y-8">
        {/* Behance-Style Cover Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[var(--color-brand-500)]/10 text-[var(--color-brand-500)] border border-[var(--color-brand-500)]/20 text-xs font-mono font-semibold uppercase tracking-wider">
              Fintech SaaS · Case Study
            </span>
            <span className="px-3 py-1 rounded-full bg-[var(--bg-muted)] text-[var(--fg-muted)] border border-[var(--border)] text-xs font-mono">
              3 Months · React &amp; Three.js
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight text-[var(--fg)] leading-[1.08]">
            FinFlow
          </h1>

          <p className="text-base sm:text-lg text-[var(--fg-muted)] max-w-3xl leading-relaxed">
            An all-in-one financial clarity and cash-flow intelligence website designed for growing Indian SMEs—replacing fragmented bank portals and static spreadsheets with a calm, forward-looking accounting workspace.
          </p>

          {/* Horizontal Metadata Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[var(--border)] text-xs">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-subtle)] block mb-1">
                Role
              </span>
              <span className="font-semibold text-[var(--fg)]">AI Product Designer &amp; Engineer</span>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-subtle)] block mb-1">
                Target Users
              </span>
              <span className="font-semibold text-[var(--fg)]">SME Founders &amp; Finance Teams</span>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-subtle)] block mb-1">
                Core Focus
              </span>
              <span className="font-semibold text-[var(--fg)]">Multi-Bank Sync &amp; Runway Clarity</span>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-subtle)] block mb-1">
                Deliverable
              </span>
              <span className="font-semibold text-[var(--fg)]">Web Experience &amp; Design System</span>
            </div>
          </div>
        </div>

        {/* Behance-Style Multi-Device Screen Mockups (Laptop + Mobile) */}
        <OverviewDeviceMockup />
      </div>
    ),
  },

  // ── 02: THE PROBLEMS & USER CONTEXT ────────────────────────────────────
  {
    id: 'problems',
    chapterNumber: '02',
    chapterLabel: 'The Problem',
    content: (
      <div className="space-y-8">
        <div className="space-y-3 max-w-3xl">
          <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-accent-600)] font-semibold block">
            02 · Problem &amp; User Context
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
            A positive bank balance today hides a cash crunch on day 45.
          </h2>
          <p className="text-sm sm:text-base text-[var(--fg-muted)] leading-relaxed">
            Growing Indian businesses outgrow spreadsheets quickly, while legacy accounting software feels too complex for day-to-day founder decisions. Across HDFC, ICICI, payment gateways, and GST sheets, three specific bottlenecks kept recurring:
          </p>
        </div>

        {/* 3 Behance-Style Big Stat Problem Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              num: '01',
              metric: '42 Days',
              title: 'Unclear Cash Flow',
              desc: 'Bank balance is a vanity metric when committed payroll, advance taxes, and vendor dues are invisible.',
            },
            {
              num: '02',
              metric: '₹14.2L',
              title: 'Unpredictable Payments',
              desc: '30-day client payment terms quietly stretch into 75-day traps while fixed operating costs stay due.',
            },
            {
              num: '03',
              metric: '18 hrs/mo',
              title: 'Disconnected Data',
              desc: 'Four browser tabs open with four conflicting numbers—wasting hours every month on manual spreadsheet matching.',
            },
          ].map((item) => (
            <div
              key={item.num}
              className="p-6 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] flex flex-col justify-between gap-4 hover:border-[var(--color-brand-500)]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-[var(--color-brand-500)]">
                    PAIN {item.num}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[var(--color-accent-500)]" />
                </div>
                <div className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)]">
                  {item.metric}
                </div>
                <h3 className="text-base font-bold text-[var(--fg)]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed m-0">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* User Context Quote */}
        <blockquote className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-muted)]/60 border border-[var(--border)] flex flex-col sm:flex-row sm:items-center gap-4">
          <Quote size={24} className="text-[var(--color-brand-500)] shrink-0" />
          <div className="space-y-1">
            <p className="text-sm sm:text-base text-[var(--fg)] italic leading-relaxed m-0">
              “We look cash-rich on Monday, until quarterly GST, vendor payouts, and delayed 60-day client invoices hit in the same week.”
            </p>
            <span className="text-xs font-mono text-[var(--fg-subtle)] block">
              — Core founder reality behind FinFlow’s problem framing
            </span>
          </div>
        </blockquote>
      </div>
    ),
  },

  // ── 03: UX EXPLORATION (USER FLOW & SITEMAP) ───────────────────────────
  {
    id: 'exploration',
    chapterNumber: '03',
    chapterLabel: 'UX Exploration',
    content: (
      <div className="space-y-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-2.5">
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-brand-500)] font-semibold block">
              03 · UX Exploration
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
              Simplifying onboarding &amp; site hierarchy before styling screens.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-[var(--fg-muted)] leading-relaxed m-0">
            Instead of multi-page accounting forms and nested ERP sidebars, I mapped a 3-step onboarding loop and flattened the entire experience into 5 clear sections.
          </p>
        </div>

        <ExplorationVisual />
      </div>
    ),
  },

  // ── 04: DESIGN DECISIONS (TRADE-OFFS & REASONING) ─────────────────────
  {
    id: 'decisions',
    chapterNumber: '04',
    chapterLabel: 'Decisions',
    content: (
      <div className="space-y-7">
        <div className="space-y-2.5 max-w-3xl">
          <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-brand-500)] font-semibold block">
            04 · Key Design Decisions
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
            Every section solves a friction—not just a layout slot.
          </h2>
          <p className="text-sm sm:text-base text-[var(--fg-muted)] leading-relaxed">
            Instead of following generic SaaS templates, each architectural choice on FinFlow reflects a deliberate UX trade-off made for time-poor SME founders.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {[
            {
              num: '01',
              ref: 'Hero.tsx',
              title: 'Live Revenue Cockpit Above the Fold',
              chosen: 'Interactive 1D–1Y ₹ chart & email CTA immediately on entry',
              rejected: 'Abstract 3D-only hero with "Learn More" marketing copy',
              why: 'Founders bounce on vague fintech promises. Showing real ₹ cash metrics in 3 seconds proves utility before they scroll.',
            },
            {
              num: '02',
              ref: 'FeaturesBento.tsx',
              title: '4 Asymmetric Bento Hubs Over Nested Menus',
              chosen: 'Flat 4-hub Bento (Multi-Bank, GST -64%, Cards, Tax Shield)',
              rejected: 'Deep 12-item ERP accounting sidebar with sub-menus',
              why: 'SME founders are not full-time accountants; grouping daily levers together lets them check cash health in 30 seconds.',
            },
            {
              num: '03',
              ref: 'CashFlowDashboard.tsx',
              title: 'Unified Past + Forecast Timeline',
              chosen: 'Weekly, Monthly & 5-month Forecast toggles on one chart',
              rejected: 'Splitting historical ledgers and projections into separate pages',
              why: 'Past-only charts hide upcoming payroll & GST dips. One shared timeline closes the 42-day runway blindspot.',
            },
            {
              num: '04',
              ref: 'FinalCta.tsx + 3D',
              title: 'Inline Security Proof & Capped 3D Depth',
              chosen: 'RBI-compliant & 256-bit cues beside the signup pill; 2× DPR cap',
              rejected: 'Unbounded WebGL shaders and security footnotes buried in footer',
              why: 'Lowers banking-link anxiety right at conversion while keeping mobile WebGL smooth at 60fps.',
            },
          ].map((item) => (
            <div
              key={item.num}
              className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] flex flex-col justify-between gap-3.5 hover:border-[var(--color-brand-500)]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[var(--color-brand-500)]">
                    DECISION {item.num}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-[10px] font-mono text-[var(--fg-subtle)]">
                    {item.ref}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-[var(--fg)] leading-snug">
                  {item.title}
                </h3>

                <div className="space-y-1.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200/80 text-emerald-950">
                    <span className="font-mono font-bold text-[10px] uppercase text-emerald-700 mr-1.5">
                      Chose:
                    </span>
                    {item.chosen}
                  </div>
                  <div className="p-2.5 rounded-lg bg-rose-50/60 border border-rose-200/70 text-rose-950">
                    <span className="font-mono font-bold text-[10px] uppercase text-rose-700 mr-1.5">
                      Avoided:
                    </span>
                    {item.rejected}
                  </div>
                </div>
              </div>

              <p className="text-xs text-[var(--fg-muted)] leading-relaxed pt-2 border-t border-[var(--border)] m-0">
                <strong className="text-[var(--fg)]">Impact:</strong> {item.why}
              </p>
            </div>
          ))}
        </div>
      </div>
    ),
  },

  // ── 05: DESIGN SYSTEM (COLORS, TYPOGRAPHY & COMPONENTS) ────────────────
  {
    id: 'design-system',
    chapterNumber: '05',
    chapterLabel: 'Design System',
    content: (
      <div className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-brand-500)] font-semibold block">
            05 · Design System &amp; Tokens
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
            Built for glare-free contrast and scannable rupee figures.
          </h2>
          <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
            A disciplined dark-canvas token system defined in <code className="font-mono text-xs break-all">apps/finflow/src/index.css</code> keeps dense financial telemetry readable without visual fatigue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 01 Color Tokens */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--fg)]">
                01 · Color Palette
              </h3>
              <span className="text-[10px] font-mono text-[var(--fg-subtle)]">6 Core Tokens</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { hex: '#070908', name: 'Obsidian', role: 'App Canvas' },
                { hex: '#101411', name: 'Card Dark', role: 'Glass Panel' },
                { hex: '#151A16', name: 'Surface 1', role: 'Elevated Tile' },
                { hex: '#A1E705', name: 'Acid Lime', role: 'Primary Signal' },
                { hex: '#222B24', name: 'Forest Line', role: '1px Hairline' },
                { hex: '#9EA69F', name: 'Muted Text', role: 'Secondary Copy' },
              ].map((c) => (
                <div
                  key={c.hex}
                  className="p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1.5"
                >
                  <div
                    className="h-8 w-full rounded-lg border border-black/10"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div>
                    <div className="text-[11px] font-bold text-[var(--fg)] truncate">{c.name}</div>
                    <div className="text-[9px] font-mono text-[var(--color-brand-500)]">{c.hex}</div>
                    <div className="text-[9px] text-[var(--fg-subtle)] truncate">{c.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 02 Typography Scale */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] space-y-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--fg)]">
                02 · Typography Hierarchy
              </h3>
              <span className="text-[10px] font-mono text-[var(--fg-subtle)]">3 Font Families</span>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl bg-[#070908] text-[#F8FAF7] border border-[#222B24] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[9px] font-mono uppercase text-[#A1E705] block">Display · -0.03em</span>
                  <span className="text-lg font-bold" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                    Space Grotesk Bold
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#9EA69F] shrink-0">Headlines</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#070908] text-[#F8FAF7] border border-[#222B24] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[9px] font-mono uppercase text-[#9EA69F] block">Body · cv02–cv11</span>
                  <span className="text-sm font-medium text-[#F8FAF7]">
                    Inter Regular &amp; Semibold
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#9EA69F] shrink-0">UI Copy</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#070908] text-[#F8FAF7] border border-[#222B24] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[9px] font-mono uppercase text-[#A1E705] block">Numeric · Tabular</span>
                  <span className="text-lg font-bold font-mono text-[#A1E705]">₹24,80,450</span>
                </div>
                <span className="text-[10px] font-mono text-[#9EA69F] shrink-0">JetBrains Mono</span>
              </div>
            </div>
          </div>
        </div>

        {/* 03 Live UI Components & Spacing */}
        <div className="p-5 rounded-2xl bg-[#070908] text-[#F8FAF7] border border-[#222B24] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#A1E705]">
              03 · Core UI Components &amp; Surface Tokens
            </h3>
            <span className="text-[10px] font-mono text-[#9EA69F]">
              Radii: 12px · 16px · 9999px | Glass: blur(20px)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
            {/* Primary Button + Chip */}
            <div className="p-3.5 rounded-xl bg-[#101411] border border-[#222B24] space-y-2.5">
              <span className="text-[9px] font-mono text-[#6E776F] uppercase block">CTA &amp; Status Chip</span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-[#A1E705] text-[#070908] text-[11px] font-bold">
                  Get Started
                </span>
                <span className="px-2 py-0.5 rounded bg-[#1C261E] text-[#A1E705] text-[10px] font-mono">
                  -64% Faster
                </span>
              </div>
            </div>

            {/* Badge Pill */}
            <div className="p-3.5 rounded-xl bg-[#101411] border border-[#222B24] space-y-2.5">
              <span className="text-[9px] font-mono text-[#6E776F] uppercase block">Social Proof Pill</span>
              <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#141A15] border border-[#232C25] text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded-full bg-[#2A3728] text-[#A1E705] font-semibold">Popular</span>
                <span className="text-[#9EA69F] pr-1.5">★ 5000+</span>
              </div>
            </div>

            {/* Pill Input */}
            <div className="p-3.5 rounded-xl bg-[#101411] border border-[#222B24] space-y-2.5">
              <span className="text-[9px] font-mono text-[#6E776F] uppercase block">Combined Email Input</span>
              <div className="flex items-center justify-between p-1 rounded-full bg-[#131914] border border-[#263229] text-[10px]">
                <span className="text-[#6E776F] pl-2 truncate">work@company.in</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#A1E705] text-[#070908] font-bold shrink-0">Go</span>
              </div>
            </div>

            {/* Glass Card */}
            <div className="p-3.5 rounded-xl bg-[#101411]/85 border border-[#A1E705]/30 space-y-1 shadow-[0_0_25px_rgba(161,231,5,0.1)]">
              <span className="text-[9px] font-mono text-[#A1E705] uppercase block">Glass Surface</span>
              <div className="text-xs font-bold font-mono text-[#F8FAF7]">+₹84,200.00</div>
              <div className="text-[9px] text-[#9EA69F]">backdrop-blur(20px)</div>
            </div>
          </div>
        </div>
      </div>
    ),
  },

  // ── 06: VISUAL SCREEN WALKTHROUGH (BEHANCE MOCKUP BOARD) ───────────────
  {
    id: 'visual-showcase',
    chapterNumber: '06',
    chapterLabel: 'Screens',
    content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7 space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-brand-500)] font-semibold block">
              06 · Visual Screen Presentation
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
              Core screens staged with clear visual hierarchy.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-[var(--fg-muted)] leading-relaxed m-0">
            Annotated screen presentation highlighting how volumetric lighting, single-field CTAs, and Bento modules guide user attention.
          </p>
        </div>

        <BehanceScreensPresentation />
      </div>
    ),
  },

  // ── 07: MULTI-DEVICE RESPONSIVE MOCKUPS ────────────────────────────────
  {
    id: 'responsive-mockups',
    chapterNumber: '07',
    chapterLabel: 'Devices',
    content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7 space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-brand-500)] font-semibold block">
              07 · Responsive Device Mockups
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
              Consistent financial clarity across desktop, tablet &amp; mobile.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-[var(--fg-muted)] leading-relaxed m-0">
            Designed to scale cleanly from widescreen forecast charts down to touch-friendly onboarding and mobile checkout flows.
          </p>
        </div>

        <ResponsiveDevicesPresentation />
      </div>
    ),
  },

  // ── 08: THE SOLUTION (INTERACTIVE SHOWCASE) ────────────────────────────
  {
    id: 'solution',
    chapterNumber: '08',
    chapterLabel: 'Live UI',
    content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7 space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-brand-500)] font-semibold block">
              08 · Interactive Final Solution
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
              Past ledgers and future runway, unified in one interactive view.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-[var(--fg-muted)] leading-relaxed m-0">
            Test the real product UI below: toggle revenue timeframes in the Hero Cockpit or switch between Weekly, Monthly, and 5-month Forecast views.
          </p>
        </div>

        <InteractiveSolutionStage />
      </div>
    ),
  },

  // ── 09: OUTCOMES, TRUST & REFLECTION ───────────────────────────────────
  {
    id: 'outcomes',
    chapterNumber: '09',
    chapterLabel: 'Outcomes',
    content: (
      <div className="space-y-8">
        <div className="space-y-3 max-w-3xl">
          <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-brand-500)] font-semibold block">
            09 · Outcomes &amp; Reflection
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--fg)] leading-tight">
            Clarity earns trust—especially when money is on the line.
          </h2>
          <p className="text-sm sm:text-base text-[var(--fg-muted)] leading-relaxed">
            Designing and building FinFlow demonstrated that expressive motion and dark aesthetics only work in fintech when they clarify numbers and remove signup anxiety.
          </p>
        </div>

        {/* 4 Outcome Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { val: '60 sec', label: 'Bank Sync Setup', desc: 'Instant HDFC, ICICI & gateway connection' },
            { val: '-64%', label: 'Collection Cycle', desc: 'Receivables cut from 45 to 16 days' },
            { val: '11.4 mo', label: 'Runway Visibility', desc: 'Tax-shielded 90+ day forecast' },
            { val: '99.99%', label: 'Encrypted Uptime', desc: 'RBI-compliant 256-bit security rails' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] space-y-1.5"
            >
              <div className="text-2xl sm:text-3xl font-display font-bold text-[var(--color-brand-500)]">
                {stat.val}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[var(--fg)]">{stat.label}</div>
              <p className="text-xs text-[var(--fg-muted)] m-0 leading-snug">{stat.desc}</p>
            </div>
          ))}
        </div>

        {/* Reflection + Trust & Next Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2.5">
            <div className="flex items-center gap-2 text-[var(--color-brand-500)] text-xs font-mono font-bold uppercase">
              <CheckCircle2 size={15} />
              <span>Key Design Takeaway</span>
            </div>
            <p className="text-sm text-[var(--fg-muted)] leading-relaxed m-0">
              Pairing a zero-card 14-day trial directly with explicit RBI compliance and 256-bit encryption assurances reduced hesitation right at the conversion moment. Next iteration: two-way Tally &amp; Zoho Books sync with CA partners.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[var(--bg-muted)]/60 border border-[var(--border)] flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck size={20} className="text-[var(--color-brand-500)] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-bold text-[var(--fg)]">End of FinFlow Case Study</div>
                <p className="text-xs text-[var(--fg-muted)] m-0">
                  Built end-to-end with React, TypeScript, Framer Motion, and Three.js.
                </p>
              </div>
            </div>

            <Link
              to="/#work"
              className="w-fit inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white text-xs font-semibold transition-colors"
            >
              <span>Back to Featured Work</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    ),
  },
]
