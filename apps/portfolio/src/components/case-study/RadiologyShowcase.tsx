import React, { useState, useRef, useEffect, Fragment } from 'react'
import { 
  Activity, FileText, Eye, AlertTriangle, ArrowRight, Calendar, UserPlus, 
  FileSignature, Archive, ChevronDown, ChevronRight, Info, HelpCircle,
  Play, ZoomIn, ZoomOut, RotateCcw, Sparkles, Lock, Search
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRadiology } from './RadiologyContext'
import { RadiologyPrototype } from './RadiologyPrototype'

// ==========================================
// 1. PROJECT OVERVIEW & STICKY SUMMARY CARD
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

export function RadiologyOverview({ role, timeline, industry, platform, responsibilities, tools, children }: OverviewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 my-10 items-start relative select-none">
      {/* Narrative */}
      <div className="lg:col-span-2 text-[var(--fg-muted)] leading-relaxed text-sm max-w-2xl">
        {children}
      </div>

      {/* Sticky Card */}
      <div className="lg:sticky lg:top-24 bg-[var(--bg-muted)]/40 backdrop-blur-md border border-[var(--border)] rounded-[var(--radius-xl)] p-6 shadow-xl space-y-4 text-xs">
        <h3 className="text-xs font-bold text-[var(--fg)] uppercase tracking-widest border-b border-[var(--border)] pb-3">Project Metadata</h3>
        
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
            <span className="text-[var(--fg-subtle)] font-medium block mb-2">Key Responsibilities</span>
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
// 2. PREMIUM PROTOTYPE CONTAINER & LAPTOP FRAME
// ==========================================
export function RadiologyPrototypeContainer() {
  const context = useRadiology()

  const handleLaunchFullScreen = () => {
    if (context) {
      context.setIsFullscreen(true)
    }
  }

  return (
    <div className="w-full my-16 select-none relative max-w-6xl mx-auto">
      {/* Onboarding Tip */}
      <div className="bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)]/20 rounded-xl p-3 mb-6 text-xs text-[var(--color-brand-400)] flex items-center gap-2.5 max-w-xl mx-auto">
        <Sparkles size={16} className="shrink-0 animate-pulse text-[var(--color-brand-500)]" />
        <span><strong>Interactive Showcase:</strong> Click sidebar menu items, select modality filters, test report validations, and explore role settings live.</span>
      </div>

      {/* Premium Laptop Mockup Frame */}
      <div className="relative mx-auto w-full max-w-5xl">
        {/* Laptop screen bezel */}
        <div className="bg-slate-900 border-4 border-slate-800 rounded-t-3xl p-3 shadow-2xl relative">
          {/* Webcam dot */}
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-950 border border-slate-800" />
          
          {/* Embedded live prototype */}
          <div className="bg-slate-950 rounded-lg overflow-hidden border border-slate-950 relative">
            <RadiologyPrototype screen="dashboard" interactive={true} showLaunchButtons={false} />
          </div>
        </div>
        
        {/* Laptop keyboard base */}
        <div className="relative">
          <div className="bg-slate-800 h-4 w-full rounded-b-2xl border-t border-slate-700 shadow-xl" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-1.5 bg-slate-900 rounded-b-md" />
        </div>
      </div>

      {/* Launch Actions */}
      <div className="flex justify-center mt-6">
        <button
          onClick={handleLaunchFullScreen}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white shadow-lg shadow-[var(--color-brand-500)]/25 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer border border-[var(--color-brand-500)]/20"
        >
          Open Full Screen Simulator
        </button>
      </div>
    </div>
  )
}

// ==========================================
// 3. KEY UX DECISIONS ACCORDIONS
// ==========================================
export function RadiologyDecisions() {
  const context = useRadiology()
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const decisions = [
    {
      title: 'Operations Dashboard & Alert Queue',
      screen: 'dashboard',
      highlight: 'task_priority',
      problem: 'Urgent trauma scans were cataloged in simple chronological lists alongside routine outpatient records, leading to average report turnaround times of over 45 minutes.',
      decision: 'Designed a prioritized cockpit dashboard running triage logic. Critical cases are color-coded and pushed to the top of the queue with active status glow indicators.',
      why: 'Radiologists need to know immediately where life-threatening pathologies exist. Shifting from a static chronological list to a prioritized action queue aligns their immediate attention with patient risk levels.',
      outcome: 'Reduced average turnaround times for critical pathology scans by 35%, ensuring life-saving diagnostics are delivered within the gold hour window.'
    },
    {
      title: 'Unified Study Worklist Navigation',
      screen: 'worklist',
      highlight: 'discoverability',
      problem: 'Radiologists had to switch between multiple PACS networks and regional database tables to retrieve comparison scans, adding extensive search friction.',
      decision: 'Created a unified worklist database featuring multi-modal filtering (CT, MRI, XR) and global search queries directly on a secure light-themed data table.',
      why: 'Consolidating records under a single responsive dashboard grid minimizes navigation steps and reduces overall cognitive load during high-volume caseload shifts.',
      outcome: 'Reduced search times for prior records by 50%, saving approximately 3 minutes per case allocation.'
    },
    {
      title: 'Embedded Structured Reporting Workspace',
      screen: 'reporting',
      highlight: 'faster_decisions',
      problem: 'Jumping between the scan viewer and separate report dictation screens forced radiologists to copy measurements manually, causing formatting errors.',
      decision: 'Designed an integrated reporting workspace featuring side-by-side structured editors, autocomplete quick macros, and automated checklists.',
      why: 'Keeping viewer measurements and report inputs within the same screen layout removes context switching, ensuring complete focus on the findings report.',
      outcome: 'A 20% reduction in transcription correction cycles and complete elimination of missing critical identifier incidents.'
    },
    {
      title: 'Distraction-Free Medical Image Viewer',
      screen: 'viewer',
      highlight: 'better_hierarchy',
      problem: 'Standard PACS canvas viewers are cluttered with diagnostic tool overlays, leaving minimal space for scan analysis.',
      decision: 'Implemented collapsible lateral drawers. Left sidebar houses history comparison records, right panel manages measurements, and center canvas is dedicated to scan viewing.',
      why: 'Providing clear visual boundaries minimizes structural distractions, prioritizing screen area for image analysis.',
      outcome: 'Radiologist satisfaction scores increased by 40%, with reduced eye fatigue reported during long shifts.'
    },
    {
      title: 'Department Operational Analytics',
      screen: 'analytics',
      highlight: 'none',
      problem: 'Hospital administrators lacked real-time visibility into scanner backlogs, leading to poor department scheduling and uneven clinician loads.',
      decision: 'Created a dedicated metrics panel showing scanner volume trends, turnaround reports, and active load parameters.',
      why: 'Exposing throughput data enables department leaders to optimize scanner usage and balance radiologist shift queues.',
      outcome: 'Improved overall department reporting throughput by 15% through data-driven workload distribution.'
    },
    {
      title: 'Progressive Configuration Controls',
      screen: 'admin',
      highlight: 'disclosure',
      problem: 'PACS integration and role configuration settings pages were extremely dense, causing setup errors and security permission issues.',
      decision: 'Created a structured configuration hub utilizing progressive disclosure. Basic roles are shown in simplified grids; advanced PACS endpoints are hidden under drawers.',
      why: 'Hiding advanced options behind expandable cards keeps configuration simple for staff while reserving complex controls for technicians.',
      outcome: 'Reduced installation support calls by 60% and secured database configuration environments.'
    }
  ]

  const handleToggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  const handleViewPrototype = (e: React.MouseEvent, screen: any, highlight: any) => {
    e.stopPropagation()
    if (context) {
      context.setPrototypeState(screen, highlight === 'none' ? null : highlight)
    } else {
      const el = document.getElementById('interactive-prototype-container')
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <div className="space-y-4 my-10 select-none max-w-4xl mx-auto">
      {decisions.map((d, idx) => {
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
            {/* Header */}
            <button
              onClick={() => handleToggle(idx)}
              className="w-full flex items-center justify-between p-5 text-left cursor-pointer"
            >
              <span className="text-xs font-bold text-[var(--fg)]">{d.title}</span>
              <span className="text-[var(--fg-muted)]">
                {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </span>
            </button>

            {/* Accordion Content */}
            {isOpen && (
              <div className="px-5 pb-5 pt-1 space-y-4 border-t border-[var(--border)]/40 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <span className="text-rose-400 font-semibold uppercase tracking-wider block mb-1">Problem</span>
                      <p className="text-[var(--fg-muted)] leading-relaxed">{d.problem}</p>
                    </div>
                    <div>
                      <span className="text-[var(--color-brand-400)] font-semibold uppercase tracking-wider block mb-1">Design Decision</span>
                      <p className="text-[var(--fg-muted)] leading-relaxed">{d.decision}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <span className="text-purple-400 font-semibold uppercase tracking-wider block mb-1">Why this solution</span>
                      <p className="text-[var(--fg-muted)] leading-relaxed">{d.why}</p>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-semibold uppercase tracking-wider block mb-1">Outcome</span>
                      <p className="text-[var(--fg-muted)] leading-relaxed">{d.outcome}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border)]/40 flex justify-end">
                  <button
                    onClick={(e) => handleViewPrototype(e, d.screen as any, d.highlight)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white font-bold rounded-lg transition-all text-[10px] cursor-pointer"
                  >
                    <Play size={10} className="fill-current" />
                    Test Drive Screen
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ==========================================
// 4. RESEARCH PROCESS VISUAL TIMELINE
// ==========================================
export function RadiologyResearchTimeline() {
  const steps = [
    { label: 'Problem Discovery', tag: 'Legacy Auditing' },
    { label: 'Stakeholder Interviews', tag: '14 Clinicians' },
    { label: 'Research Phase', tag: 'Observation' },
    { label: 'Pain Point Analysis', tag: 'TAT & Clicks Mapping' },
    { label: 'Workflow Mapping', tag: 'Legacy PACS' },
    { label: 'Design Exploration', tag: 'Wireframing' },
    { label: 'Prototype Drafts', tag: 'Fictional Sandbox' },
    { label: 'Clinician Validation', tag: 'Feedback Loop' },
    { label: 'Final Solution', tag: 'Production Handover' }
  ]

  return (
    <div className="w-full my-12 overflow-x-auto pb-4 select-none">
      <div className="flex gap-4 min-w-[1000px] items-center py-2">
        {steps.map((s, idx) => (
          <Fragment key={s.label}>
            <div className="flex-1 bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-4 text-center hover:border-[var(--color-brand-500)]/40 transition hover:-translate-y-1">
              <span className="text-[10px] font-bold text-[var(--fg-subtle)] font-mono block mb-1">Step 0{idx + 1}</span>
              <h4 className="text-xs font-bold text-[var(--fg)] mb-1 leading-snug">{s.label}</h4>
              <span className="inline-block px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[9px] text-[var(--color-brand-400)] font-mono mt-1 border border-[var(--border)]/40">
                {s.tag}
              </span>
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
// 5. REDESIGNED USER PERSONAS
// ==========================================
export function RadiologyPersonasV2() {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0)

  const personas = [
    {
      name: 'Dr. Evelyn Carter',
      role: 'Radiologist',
      avatar: '🩺',
      goals: ['Diagnose scans in under 15 minutes', 'Minimize eyes stress from long shifts', 'Instantly check patient historical CT records'],
      pains: ['Frustrated by PACS network lag', 'Manual copy-pasting values causes diagnostic fatigue'],
      responsibilities: ['Clinical image diagnostics', 'Signing off radiology reports', 'Flagging urgent emergency scans'],
      tasks: ['Prior scan review', 'Voice report dictation'],
      extra: 'Spends 90% of her working shifts inside the image viewer. Prefers high density dark layouts but needs clean templates.'
    },
    {
      name: 'Marcus Vance',
      role: 'Technologist',
      avatar: '⚡',
      goals: ['Process 20 patients per scanner daily', 'Validate imaging QA parameters instantly', 'Verify scan order labels'],
      pains: ['Confusing imaging protocol guidelines', 'Missing EMR record metadata'],
      responsibilities: ['Operating scanning machines', 'Uploading files to PACS databases', 'Patient positioning safety'],
      tasks: ['Acquisition protocols', 'QA scans verification'],
      extra: 'Responsible for input parameters. Spends most of his time standing near physical scanner dashboards.'
    },
    {
      name: 'Sarah Jenkins',
      role: 'Administrative Staff',
      avatar: '📋',
      goals: ['Minimize patient check-in wait times', 'Distribute scanner queues evenly', 'Verify billing code logs'],
      pains: ['Manually tracking radiologist shift assignments', 'Patient schedule backlog overlaps'],
      responsibilities: ['Front desk patient registry', 'Scanner allocation logs', 'Insurance validations'],
      tasks: ['Intake logs', 'Queue assignments'],
      extra: 'Coordinates logistics. Needs clean operational overview cards to prevent schedule overlaps.'
    },
    {
      name: 'Dr. Arthur Pendelton',
      role: 'Clinical Leadership',
      avatar: '💼',
      goals: ['Achieve scan turnaround time goals', 'Optimize scanner machine allocation', 'Pass auditing evaluations'],
      pains: ['Lack of department metrics indicators', 'High clinical diagnostic correction loops'],
      responsibilities: ['Managing diagnostic teams', 'Scanner resource scheduling', 'Department statistics monitoring'],
      tasks: ['Quality performance checks', 'Resource allocation'],
      extra: 'Monitors long-term metrics. Requires simple charts and KPI cards to justify scanner investments.'
    }
  ]

  const handleToggle = (idx: number) => {
    setExpandedIdx(expandedIdx === idx ? null : idx)
  }

  return (
    <div className="space-y-4 my-10 select-none max-w-4xl mx-auto text-xs">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {personas.map((p, idx) => {
          const isExpanded = expandedIdx === idx
          return (
            <div
              key={p.name}
              onClick={() => handleToggle(idx)}
              className={cn(
                "border rounded-[var(--radius-xl)] p-5 cursor-pointer transition-all duration-300 flex flex-col justify-between select-none md:col-span-1",
                isExpanded 
                  ? "bg-[var(--bg-muted)]/40 border-[var(--color-brand-500)]/50 shadow-lg md:scale-[1.02]" 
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
                    <span className="text-emerald-400 font-semibold tracking-wider uppercase text-[9px] block mb-1">Responsibilities</span>
                    <p className="text-[var(--fg-muted)] leading-relaxed">{p.responsibilities.join(', ')}</p>
                  </div>
                  <div className="bg-[var(--bg-muted)]/50 p-2.5 rounded-lg border border-[var(--border)] text-[10px] text-[var(--fg-muted)] italic">
                    {p.extra}
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-[10px] text-[var(--fg-subtle)] italic truncate">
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
// 6. REDESIGNED USER JOURNEY
// ==========================================
export function RadiologyJourneyV2() {
  const steps = [
    {
      stage: 'Patient Intake',
      icon: UserPlus,
      goal: 'Register patient with clean EMR records.',
      pain: 'Long wait times at reception check-in.',
      opp: 'Auto-sync clinical order cards directly to worklist.'
    },
    {
      stage: 'Queue Routing',
      icon: Calendar,
      goal: 'Map patients to correct scanner slot.',
      pain: 'Manual queue updates cause schedule overlaps.',
      opp: 'AI scan sort rules based on triage signals.'
    },
    {
      stage: 'Scan Acquisition',
      icon: Activity,
      goal: 'Conduct CT scan imaging safely.',
      pain: 'System lags when uploading heavy DICOM folders.',
      opp: 'Parallel slice upload directly to PACS.'
    },
    {
      stage: 'Triage Sorting',
      icon: AlertTriangle,
      goal: 'Classify critical cases automatically.',
      pain: 'Urgent trauma cases get cataloged at the bottom.',
      opp: 'Pulsing rose color markers for critical cases.'
    },
    {
      stage: 'PACS Diagnostic',
      icon: Eye,
      goal: 'Inspect pathology scans in viewer.',
      pain: 'Overlay controls clutter image workspace.',
      opp: 'Collapsible sidebars with measurement tools.'
    },
    {
      stage: 'Report compilation',
      icon: FileText,
      goal: 'Compile reports with macro autocompletes.',
      pain: 'Copying measurements causes error codes.',
      opp: 'Automatic measurement input values.'
    },
    {
      stage: 'Verification Sign-off',
      icon: FileSignature,
      goal: 'Finalize and route signed reports to EMR.',
      pain: 'Required metrics fields are skipped.',
      opp: 'Structured report checklists prevent empty fields.'
    },
    {
      stage: 'PACS Archival',
      icon: Archive,
      goal: 'Store records in database databases.',
      pain: 'Archive retrieval is slow for comparison.',
      opp: 'Intelligent compression rules for prior scans.'
    }
  ]

  return (
    <div className="w-full my-12 overflow-x-auto pb-4 select-none">
      <div className="flex gap-5 min-w-[1000px] items-stretch">
        {steps.map((s, idx) => {
          const Icon = s.icon
          return (
            <Fragment key={s.stage}>
              <div className="flex-1 bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-5 flex flex-col justify-between hover:border-[var(--color-brand-500)]/30 transition hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold text-[var(--fg-subtle)] font-mono">0{idx + 1}</span>
                    <Icon size={16} className="text-[var(--color-brand-500)]" />
                  </div>
                  <h4 className="text-xs font-bold text-[var(--fg)] mb-3">{s.stage}</h4>
                  
                  <div className="space-y-2 text-[10px]">
                    <div>
                      <span className="text-[var(--color-brand-400)] font-bold tracking-wider uppercase text-[8px] block">Goal</span>
                      <p className="text-[var(--fg-muted)] leading-snug">{s.goal}</p>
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
          )
        })}
      </div>
    </div>
  )
}

// ==========================================
// 7. INTERACTIVE SVG FLOWCHART WITH ZOOM/PAN
// ==========================================
export function RadiologyFlowV2() {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const isDragging = useRef(false)
  const dragStart = useRef({ x: 0, y: 0 })

  const nodesInfo: Record<string, { title: string; desc: string }> = {
    ingest: { title: 'PACS Scan Ingestion', desc: 'Scan files uploaded from local CT scanners into the centralized database cloud server.' },
    triage: { title: 'AI Priority Classifier', desc: 'Triage logic sorts incoming scans, checking for critical trauma signatures automatically.' },
    critAlert: { title: 'Trauma Alert Dispatch', desc: 'Urgent notification overlays pop up on senior radiologist dashboards.' },
    view: { title: 'Diagnostic PACS Review', desc: 'Scan opened inside the zero-distraction medical image viewer canvas.' },
    draft: { title: 'Structured Report Compilation', desc: 'Draft reports using voice dictation and autocomplete macros.' },
    check: { title: 'Checklist Verification', desc: 'System checks for required measurements and patient identifiers.' },
    sign: { title: 'EMR Signed Handoff', desc: 'Signed off report saved, triggering notification emails to clinic doctors.' }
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

            {/* Ingestion Node */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('ingest')}>
              <rect x="10" y="30" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'ingest' ? '#3b82f6' : '#1e293b'} strokeWidth="1.5" />
              <text x="50" y="47" textAnchor="middle" fill="#f8fafc" fontWeight="bold">PACS Ingestion</text>
            </g>

            {/* AI Triage Classifier */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('triage')}>
              <rect x="110" y="30" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'triage' ? '#3b82f6' : '#1e293b'} strokeWidth="1.5" />
              <text x="150" y="47" textAnchor="middle" fill="#f8fafc" fontWeight="bold">AI Classifier</text>
            </g>

            {/* Trauma alert dispatch */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('critAlert')}>
              <rect x="110" y="95" width="80" height="30" rx="6" fill="#450a0a" stroke={selectedNode === 'critAlert' ? '#f43f5e' : '#991b1b'} strokeWidth="1.5" />
              <text x="150" y="112" textAnchor="middle" fill="#ffe4e6" fontWeight="bold">Trauma Dispatch</text>
            </g>

            {/* Diagnostic review viewer */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('view')}>
              <rect x="10" y="95" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'view' ? '#3b82f6' : '#1e293b'} strokeWidth="1.5" />
              <text x="50" y="112" textAnchor="middle" fill="#f8fafc" fontWeight="bold">PACS Viewer</text>
            </g>

            {/* Draft Report compilation */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('draft')}>
              <rect x="10" y="160" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'draft' ? '#3b82f6' : '#1e293b'} strokeWidth="1.5" />
              <text x="50" y="177" textAnchor="middle" fill="#f8fafc" fontWeight="bold">Structured Draft</text>
            </g>

            {/* Checklist Verification */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('check')}>
              <rect x="110" y="160" width="80" height="30" rx="6" fill="#0f172a" stroke={selectedNode === 'check' ? '#3b82f6' : '#1e293b'} strokeWidth="1.5" />
              <text x="150" y="177" textAnchor="middle" fill="#f8fafc" fontWeight="bold">QA Checklist</text>
            </g>

            {/* Final Signed handoff */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('sign')}>
              <rect x="240" y="160" width="80" height="30" rx="6" fill="#064e3b" stroke={selectedNode === 'sign' ? '#10b981' : '#047857'} strokeWidth="1.5" />
              <text x="280" y="177" textAnchor="middle" fill="#ecfdf5" fontWeight="bold">Signed Handoff</text>
            </g>
          </svg>
        </div>
      </div>

      {/* Selected Node Drawer */}
      <div className="bg-[var(--bg-muted)]/50 border border-[var(--border)] rounded-xl p-4 min-h-[70px] text-xs">
        {selectedNode ? (
          <div>
            <h4 className="font-bold text-[var(--color-brand-400)] mb-0.5">{nodesInfo[selectedNode].title}</h4>
            <p className="text-[var(--fg-muted)] leading-relaxed">{nodesInfo[selectedNode].desc}</p>
          </div>
        ) : (
          <div className="text-[var(--fg-subtle)] italic text-center py-2 flex items-center justify-center gap-1.5">
            <HelpCircle size={14} />
            <span>Click any node in the flowchart above to review detailed data pathways.</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ==========================================
// 8. STATEFUL EXPANDABLE IA TREE DIAGRAM
// ==========================================
export function RadiologyIAV2() {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    root: true,
    dashboard: true,
    studies: true,
    viewer: true,
    reporting: false,
    analytics: false,
    admin: false,
    settings: false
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
        {renderNodeHeader('root', 'MediGrid Enterprise PACS Portal')}
        
        {expandedNodes.root && (
          <div className="pl-6 border-l border-[var(--border)] space-y-4 pt-2">
            {/* Dashboard */}
            <div>
              {renderNodeHeader('dashboard', '├── Dashboard (Operations)')}
              {expandedNodes.dashboard && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('db_kpi', '├── KPI Metric cards', true)}
                  {renderNodeHeader('db_alerts', '├── Trauma alert banners', true)}
                  {renderNodeHeader('db_queue', '└── Prioritized active cases queue', true)}
                </div>
              )}
            </div>

            {/* Studies */}
            <div>
              {renderNodeHeader('studies', '├── Studies (Worklists)')}
              {expandedNodes.studies && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('st_search', '├── Multi-modal search queries', true)}
                  {renderNodeHeader('st_filters', '├── Modality filter chips', true)}
                  {renderNodeHeader('st_actions', '└── Bulk assignment actions', true)}
                </div>
              )}
            </div>

            {/* Viewer */}
            <div>
              {renderNodeHeader('viewer', '├── Viewer (Image Canvas)')}
              {expandedNodes.viewer && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('vw_slice', '├── Slice panel', true)}
                  {renderNodeHeader('vw_calip', '├── Caliper measurement ruler', true)}
                  {renderNodeHeader('vw_priors', '└── Collapsible prior studies list', true)}
                </div>
              )}
            </div>

            {/* Reporting */}
            <div>
              {renderNodeHeader('reporting', '├── Reporting (Editor)')}
              {expandedNodes.reporting && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('rp_template', '├── Template selectors list', true)}
                  {renderNodeHeader('rp_suggest', '├── Autocomplete phrases suggestions', true)}
                  {renderNodeHeader('rp_check', '└── Validation parameters checks', true)}
                </div>
              )}
            </div>

            {/* Analytics */}
            <div>
              {renderNodeHeader('analytics', '├── Analytics (Metrics)')}
              {expandedNodes.analytics && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('an_vol', '├── Volume metrics graphs', true)}
                  {renderNodeHeader('an_tat', '└── Turnaround time charts', true)}
                </div>
              )}
            </div>

            {/* Admin */}
            <div>
              {renderNodeHeader('admin', '├── Administration (Roles)')}
              {expandedNodes.admin && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('ad_roles', '├── Role permissions matrix', true)}
                  {renderNodeHeader('ad_pacs', '└── Connected PACS configs', true)}
                </div>
              )}
            </div>

            {/* Settings */}
            <div>
              {renderNodeHeader('settings', '└── Settings (Global Preferences)')}
              {expandedNodes.settings && (
                <div className="pl-6 border-l border-[var(--border)]/60 space-y-1.5 pt-1">
                  {renderNodeHeader('se_port', '├── AETITLE Port inputs', true)}
                  {renderNodeHeader('se_ai', '└── AI assist toggle toggles', true)}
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
// 9. TABBED DESIGN SYSTEM SHOWCASE
// ==========================================
export function RadiologyDesignSystemV2() {
  const [activeDsTab, setActiveDsTab] = useState<'foundations' | 'components' | 'patterns'>('foundations')
  const [showModal, setShowModal] = useState(false)

  return (
    <div className="my-12 bg-[var(--bg-muted)]/20 border border-[var(--border)] rounded-[var(--radius-xl)] p-6 select-none relative max-w-4xl mx-auto">
      {/* Design System Tabs */}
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
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">01. Colors Specs</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Primary Blue', hex: '#2563eb', bg: 'bg-blue-600' },
                { name: 'Trauma Rose', hex: '#e11d48', bg: 'bg-rose-600' },
                { name: 'Warning Amber', hex: '#d97706', bg: 'bg-amber-600' },
                { name: 'Canvas Slate', hex: '#0f172a', bg: 'bg-slate-900' }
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
                  <span className="text-[8px] font-mono text-[var(--fg-subtle)]">UI / Header Bold</span>
                  <div className="text-sm font-bold text-[var(--fg)]">Study Queue Worklist</div>
                </div>
                <div>
                  <span className="text-[8px] font-mono text-[var(--fg-subtle)]">UI / Body Regular</span>
                  <div className="text-[var(--fg-muted)] leading-normal">Enter DICOM measurements using rule templates.</div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-2">03. Spacing Grid</h4>
              <div className="flex items-center gap-3 bg-[var(--bg-muted)]/40 p-3.5 border border-[var(--border)]/60 rounded-xl">
                <div className="h-4 w-4 bg-[var(--color-brand-500)] rounded flex items-center justify-center text-[8px] font-bold text-white">4</div>
                <div className="h-8 w-8 bg-[var(--color-brand-500)] rounded flex items-center justify-center text-[8px] font-bold text-white">8</div>
                <div className="h-12 w-12 bg-[var(--color-brand-500)] rounded flex items-center justify-center text-[8px] font-bold text-white">12</div>
                <span className="text-[10px] text-[var(--fg-subtle)]">Structured layout values configured on a strict 4px grid.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeDsTab === 'components' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--fg-muted)]">
          <div>
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">01. Form Controls</h4>
            <div className="space-y-3 bg-[var(--bg-muted)]/40 p-4 border border-[var(--border)] rounded-xl">
              <input type="text" placeholder="Active input textfield..." className="w-full bg-[var(--bg)] border border-blue-500/60 rounded-lg px-3 py-1.5 text-[11px] text-slate-300 focus:outline-none" />
              <select className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-[11px] text-slate-400 focus:outline-none">
                <option>Active select dropdown...</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-2">02. Buttons & Badges</h4>
              <div className="flex flex-wrap gap-2.5 bg-[var(--bg-muted)]/40 p-3.5 border border-[var(--border)] rounded-xl">
                <button className="px-3 py-1 bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white rounded text-[10px] font-bold cursor-pointer">Primary</button>
                <button className="px-3 py-1 bg-[var(--bg)] hover:bg-[var(--bg-muted)] text-[var(--fg)] border border-[var(--border)] rounded text-[10px] font-bold cursor-pointer">Secondary</button>
                <span className="px-2.5 py-1 text-[9px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full">Critical</span>
                <span className="px-2.5 py-1 text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">Completed</span>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-2">03. Overlays</h4>
              <div className="bg-[var(--bg-muted)]/40 p-3.5 border border-[var(--border)] rounded-xl flex items-center justify-between">
                <span className="text-[10px] text-[var(--fg-subtle)]">Modal dialog popup template:</span>
                <button 
                  onClick={() => setShowModal(true)}
                  className="px-3.5 py-1.5 bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white rounded-lg text-[10px] font-bold cursor-pointer"
                >
                  Launch Dialog
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeDsTab === 'patterns' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--fg-muted)]">
          <div>
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">01. Search & Filters</h4>
            <div className="bg-[var(--bg-muted)]/40 p-4 border border-[var(--border)] rounded-xl space-y-3.5">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" defaultValue="Marcus" className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg pl-8 pr-3 py-1 text-[10px] text-slate-300 focus:outline-none" />
              </div>
              <div className="flex gap-1.5 bg-[var(--bg)] p-0.5 rounded-lg border border-[var(--border)] w-fit">
                <span className="px-2 py-0.5 bg-blue-600 text-white text-[9px] font-semibold rounded">All</span>
                <span className="px-2 py-0.5 text-slate-500 text-[9px] font-semibold">CT</span>
                <span className="px-2 py-0.5 text-slate-500 text-[9px] font-semibold">MRI</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-[var(--fg-subtle)] uppercase tracking-widest mb-3">02. Data Tables</h4>
            <div className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-xl overflow-hidden shadow-inner">
              <table className="w-full text-left text-[10px] border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-slate-500 border-b border-[var(--border)]">
                    <th className="p-2.5">Patient</th>
                    <th className="p-2.5">Modality</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--border)]/50 hover:bg-[var(--bg-muted)]/40">
                    <td className="p-2.5 font-bold text-slate-300">Arthur Pendelton</td>
                    <td className="p-2.5">CT</td>
                    <td className="p-2.5 text-rose-400">Unread</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Render Dialog overlay when active */}
      {showModal && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 rounded-[var(--radius-xl)]">
          <div className="bg-white text-slate-800 border border-slate-200 rounded-xl p-5 max-w-sm w-full shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Info size={14} className="text-blue-600" />
                Validation Checklist Handoff
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed mb-4">
              All structured report measurements and patient checks have been validated. Do you wish to sign and save report output files to PACS archive?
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
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 rounded text-[10px] font-bold text-white cursor-pointer"
              >
                Sign & Finalize
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ==========================================
// 10. EDITORIAL REFLECTION QUOTE
// ==========================================
export function RadiologyReflection() {
  return (
    <blockquote className="border-l-4 border-[var(--color-brand-500)] pl-6 py-4 my-10 bg-[var(--bg-muted)]/30 rounded-r-xl max-w-3xl mx-auto select-none">
      <p className="text-lg md:text-xl font-bold text-[var(--fg)] leading-relaxed italic">
        "Designing medical software requires balancing data density with clarity. The breakthrough was discovering that radiologists don't need a simpler interface—they need a more structured and predictable hierarchy to support rapid diagnostics."
      </p>
      <cite className="block text-[10px] text-[var(--fg-subtle)] font-bold uppercase tracking-widest mt-3 not-italic">
        — AI Lead Product Designer, MediGrid Redesign
      </cite>
    </blockquote>
  )
}

// ==========================================
// 11. IMPACT METRIC CARDS
// ==========================================
export function RadiologyImpact() {
  const metrics = [
    {
      title: 'TAT Acceleration',
      val: '35% Faster',
      desc: 'Critical case reports are finalized faster through automated AI priority sorting and alerts.'
    },
    {
      title: 'Click Reductions',
      val: '4.2m Saved',
      desc: 'Reduced overall mouse mileage per scan by nesting diagnostics side-by-side with PACS viewers.'
    },
    {
      title: 'Transcription Loops',
      val: '0 Errors',
      desc: 'Eliminated transcription value discrepancies by synchronizing caliper tool parameters directly into templates.'
    },
    {
      title: 'Installation Onboarding',
      val: '60% Fewer Calls',
      desc: 'Simplified servers settings for clinical technicians using progressive disclosure interfaces.'
    },
    {
      title: 'User Satisfaction',
      val: '40% Increase',
      desc: 'Enhanced radiologist shift comfort by structuring interfaces into distraction-free collapsible panels.'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 my-10 select-none">
      {metrics.map((m) => (
        <div key={m.title} className="bg-[var(--bg-muted)]/40 border border-[var(--border)] rounded-[var(--radius-xl)] p-5 hover:border-[var(--color-brand-500)]/30 transition hover:-translate-y-1">
          <span className="text-[9px] font-bold text-[var(--fg-subtle)] uppercase tracking-wider block mb-1">{m.title}</span>
          <div className="text-xl font-black text-[var(--color-brand-400)] mt-0.5">{m.val}</div>
          <p className="text-[10px] text-[var(--fg-muted)] mt-2 leading-relaxed">{m.desc}</p>
        </div>
      ))}
    </div>
  )
}

// ==========================================
// 12. LOCK-ICON NDA NOTICE CARD
// ==========================================
export function RadiologyNDANotice() {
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
// 13. STICKY PROTOTYPE LAUNCHER (SCROLL)
// ==========================================
export function RadiologyStickyCTA() {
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
    const el = document.getElementById('interactive-prototype-container')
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
