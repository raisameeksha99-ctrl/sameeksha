import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, TrendingDown, Clock, Layers } from 'lucide-react';

interface ChallengeItem {
  id: string;
  num: string;
  title: string;
  headline: string;
  description: string;
  impactMetric: string;
  impactLabel: string;
}

const challenges: ChallengeItem[] = [
  {
    id: 'cashflow',
    num: '01',
    title: 'Unclear cash flow',
    headline: 'You have cash today. But zero clarity on day 45.',
    description:
      'Bank balance is a vanity metric. Without visibility into committed payroll, advance taxes, and vendor dues, you operate in financial fog.',
    impactMetric: '42 days',
    impactLabel: 'Average founder runway blindspot',
  },
  {
    id: 'payments',
    num: '02',
    title: 'Unpredictable payments',
    headline: '30-day payment terms quietly become 75-day cash traps.',
    description:
      'Client invoices float in approval limbo while your fixed operational expenses cannot wait. Delayed receivables choke healthy growth.',
    impactMetric: '₹14.2L',
    impactLabel: 'Average receivables tied up in delayed invoices',
  },
  {
    id: 'silos',
    num: '03',
    title: 'Disconnected data',
    headline: 'Four tabs open. Four conflicting numbers.',
    description:
      'Current accounts, payment gateways, and accounting ledgers live in separate silos. Reconciling them manually wastes precious hours.',
    impactMetric: '18 hrs/mo',
    impactLabel: 'Wasted each month on manual spreadsheet reconciliation',
  },
];

export const TheProblem: React.FC = () => {
  const [activeChallenge, setActiveChallenge] = useState<number>(0);

  return (
    <section id="problem" className="relative py-24 md:py-32 bg-[#121515] border-t border-[#2A322E]/70 overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-0 w-80 h-80 rounded-full bg-[#A1E705]/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-14 md:mb-20">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-sm bg-[#A1E705]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[#A1E705] font-semibold">
              The Reality
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F6F8F5] font-display leading-[1.1]">
            Running a business is complicated. <br />
            <span className="text-[#9EA79F]">Your finances shouldn't be.</span>
          </h2>
        </div>

        {/* Coordinated Challenge Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          
          {/* Left: Oversized Number Challenge Selectors */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
            {challenges.map((item, index) => {
              const isActive = activeChallenge === index;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveChallenge(index)}
                  className={`group relative p-5 sm:p-6 rounded-2xl cursor-pointer transition-all duration-300 border hover:-translate-y-1 active:scale-[0.98] ${
                    isActive
                      ? 'bg-[#181C1B] border-[#A1E705]/60 shadow-[0_12px_30px_rgba(0,0,0,0.3),0_0_20px_rgba(161,231,5,0.1)]'
                      : 'bg-transparent border-[#2A322E] hover:bg-[#181C1B]/60 hover:border-[#3E4A43] hover:shadow-[0_8px_20px_rgba(0,0,0,0.2)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <span
                          className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tighter transition-colors ${
                            isActive ? 'text-[#A1E705]' : 'text-[#758077] group-hover:text-[#9EA79F]'
                          }`}
                        >
                          {item.num}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-[#F6F8F5] font-display">
                          {item.title}
                        </h3>
                      </div>
                      
                      <p className="text-xs sm:text-sm text-[#9EA79F] leading-relaxed line-clamp-2">
                        {item.headline}
                      </p>
                    </div>

                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                        isActive
                          ? 'bg-[#A1E705] text-[#121515] rotate-0'
                          : 'bg-[#222826] text-[#758077] -rotate-45 group-hover:text-[#F6F8F5]'
                      }`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {isActive && (
                    <motion.div
                      layoutId="activeChallengeIndicator"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-[#A1E705] rounded-l-2xl"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Clean, Low-Cognitive-Load Visualizer Card */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChallenge}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] as const }}
                className="glass-panel p-6 sm:p-8 rounded-2xl border border-[#2A322E] flex flex-col justify-between min-h-[380px] shadow-xl relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#A1E705]">
                      Challenge {challenges[activeChallenge].num}
                    </span>
                    <span className="text-xs font-mono text-[#9EA79F]">Solved by FinFlow</span>
                  </div>

                  <h4 className="text-xl sm:text-2xl font-bold text-[#F6F8F5] font-display mb-2">
                    {challenges[activeChallenge].headline}
                  </h4>
                  <p className="text-sm text-[#9EA79F] leading-relaxed mb-6">
                    {challenges[activeChallenge].description}
                  </p>

                  {/* Clean Visual Illustration */}
                  <div className="p-5 rounded-xl bg-[#141717] border border-[#2A322E] mb-6">
                    {activeChallenge === 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-[#9EA79F]">Traditional Guesswork:</span>
                          <span className="text-amber-400">Runway unpredictable</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-[#202524] overflow-hidden">
                          <div className="w-[38%] h-full bg-amber-400/80 rounded-full" />
                        </div>
                        <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-[#2A322E]">
                          <span className="text-[#A1E705]">With FinFlow Live Forecast:</span>
                          <span className="text-[#A1E705] font-bold">11.4 Months Certainty</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-[#202524] overflow-hidden">
                          <div className="w-[92%] h-full bg-[#A1E705] rounded-full" />
                        </div>
                      </div>
                    )}

                    {activeChallenge === 1 && (
                      <div className="flex items-center justify-between py-2 text-xs font-mono">
                        <div className="text-center">
                          <span className="text-[#9EA79F] block text-[11px]">Invoice Sent</span>
                          <span className="text-[#F6F8F5] font-bold text-sm">Day 0</span>
                        </div>
                        <div className="flex-1 mx-4 h-[2px] bg-[#2A322E] relative flex items-center justify-center">
                          <span className="px-2 py-0.5 rounded bg-[#202524] text-[10px] text-amber-400">
                            +45 Days Delay
                          </span>
                        </div>
                        <div className="text-center">
                          <span className="text-[#A1E705] block text-[11px]">FinFlow Nudge</span>
                          <span className="text-[#A1E705] font-bold text-sm">Paid Day 16</span>
                        </div>
                      </div>
                    )}

                    {activeChallenge === 2 && (
                      <div className="grid grid-cols-3 gap-3 text-center py-1">
                        <div className="p-2.5 rounded-lg bg-[#1B201E] border border-[#2A322E]">
                          <span className="text-[11px] text-[#9EA79F] block">Bank Accounts</span>
                          <span className="text-xs text-[#A1E705] font-mono">Auto-Synced</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#1B201E] border border-[#2A322E]">
                          <span className="text-[11px] text-[#9EA79F] block">Gateways</span>
                          <span className="text-xs text-[#A1E705] font-mono">Reconciled</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#1B201E] border border-[#2A322E]">
                          <span className="text-[11px] text-[#9EA79F] block">Accounting</span>
                          <span className="text-xs text-[#A1E705] font-mono">Real-time</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Impact Metric */}
                <div className="pt-4 border-t border-[#2A322E]/80 flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold font-mono text-[#A1E705]">
                      {challenges[activeChallenge].impactMetric}
                    </span>
                    <p className="text-xs text-[#9EA79F] font-mono">
                      {challenges[activeChallenge].impactLabel}
                    </p>
                  </div>
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
};
