import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { FurnitPrototype } from '@/components/case-study/FurnitPrototype'

export default function FurnitFullscreenPrototype() {
  const navigate = useNavigate()

  return (
    <div className="w-screen h-screen bg-slate-950 flex flex-col select-none overflow-hidden text-white">
      {/* Slim Header Bar */}
      <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300 shrink-0">
        <button
          onClick={() => navigate('/projects/furnit')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg cursor-pointer transition-all active:scale-95 border border-slate-750"
        >
          <ArrowLeft size={14} />
          Back to Case Study
        </button>
        <span className="font-bold text-white text-[10px] sm:text-xs">FurnIT Live Simulator Sandbox (NDA Demonstration)</span>
        <span className="text-[9px] font-bold text-slate-500 font-mono tracking-widest uppercase hidden sm:inline-block">VPN SECURE CONSOLE</span>
      </div>
      
      {/* Edge-to-edge content */}
      <div className="flex-grow w-full overflow-hidden relative flex items-center justify-center p-4">
        <div className="w-full max-w-sm h-full max-h-[85vh]">
          <FurnitPrototype 
            screen="home" 
            interactive={true} 
            className="w-full h-full rounded-none border-none shadow-none" 
            showLaunchButtons={false} 
          />
        </div>
      </div>
    </div>
  )
}
