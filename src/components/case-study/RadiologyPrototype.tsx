import { useState, useEffect } from 'react'
import { 
  Search, Shield, Users, Settings, Database, Activity, FileText, 
  Layers, Eye, CheckCircle2, TrendingUp, Clock, AlertTriangle, Filter, Maximize2, X, Menu
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRadiology } from './RadiologyContext'

interface PrototypeProps {
  screen: 'dashboard' | 'worklist' | 'viewer' | 'reporting' | 'analytics' | 'admin' | 'settings' | 'components' | 'showcase' | 'workflow'
  interactive?: boolean
  className?: string
  showLaunchButtons?: boolean
}

// Fictional Platform Name: MediGrid
export function RadiologyPrototype({ screen, interactive = true, className, showLaunchButtons = true }: PrototypeProps) {
  const context = useRadiology()
  
  // Use context state if available, otherwise local state (for homepage mockup etc.)
  const [localActiveTab, setLocalActiveTab] = useState(screen)
  const activeTab = context ? context.activeScreen : localActiveTab
  const setActiveTab = context 
    ? (tab: any) => context.setPrototypeState(tab, null) 
    : (setLocalActiveTab as any)

  const highlightedFeature = context ? context.highlightedFeature : null
  
  // Fullscreen state: use context if available, otherwise local state
  const [localIsFullScreen, setLocalIsFullScreen] = useState(false)
  const isFullScreen = context ? context.isFullscreen : localIsFullScreen
  const setIsFullScreen = context 
    ? (val: boolean) => context.setIsFullscreen(val) 
    : setLocalIsFullScreen

  const [searchQuery, setSearchQuery] = useState('')
  const [modalityFilter, setModalityFilter] = useState('All')
  const [hoveredAnnotation, setHoveredAnnotation] = useState<string | null>(null)
  
  // Mobile UI States
  const [showMobileNav, setShowMobileNav] = useState(false)
  const [viewerLeftOpen, setViewerLeftOpen] = useState(false)
  const [viewerRightOpen, setViewerRightOpen] = useState(false)

  // Clear highlight after 5 seconds
  useEffect(() => {
    if (context && context.highlightedFeature) {
      const timer = setTimeout(() => {
        context.setPrototypeState(context.activeScreen, null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [context?.highlightedFeature])

  const annotations: Record<string, { title: string; desc: string; pos: string }> = {
    reduced_nav: {
      title: 'Reduced Navigation',
      desc: 'Single-click access to core patient details and reporting tools without switching tabs.',
      pos: 'top-4 right-4'
    },
    task_priority: {
      title: 'Task Prioritization',
      desc: 'AI-assisted sorting automatically places critical, unread trauma cases at the top of the queue.',
      pos: 'top-20 left-12'
    },
    better_hierarchy: {
      title: 'Better Hierarchy',
      desc: 'High-contrast indicators and visual grouping distinguish status alerts from normal studies.',
      pos: 'bottom-20 right-12'
    },
    discoverability: {
      title: 'Improved Discoverability',
      desc: 'Unified global search with multi-modal filters accessible at any point in the workflow.',
      pos: 'top-3 left-1/3'
    },
    disclosure: {
      title: 'Progressive Disclosure',
      desc: 'Detailed system metrics and connections hidden under nested cards to keep administration clean.',
      pos: 'bottom-12 left-6'
    },
    faster_decisions: {
      title: 'Faster Decision Making',
      desc: 'Voice dictation, autocomplete macros, and checklist validation save up to 4 minutes per report.',
      pos: 'bottom-4 right-1/4'
    }
  }

  // Fictional Case Study data
  const studies = [
    { id: '102-A', patient: 'Arthur Pendelton', age: '54', modality: 'CT', exam: 'Chest w/ Contrast', priority: 'Critical', time: '12m ago', status: 'Unread', region: 'Thorax' },
    { id: '204-B', patient: 'Sarah Jenkins', age: '32', modality: 'MRI', exam: 'Brain (Stroke Protocol)', priority: 'High', time: '24m ago', status: 'In Progress', region: 'Head' },
    { id: '109-C', patient: 'Marcus Aurelius', age: '68', modality: 'XR', exam: 'L-Spine 2 Views', priority: 'Normal', time: '1h ago', status: 'Unread', region: 'Spine' },
    { id: '312-D', patient: 'Diana Prince', age: '29', modality: 'CT', exam: 'Abdomen & Pelvis', priority: 'Normal', time: '2h ago', status: 'Completed', region: 'Abdomen' },
  ]

  // Render Helper for Annotations
  const renderAnnotation = (key: string) => {
    const ann = annotations[key]
    if (!ann) return null
    return (
      <div className={cn("absolute z-50 pointer-events-auto", ann.pos)}>
        <div 
          className="relative flex items-center"
          onMouseEnter={() => setHoveredAnnotation(key)}
          onMouseLeave={() => setHoveredAnnotation(null)}
        >
          <button className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-lg animate-pulse hover:scale-110 hover:bg-blue-700 transition-all border border-white">
            i
          </button>
          {hoveredAnnotation === key && (
            <div className="absolute left-6 top-1/2 -translate-y-1/2 w-64 bg-slate-900 text-slate-100 rounded-lg p-3 text-xs shadow-xl border border-slate-700 z-50 pointer-events-none">
              <p className="font-bold text-blue-400 mb-0.5">{ann.title}</p>
              <p className="opacity-90">{ann.desc}</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Sidebar Layout for Desktop
  const renderSidebar = () => (
    <aside className="w-56 bg-slate-900 text-slate-400 flex flex-col border-r border-slate-800 h-full select-none shrink-0 hidden md:flex">
      <div className="p-4 border-b border-slate-800 flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
          MG
        </div>
        <span className="font-semibold text-slate-200 text-sm">MediGrid Enterprise</span>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => interactive && setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 text-xs rounded-lg transition-all font-medium text-left cursor-pointer",
                isActive 
                  ? "bg-slate-800 text-white border border-slate-700" 
                  : "hover:bg-slate-800/40 hover:text-slate-200"
              )}
            >
              <Icon size={16} className={isActive ? "text-blue-500" : "opacity-70"} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
      <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 text-center">
        v3.4.1 (NDA Recreation)
      </div>
    </aside>
  )

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'worklist', label: 'Study Worklist', icon: Layers },
    { id: 'viewer', label: 'Medical Image Viewer', icon: Eye },
    { id: 'reporting', label: 'Reporting Workspace', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'admin', label: 'Administration', icon: Shield },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  // Content Area Switcher
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="p-4 sm:p-6 space-y-6 relative h-full overflow-y-auto">
            {renderAnnotation('task_priority')}
            {renderAnnotation('reduced_nav')}

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-800">Operations Dashboard</h1>
                <p className="text-xs text-slate-500">Live department metrics and critical scan queues.</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Connected to PACS</span>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">Trauma Alerts</span>
                  <AlertTriangle className="text-rose-500" size={18} />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-slate-800">3 Pending</div>
                <p className="text-[10px] text-rose-500 font-semibold mt-1">▲ Critical urgency protocol active</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">Avg Turnaround Time</span>
                  <Clock className="text-blue-500" size={18} />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-slate-800">18.4 mins</div>
                <p className="text-[10px] text-emerald-500 font-semibold mt-1">▼ 4.2 mins saved (AI Workflow)</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">Active Radiologists</span>
                  <Users className="text-slate-500" size={18} />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-slate-800">8 / 10</div>
                <p className="text-[10px] text-slate-400 mt-1">Optimal queue load balancing</p>
              </div>
            </div>

            {/* Urgent Work Queue Table */}
            <div className={cn(
              "bg-white border rounded-xl shadow-sm overflow-hidden transition-all duration-500",
              highlightedFeature === 'task_priority' ? "border-blue-500 shadow-lg shadow-blue-500/10 ring-4 ring-blue-500/20" : "border-slate-200"
            )}>
              <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Prioritized Action Queue</h2>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-600 rounded">Auto-sort: ON</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <th className="p-3">Patient</th>
                      <th className="p-3">Modality</th>
                      <th className="p-3">Urgency</th>
                      <th className="p-3">Queue Time</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studies.slice(0, 3).map((study) => (
                      <tr key={study.id} className="hover:bg-slate-50/80">
                        <td className="p-3 font-semibold text-slate-800">{study.patient}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">{study.modality}</span>
                        </td>
                        <td className="p-3">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[9px] font-bold",
                            study.priority === 'Critical' ? "bg-rose-50 text-rose-600 border border-rose-100" :
                            study.priority === 'High' ? "bg-amber-50 text-amber-600 border border-amber-100" :
                            "bg-slate-100 text-slate-600"
                          )}>
                            {study.priority}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500">{study.time}</td>
                        <td className="p-3">
                          <span className="flex items-center gap-1.5 text-slate-600">
                            <span className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              study.status === 'Unread' ? "bg-rose-500 animate-pulse" : "bg-amber-500"
                            )} />
                            {study.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button onClick={() => interactive && setActiveTab('viewer')} className="px-3 py-1 bg-blue-600 text-white rounded text-[10px] font-semibold hover:bg-blue-700 transition cursor-pointer">
                            Load Study
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      case 'worklist':
        return (
          <div className="p-4 sm:p-6 space-y-6 relative h-full overflow-y-auto">
            {renderAnnotation('discoverability')}

            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-800">Study Worklist</h1>
              <p className="text-xs text-slate-500">Search and filter active cases across the PACS server network.</p>
            </div>

            {/* Filter Bar */}
            <div className={cn(
              "flex flex-col sm:flex-row gap-3 bg-white p-3 border rounded-xl shadow-sm transition-all duration-500",
              highlightedFeature === 'discoverability' ? "border-blue-500 shadow-lg shadow-blue-500/10 ring-4 ring-blue-500/20" : "border-slate-200"
            )}>
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search patient, ID, modality, or region..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center">
                <Filter size={14} className="text-slate-400" />
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  {['All', 'CT', 'MRI', 'XR'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setModalityFilter(f)}
                      className={cn(
                        "px-2.5 py-1 text-[10px] font-semibold rounded-md transition cursor-pointer",
                        modalityFilter === f ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Worklist Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[650px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <th className="p-3">Patient Details</th>
                      <th className="p-3">ID</th>
                      <th className="p-3">Modality</th>
                      <th className="p-3">Anatomical Region</th>
                      <th className="p-3">Urgency</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studies
                      .filter(s => {
                        if (modalityFilter !== 'All' && s.modality !== modalityFilter) return false
                        if (searchQuery) {
                          const query = searchQuery.toLowerCase()
                          return s.patient.toLowerCase().includes(query) || s.id.toLowerCase().includes(query) || s.modality.toLowerCase().includes(query) || s.region.toLowerCase().includes(query)
                        }
                        return true
                      })
                      .map((study) => (
                        <tr key={study.id} className="hover:bg-slate-50/80">
                          <td className="p-3">
                            <div className="font-semibold text-slate-800">{study.patient}</div>
                            <div className="text-[10px] text-slate-400">Age: {study.age}</div>
                          </td>
                          <td className="p-3 text-slate-500 font-mono">{study.id}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">{study.modality}</span>
                          </td>
                          <td className="p-3 text-slate-600">{study.region}</td>
                          <td className="p-3">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-bold",
                              study.priority === 'Critical' ? "bg-rose-50 text-rose-600 border border-rose-100" :
                              study.priority === 'High' ? "bg-amber-50 text-amber-600 border border-amber-100" :
                              "bg-slate-100 text-slate-600"
                            )}>
                              {study.priority}
                            </span>
                          </td>
                          <td className="p-3">
                            <span className="flex items-center gap-1.5 text-slate-600">
                              <span className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                study.status === 'Unread' ? "bg-rose-500 animate-pulse" :
                                study.status === 'In Progress' ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
                              )} />
                              {study.status}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button onClick={() => interactive && setActiveTab('viewer')} className="px-3 py-1 bg-slate-800 text-slate-100 rounded text-[10px] font-semibold hover:bg-slate-900 transition cursor-pointer">
                              Review
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      case 'viewer':
        return (
          <div className="flex h-full relative overflow-hidden bg-slate-950 text-slate-100">
            {renderAnnotation('better_hierarchy')}

            {/* Floating sidebar toggles for mobile viewports */}
            <div className="absolute top-12 left-4 z-40 md:hidden flex gap-2">
              <button 
                onClick={() => setViewerLeftOpen(!viewerLeftOpen)} 
                className="px-2.5 py-1 bg-slate-900 border border-slate-700 text-[10px] font-bold rounded text-slate-300 active:bg-slate-800"
              >
                {viewerLeftOpen ? 'Close Priors' : 'Priors (CT)'}
              </button>
              <button 
                onClick={() => setViewerRightOpen(!viewerRightOpen)} 
                className="px-2.5 py-1 bg-slate-900 border border-slate-700 text-[10px] font-bold rounded text-slate-300 active:bg-slate-800"
              >
                {viewerRightOpen ? 'Close Tools' : 'Tools Panel'}
              </button>
            </div>

            {/* Left Collapsible Panel (Responsive Overlay on Mobile) */}
            <div className={cn(
              "w-48 bg-slate-900 border-r flex flex-col h-full shrink-0 select-none transition-all duration-300 z-30",
              "absolute md:relative inset-y-0 left-0 md:translate-x-0",
              viewerLeftOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
              highlightedFeature === 'better_hierarchy' ? "border-blue-500 shadow-lg shadow-blue-500/10 ring-4 ring-blue-500/20" : "border-slate-800"
            )}>
              <div className="p-3 border-b border-slate-850 text-[10px] font-semibold text-slate-500 uppercase tracking-wider pt-12 md:pt-3">
                Prior Studies (CT)
              </div>
              <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                <div className="bg-slate-800/80 border border-slate-700/60 rounded-lg p-2.5">
                  <div className="text-[10px] text-slate-400 font-semibold">14-Mar-2025</div>
                  <div className="text-xs font-bold text-slate-200 mt-0.5">CT Thorax w/ Contrast</div>
                  <div className="text-[9px] text-emerald-500 font-semibold mt-1">Normal baseline</div>
                </div>
                <div className="bg-slate-800/40 border border-transparent rounded-lg p-2.5 hover:bg-slate-800/60 transition cursor-pointer">
                  <div className="text-[10px] text-slate-500 font-semibold">02-Nov-2023</div>
                  <div className="text-xs font-semibold text-slate-300 mt-0.5">XR Chest 2 views</div>
                  <div className="text-[9px] text-slate-400 mt-1">Mild consolidation</div>
                </div>
              </div>
            </div>

            {/* Image Viewer Area */}
            <div className="flex-1 flex flex-col h-full relative bg-black">
              <div className="bg-slate-900/90 border-b border-slate-850 p-2 flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-100 text-xs sm:text-sm">Arthur Pendelton</span>
                  <span className="text-slate-500 hidden sm:inline-block">|</span>
                  <span className="font-mono text-slate-400 text-[10px] sm:text-xs hidden sm:inline-block">ID: 102-A</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[9px]">Slice 114 / 240</span>
                  <Maximize2 size={14} className="hover:text-white cursor-pointer" />
                </div>
              </div>

              {/* Main Medical Scan Mockup */}
              <div className="flex-1 flex items-center justify-center p-4 relative">
                <div className="aspect-square w-52 h-52 sm:w-72 sm:h-72 border border-slate-800 rounded-full relative overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-4 rounded-full border border-slate-900 border-dashed opacity-40" />
                  <svg className="w-40 h-40 sm:w-56 sm:h-56 text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                    <path d="M20,20 C5,40 5,60 20,80 C35,70 30,30 20,20 Z" opacity="0.3" />
                    <path d="M80,20 C95,40 95,60 80,80 C65,70 70,30 80,20 Z" opacity="0.3" />
                    <circle cx="38" cy="45" r="5" className="fill-slate-700 animate-pulse" />
                    <line x1="38" y1="45" x2="52" y2="45" stroke="var(--color-brand-500)" strokeWidth="1" strokeDasharray="2,2" />
                    <text x="55" y="47" fill="var(--color-brand-400)" fontSize="5" fontWeight="bold">Nodule: 1.4 cm</text>
                  </svg>
                  <div className="absolute left-0 right-0 h-0.5 border-t border-slate-900/60" />
                  <div className="absolute top-0 bottom-0 w-0.5 border-l border-slate-900/60" />
                </div>
                <div className="absolute bottom-4 left-4 text-[10px] text-slate-500 font-mono space-y-0.5">
                  <div>WL: 40 WW: 400</div>
                  <div>Zoom: 100%</div>
                </div>
              </div>
            </div>

            {/* Right Collapsible Annotation Overlay Bar (Responsive Overlay on Mobile) */}
            <div className={cn(
              "w-56 bg-slate-900 border-l flex flex-col h-full shrink-0 select-none transition-all duration-300 z-30",
              "absolute md:relative inset-y-0 right-0 md:translate-x-0",
              viewerRightOpen ? "translate-x-0" : "translate-x-full md:translate-x-0",
              "border-slate-800"
            )}>
              <div className="p-3 border-b border-slate-855 text-[10px] font-semibold text-slate-500 uppercase tracking-wider pt-12 md:pt-3">
                Annotation Tools
              </div>
              <div className="p-3 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <button className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-center font-semibold text-[10px] cursor-pointer">
                    Ruler
                  </button>
                  <button className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-center font-semibold text-[10px] cursor-pointer">
                    Ellipse
                  </button>
                  <button className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-center font-semibold text-[10px] cursor-pointer">
                    Angle
                  </button>
                  <button className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-center font-semibold text-[10px] cursor-pointer">
                    Arrow
                  </button>
                </div>
                <div className="pt-4 border-t border-slate-800">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Selected Annotation</span>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1">
                    <div className="font-bold text-blue-400">Measurement A</div>
                    <div className="text-[10px] text-slate-400">Length: 1.4 cm</div>
                    <div className="text-[9px] text-slate-500">Location: R Lower Lobe</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      case 'reporting':
        return (
          <div className="p-4 sm:p-6 flex flex-col h-full relative overflow-y-auto bg-slate-55">
            {renderAnnotation('faster_decisions')}

            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-800">Reporting Workspace</h1>
                <p className="text-xs text-slate-500">Structured editor with real-time validation and template macros.</p>
              </div>
              <button className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow transition cursor-pointer">
                Sign & Finalize
              </button>
            </div>

            {/* Split Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch flex-1">
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col shadow-sm">
                <div className="mb-4">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Active Template</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none">
                    <option>Chest CT - Normal Contrast</option>
                    <option>Chest CT - Nodule Protocol</option>
                    <option>Spine XR - 2 Views</option>
                  </select>
                </div>

                <div className="flex-grow flex flex-col">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Findings Report</label>
                  <div className={cn(
                    "bg-slate-50 border rounded-lg p-3 flex-1 font-mono text-xs text-slate-700 min-h-[140px] leading-relaxed relative transition-all duration-500",
                    highlightedFeature === 'faster_decisions' ? "border-blue-500 shadow-lg shadow-blue-500/10 ring-4 ring-blue-500/20" : "border-slate-200"
                  )}>
                    <p className="font-semibold text-slate-800 mb-2">CLINICAL INDICATION:</p>
                    <p className="mb-3">Evaluate for lung nodule size changes.</p>
                    <p className="font-semibold text-slate-800 mb-2">FINDINGS:</p>
                    <p>
                      Thoracic aorta is normal in caliber. There is a nodule measuring 1.4 cm in the right lower lobe
                      <span className="bg-blue-100 text-blue-800 font-semibold px-1 rounded animate-pulse cursor-pointer">
                        [TAB to accept: with no significant change from prior scan dated 14-Mar-2025.]
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-5">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Structured Validation</h3>
                  <div className="space-y-2.5">
                    {[
                      { label: 'Patient Identifiers Checked', done: true },
                      { label: 'Comparison Scan Correlated', done: true },
                      { label: 'Trauma/Critical Flag Verified', done: true },
                      { label: 'Required Nodule Dimension Entered', done: true },
                      { label: 'Critical Finding Notification Sent', done: false },
                    ].map((item, index) => (
                      <div key={index} className="flex items-start gap-2.5 text-xs text-slate-700">
                        {item.done ? (
                          <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <div className="h-4 w-4 rounded-full border-2 border-slate-300 shrink-0 mt-0.5" />
                        )}
                        <span className={item.done ? "text-slate-600 line-through opacity-80" : "font-semibold text-slate-800"}>
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Quick Macros</h3>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] text-slate-600 font-medium hover:bg-slate-200 cursor-pointer">Chest Normal</span>
                    <span className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] text-slate-600 font-medium hover:bg-slate-200 cursor-pointer">Bilateral Clear</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      case 'analytics':
        return (
          <div className="p-4 sm:p-6 space-y-6 relative h-full overflow-y-auto">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-800">Operational KPIs & Analytics</h1>
              <p className="text-xs text-slate-500">Department metrics, reporting volume, and turnaround tracking.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">Volume trend by Modality</h3>
                <div className="h-40 flex items-end justify-between gap-2 pt-4">
                  {[
                    { label: 'CT', val: 75 },
                    { label: 'MRI', val: 55 },
                    { label: 'XR', val: 95 },
                    { label: 'US', val: 40 },
                    { label: 'NM', val: 20 },
                  ].map((bar) => (
                    <div key={bar.label} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-slate-100 rounded-lg relative overflow-hidden h-28">
                        <div 
                          className="absolute bottom-0 left-0 right-0 bg-blue-600 rounded-t-lg transition-all duration-1000"
                          style={{ height: `${bar.val}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">Turnaround Time (Mins)</h3>
                <div className="h-40 flex items-end justify-between gap-2 pt-4">
                  {[
                    { day: 'Mon', time: 24 },
                    { day: 'Tue', time: 21 },
                    { day: 'Wed', time: 18 },
                    { day: 'Thu', time: 16 },
                    { day: 'Fri', time: 14 },
                  ].map((pt) => (
                    <div key={pt.day} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-slate-100 rounded-lg relative overflow-hidden h-28">
                        <div 
                          className="absolute bottom-0 left-0 right-0 bg-emerald-500 rounded-t-lg transition-all duration-1000"
                          style={{ height: `${(pt.time / 30) * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold">{pt.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      case 'admin':
        return (
          <div className="p-4 sm:p-6 space-y-6 relative h-full overflow-y-auto">
            {renderAnnotation('disclosure')}

            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-800">Administration Settings</h1>
              <p className="text-xs text-slate-500">Configure roles, platform permissions, and connected systems.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
              <div className="bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm flex sm:flex-col overflow-x-auto sm:overflow-x-visible gap-1.5 shrink-0 select-none">
                {[
                  { label: 'User Profiles', icon: Users, active: true },
                  { label: 'Role Permissions', icon: Shield, active: false },
                  { label: 'PACS Server Links', icon: Database, active: false },
                  { label: 'System Configuration', icon: Settings, active: false },
                ].map((sTab) => (
                  <button
                    key={sTab.label}
                    className={cn(
                      "text-left px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer whitespace-nowrap sm:w-full",
                      sTab.active ? "bg-slate-100 text-slate-800 border border-slate-200" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    )}
                  >
                    <sTab.icon size={14} className="shrink-0" />
                    <span>{sTab.label}</span>
                  </button>
                ))}
              </div>

              <div className={cn(
                "sm:col-span-2 bg-white border rounded-xl p-4 sm:p-5 shadow-sm space-y-5 transition-all duration-500",
                highlightedFeature === 'disclosure' ? "border-blue-500 shadow-lg shadow-blue-500/10 ring-4 ring-blue-500/20" : "border-slate-200"
              )}>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">User Role Management</h3>
                <div className="space-y-3">
                  {[
                    { role: 'Senior Radiologist', count: '4 Users', level: 'Unrestricted PACS Access & Report Signing' },
                    { role: 'Junior Radiologist', count: '3 Users', level: 'PACS Read Access & Draft Reports' },
                    { role: 'Technologist', count: '2 Users', level: 'PACS Upload & Study Import Only' },
                  ].map((rCard, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-slate-50 border border-slate-100 rounded-lg hover:border-slate-200 transition">
                      <div>
                        <div className="text-xs font-bold text-slate-800">{rCard.role}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{rCard.level}</div>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/50 border border-slate-200 px-2 py-0.5 rounded-full shrink-0 ml-2">{rCard.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      case 'settings':
        return (
          <div className="p-4 sm:p-6 space-y-6 relative h-full overflow-y-auto">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-800">System Preferences</h1>
              <p className="text-xs text-slate-500">Configure global modalities, server setups, and user variables.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-6 max-w-lg">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">PACS Integration Options</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Port Config</label>
                    <input type="text" defaultValue="104" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:outline-none animate-none" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">AETITLE</label>
                    <input type="text" defaultValue="MEDIGRID_PACS" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:outline-none" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">AI Diagnostic Assist</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-800">Automated Triage sorting</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">Scans auto-classified by priority levels</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" readOnly />
                    <div className="w-8 h-4 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  // Mobile Top Hamburger Nav Overlay
  const renderMobileNavOverlay = () => {
    if (!showMobileNav) return null
    return (
      <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col p-6 text-slate-300 md:hidden animate-fade-in select-none">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <span className="font-bold text-white text-sm">MediGrid Navigation</span>
          <button onClick={() => setShowMobileNav(false)} className="p-1.5 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (interactive) {
                    setActiveTab(item.id as any)
                    setShowMobileNav(false)
                  }
                }}
                className={cn(
                  "w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left cursor-pointer",
                  isActive ? "bg-blue-600 text-white shadow-lg" : "hover:bg-slate-800/40"
                )}
              >
                <Icon size={18} className={isActive ? "text-white" : "opacity-75"} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    )
  }

  const handleLaunchFullScreen = () => {
    setIsFullScreen(true)
  }

  const renderPrototypeWidget = () => (
    <div className={cn("w-full bg-[#f8fafc] text-slate-800 border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex relative", className || "h-[520px]")}>
      {/* Sidebar (Desktop only) */}
      {renderSidebar()}
      
      {/* Main Sandbox viewport */}
      <main className="flex-grow bg-slate-50 relative overflow-hidden h-full flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between select-none shadow-sm shrink-0">
          <div className="flex items-center gap-2">
            {/* Hamburger Trigger for Mobile */}
            <button 
              onClick={() => setShowMobileNav(true)}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 active:bg-slate-200 md:hidden transition cursor-pointer"
            >
              <Menu size={16} />
            </button>
            
            <div className="text-[10px] sm:text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-600 hidden sm:inline-block" />
              Active Portal: {navItems.find(n => n.id === activeTab)?.label}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="text-[9px] sm:text-[10px] text-slate-400 font-semibold bg-slate-100 border border-slate-200 rounded px-2 py-0.5">
              VPN SECURE
            </div>
            {isFullScreen && (
              <button 
                onClick={() => setIsFullScreen(false)}
                className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition cursor-pointer"
                title="Exit Full Screen"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </header>
        
        {/* Dynamic Screen View */}
        <div className="flex-1 overflow-hidden relative">
          {renderContent()}
          {renderMobileNavOverlay()}
        </div>
      </main>
    </div>
  )

  return (
    <>
      <div id="interactive-prototype-container" className="w-full space-y-4">
        {renderPrototypeWidget()}
        
        {/* Launch Buttons bar */}
        {interactive && showLaunchButtons && (
          <div className="flex justify-center pt-2">
            <button
              onClick={handleLaunchFullScreen}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-md hover:scale-[1.02] active:scale-95 transition-all cursor-pointer select-none"
            >
              Open Full Screen
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen Portal view (Fills the entire screen) */}
      {isFullScreen && (
        <div className="fixed inset-0 z-[99999] bg-slate-950 w-screen h-screen flex flex-col select-none">
          {/* Simulation Header */}
          <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300 shrink-0">
            <span className="font-bold text-white">MediGrid Simulator (NDA Demonstration)</span>
            <button 
              onClick={() => setIsFullScreen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg cursor-pointer transition-all active:scale-95 border border-slate-750"
            >
              <X size={14} />
              Exit Simulator
            </button>
          </div>
          {/* Main Full-Screen Area */}
            <div className="w-full h-full bg-[#f8fafc] text-slate-800 flex relative">
              {/* Sidebar (Desktop only) */}
              {renderSidebar()}
              
              {/* Main Sandbox viewport */}
              <main className="flex-grow bg-slate-50 relative overflow-hidden h-full flex flex-col">
                <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between select-none shadow-sm shrink-0">
                  <div className="flex items-center gap-2">
                    {/* Hamburger Trigger for Mobile */}
                    <button 
                      onClick={() => setShowMobileNav(true)}
                      className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 active:bg-slate-200 md:hidden transition cursor-pointer"
                    >
                      <Menu size={16} />
                    </button>
                    
                    <div className="text-[10px] sm:text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-blue-600 hidden sm:inline-block" />
                      Active Portal: {navItems.find(n => n.id === activeTab)?.label}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="text-[9px] sm:text-[10px] text-slate-400 font-semibold bg-slate-100 border border-slate-200 rounded px-2 py-0.5">
                      VPN SECURE
                    </div>
                  </div>
                </header>
                
                {/* Dynamic Screen View */}
                <div className="flex-1 overflow-hidden relative">
                  {renderContent()}
                  {renderMobileNavOverlay()}
                </div>
              </main>
            </div>
        </div>
      )}
    </>
  )
}
