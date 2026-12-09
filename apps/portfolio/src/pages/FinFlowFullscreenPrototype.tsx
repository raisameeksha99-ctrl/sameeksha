import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import FinFlowApp from '../../../finflow/src/App'
import '@/components/case-study/finflow/finflow-embed.css'

export default function FinFlowFullscreenPrototype() {
  const navigate = useNavigate()

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <div className="finflow-embed min-h-screen w-full relative">
      {/* Floating Return to Case Study Pill */}
      <button
        onClick={() => navigate('/projects/finflow')}
        className="fixed bottom-5 left-5 z-[110] inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#101411]/95 hover:bg-[#18201A] text-[#F8FAF7] text-xs font-semibold border border-[#A1E705]/40 shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        <ArrowLeft size={14} className="text-[#A1E705]" />
        <span>Back to Case Study</span>
      </button>

      {/* Full Live FinFlow Application */}
      <FinFlowApp />
    </div>
  )
}
