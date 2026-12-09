import './finflow-embed.css'

export function FinFlowThumbnail() {
  return (
    <div className="finflow-embed w-full h-full relative overflow-hidden bg-[#070908] select-none flex flex-col justify-between p-4">
      {/* Volumetric Lime Rays & Blueprint Grid */}
      <div className="absolute -top-10 -left-10 w-44 h-44 beam-light-flare opacity-80 pointer-events-none" />
      <div className="absolute top-0 left-0 w-64 h-48 beam-light-ray rotate-12 opacity-70 pointer-events-none" />
      <div className="absolute inset-0 bg-grid-blueprint opacity-40 pointer-events-none" />
      <div className="absolute inset-0 star-dust opacity-30 pointer-events-none" />

      {/* Top Mini Navbar */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-[#141A15] border border-[#222B24] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-3 h-3 text-[#A1E705]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M4 5h14M4 11h10M4 17h6" />
              <circle cx="18" cy="17" r="2.2" fill="#A1E705" stroke="none" />
            </svg>
          </div>
          <span className="text-xs font-bold tracking-tight text-[#F8FAF7] font-display">FinFlow</span>
        </div>

        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#141A15]/90 border border-[#232C25] text-[8px] font-mono text-[#A1E705]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#A1E705] animate-pulse" />
          3D WebGL • SaaS
        </div>
      </div>

      {/* Centered Hero Preview */}
      <div className="relative z-10 text-center my-auto pt-2 pb-1">
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#141A15] border border-[#232C25] mb-2">
          <span className="px-1.5 py-0.2 rounded-full bg-[#2A3728] text-[7px] font-semibold text-[#A1E705] font-mono">
            Popular
          </span>
          <span className="text-[7px] font-mono text-[#9EA69F]">★ 5000+ Reviews</span>
        </div>
        <div className="text-base sm:text-lg font-bold leading-[1.1] tracking-tight text-[#F8FAF7] font-display">
          Trusted Accounting for <br />
          <span className="text-[#A1E705]">Thriving Businesses</span>
        </div>
      </div>

      {/* Bottom Mini Dashboard Mockup */}
      <div className="relative z-10 rounded-xl bg-[#0E120F]/95 border border-[#232C25] p-2.5 shadow-2xl grid grid-cols-12 gap-2 items-end">
        <div className="col-span-5 flex flex-col justify-between gap-1">
          <span className="text-[7px] font-mono uppercase tracking-wider text-[#6E776F]">Net Cash Flow</span>
          <div className="text-sm font-bold text-[#F8FAF7] font-display leading-none">₹24,80,450</div>
          <span className="text-[8px] font-mono text-[#A1E705]">+14.8% vs last mo</span>
        </div>

        <div className="col-span-7 flex items-end justify-between gap-1 h-10 pt-1">
          {[36, 52, 44, 72, 60, 92, 78].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm transition-all duration-500"
              style={{
                height: `${h}%`,
                background: i === 5 ? '#A1E705' : 'rgba(161, 231, 5, 0.25)',
                boxShadow: i === 5 ? '0 0 10px rgba(161, 231, 5, 0.45)' : 'none',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
