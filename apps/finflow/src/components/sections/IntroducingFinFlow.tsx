import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  Receipt,
  PieChart,
  Lightbulb,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

type CapabilityId = 'cashflow' | 'invoicing' | 'expenses' | 'insights';

interface Capability {
  id: CapabilityId;
  label: string;
  icon: React.ElementType;
  tagline: string;
}

const capabilities: Capability[] = [
  {
    id: 'cashflow',
    label: 'Cash Flow',
    icon: Wallet,
    tagline: 'Multi-bank cash in one clean view',
  },
  {
    id: 'invoicing',
    label: 'Invoices',
    icon: Receipt,
    tagline: 'Automated tracking & gentle nudges',
  },
  {
    id: 'expenses',
    label: 'Expenses',
    icon: PieChart,
    tagline: 'Clear categorization & tax credits',
  },
  {
    id: 'insights',
    label: 'Insights',
    icon: Lightbulb,
    tagline: 'Runway forecasts before you commit',
  },
];

export const IntroducingFinFlow: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CapabilityId>('cashflow');

  return (
    <section id="product" className="relative py-24 md:py-32 bg-[#121515] overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute top-1/3 right-0 w-[450px] h-[450px] rounded-full bg-[#A1E705]/5 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Headline */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#181C1B] border border-[#2A322E] mb-3">
              <span className="w-2 h-2 rounded-full bg-[#A1E705]" />
              <span className="text-xs font-mono uppercase tracking-wider text-[#A1E705]">
                Platform Capabilities
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F6F8F5] font-display">
              Everything connected. <br />
              <span className="text-[#A1E705]">Every number accounted for.</span>
            </h2>
          </div>

          <p className="text-base text-[#9EA79F] max-w-md font-normal leading-relaxed">
            Replace patchwork spreadsheets and bank portal tabs with an intuitive financial workspace.
          </p>
        </div>

        {/* 4 Clean Capability Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            const isActive = activeTab === cap.id;
            return (
              <button
                key={cap.id}
                onClick={() => setActiveTab(cap.id)}
                className={`p-4 rounded-xl text-left transition-all duration-300 border cursor-pointer relative overflow-hidden hover:-translate-y-1 active:scale-[0.98] ${
                  isActive
                    ? 'bg-[#181C1B] border-[#A1E705]/80 shadow-[0_12px_30px_rgba(0,0,0,0.35),0_0_20px_rgba(161,231,5,0.15)]'
                    : 'bg-[#181C1B]/40 border-[#2A322E] hover:bg-[#181C1B] hover:border-[#3E4A43] hover:shadow-[0_8px_20px_rgba(0,0,0,0.25)]'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      isActive ? 'bg-[#A1E705] text-[#121515]' : 'bg-[#222826] text-[#9EA79F]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-[#F6F8F5] font-display">
                    {cap.label}
                  </h3>
                </div>

                <p className="text-xs text-[#9EA79F] line-clamp-1">
                  {cap.tagline}
                </p>

                {isActive && (
                  <motion.div
                    layoutId="activeCapBorder"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-[#A1E705]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Clean, Focused Product Showcase Screen */}
        <div className="glass-panel rounded-2xl border border-[#2A322E] p-6 sm:p-8 shadow-xl relative">
          
          <AnimatePresence mode="wait">
            {/* 1. Cash Flow */}
            {activeTab === 'cashflow' && (
              <motion.div
                key="cashflow"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E]">
                    <span className="text-xs font-mono text-[#9EA79F] block mb-1">Total Available Cash</span>
                    <span className="text-2xl font-bold font-mono text-[#F6F8F5]">₹42,85,920</span>
                    <span className="text-xs text-[#A1E705] font-mono flex items-center gap-1 mt-1">
                      <TrendingUp className="w-3.5 h-3.5" /> Reconciled Across Banks
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E]">
                    <span className="text-xs font-mono text-[#9EA79F] block mb-1">Expected Inflows (30D)</span>
                    <span className="text-2xl font-bold font-mono text-[#A1E705]">+₹28,50,000</span>
                    <span className="text-xs text-[#9EA79F] block mt-1">Based on active invoice milestones</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E]">
                    <span className="text-xs font-mono text-[#9EA79F] block mb-1">Estimated Runway</span>
                    <span className="text-2xl font-bold font-mono text-[#F6F8F5]">11.4 Months</span>
                    <span className="text-xs text-[#A1E705] block mt-1">Healthy buffer threshold</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#A1E705]" />
                    <span className="text-[#F6F8F5] font-semibold">Automatic Multi-Bank Aggregation:</span>
                    <span className="text-[#9EA79F]">HDFC • ICICI • Axis • SBI</span>
                  </div>
                  <span className="text-[#A1E705]">Auto-refreshed in real time</span>
                </div>
              </motion.div>
            )}

            {/* 2. Invoicing */}
            {activeTab === 'invoicing' && (
              <motion.div
                key="invoicing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono text-[#A1E705] block mb-1">Invoice Collection Velocity</span>
                    <span className="text-2xl font-bold font-mono text-[#F6F8F5]">16 Days Average</span>
                    <p className="text-xs text-[#9EA79F] mt-1">Down from 44 days with automated reminders</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono text-[#9EA79F] block">On-Time Settlements</span>
                    <span className="text-xl font-bold font-mono text-[#A1E705]">98.4%</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#181C1B] border border-[#2A322E] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#A1E705]" />
                    <span className="text-[#F6F8F5]">Smart Payment Reminders (WhatsApp & Email)</span>
                  </div>
                  <span className="text-[#9EA79F]">Active & Configured</span>
                </div>
              </motion.div>
            )}

            {/* 3. Expenses */}
            {activeTab === 'expenses' && (
              <motion.div
                key="expenses"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E]">
                    <span className="text-xs font-mono text-[#9EA79F] block mb-1">Matched Input Tax Credits</span>
                    <span className="text-2xl font-bold font-mono text-[#A1E705]">₹1,84,320</span>
                    <span className="text-xs text-[#9EA79F] block mt-1">Zero unclaimed tax leakage</span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E]">
                    <span className="text-xs font-mono text-[#9EA79F] block mb-1">Pre-Computed TDS</span>
                    <span className="text-2xl font-bold font-mono text-[#F6F8F5]">₹38,500</span>
                    <span className="text-xs text-[#A1E705] block mt-1">Sections 194C & 194J auto-calculated</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 4. Insights */}
            {activeTab === 'insights' && (
              <motion.div
                key="insights"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <div className="p-4 rounded-xl bg-[#141717] border border-[#2A322E]">
                  <span className="text-xs font-mono text-[#A1E705] uppercase tracking-wider block mb-1">
                    Ahead-of-Time Tax Shield
                  </span>
                  <h4 className="text-base font-bold text-[#F6F8F5] mb-1">
                    Quarterly Advance Tax Auto-Reserved
                  </h4>
                  <p className="text-xs text-[#9EA79F] leading-relaxed">
                    FinFlow calculates and ring-fences tax liabilities in high-yield overnight sweeps so quarterly advance tax deadlines never surprise you.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </section>
  );
};
