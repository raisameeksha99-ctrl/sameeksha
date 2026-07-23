import { Play } from 'lucide-react'
import { useRadiology } from './RadiologyContext'

interface ViewInPrototypeProps {
  screen: 'dashboard' | 'worklist' | 'viewer' | 'reporting' | 'analytics' | 'admin'
  highlight?: string
  label?: string
}

export function ViewInPrototype({ screen, highlight, label = 'View in Prototype' }: ViewInPrototypeProps) {
  const context = useRadiology()

  if (!context) {
    return (
      <button className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all cursor-pointer">
        <Play size={12} className="fill-current" />
        {label}
      </button>
    )
  }

  return (
    <button
      onClick={() => context.setPrototypeState(screen, highlight || null)}
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95 text-white shadow-md shadow-blue-500/20 transition-all cursor-pointer select-none"
    >
      <Play size={12} className="fill-current" />
      {label}
    </button>
  )
}
