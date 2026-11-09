import React from 'react';
import { motion } from 'framer-motion';
import { ScrollHighlightText } from '../ui/ScrollHighlightText';
import {
  Wallet,
  Receipt,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  TrendingUp,
  CreditCard,
  Building,
  Lock,
} from 'lucide-react';

export const FeaturesBento: React.FC = () => {
  return (
    <section id="features" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141A15] border border-[#232C25] mb-4">
          <span className="w-2 h-2 rounded-full bg-[#A1E705]" />
          <span className="text-xs font-mono uppercase tracking-wider text-[#A1E705] font-semibold">
            Built for Growing Teams
          </span>
        </div>
        <h2 className="relative text-3xl sm:text-5xl font-bold tracking-tight text-[#F8FAF7] font-display">
          Everything You Need to <br />
          <ScrollHighlightText>Control Company Finances</ScrollHighlightText>
        </h2>
        <p className="text-base text-[#9EA69F] mt-3 max-w-lg mx-auto">
          One unified system that handles bank syncing, automated GST reconciliation, and forward-looking runway forecasts.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        
        {/* Bento 1: Multi-Bank Sync (8 cols) */}
        <div className="md:col-span-8 p-6 sm:p-8 rounded-3xl bg-[#0E120F] border border-[#232C25] hover:border-[#A1E705]/40 transition-all flex flex-col justify-between relative overflow-hidden group shadow-lg">
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-[#18201A] border border-[#2A362D] flex items-center justify-center text-[#A1E705] mb-5">
              <Wallet className="w-5 h-5" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAF7] font-display mb-2">
              Consolidated Multi-Bank Intelligence
            </h3>
            <p className="text-sm text-[#9EA69F] max-w-md leading-relaxed mb-6">
              Aggregate your current accounts across HDFC, ICICI, Axis, and payment gateways with 256-bit bank-grade encryption.
            </p>
          </div>

          {/* Mini Bank Card Preview */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#1E2620]">
            <div className="p-3.5 rounded-xl bg-[#141A15] border border-[#232C25]">
              <span className="text-[10px] font-mono text-[#6E776F] block">HDFC Bank A/c</span>
              <span className="text-base font-bold font-mono text-[#F8FAF7]">₹26,14,300</span>
              <span className="text-[10px] text-[#A1E705] font-mono">● Real-time</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#141A15] border border-[#232C25]">
              <span className="text-[10px] font-mono text-[#6E776F] block">ICICI Current</span>
              <span className="text-base font-bold font-mono text-[#F8FAF7]">₹12,41,620</span>
              <span className="text-[10px] text-[#A1E705] font-mono">● Real-time</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#141A15] border border-[#232C25]">
              <span className="text-[10px] font-mono text-[#6E776F] block">Gateway Settlements</span>
              <span className="text-base font-bold font-mono text-[#A1E705]">₹4,30,000</span>
              <span className="text-[10px] text-[#9EA69F] font-mono">● T+1 Auto Sweep</span>
            </div>
          </div>
        </div>

        {/* Bento 2: Automated Invoicing (4 cols) */}
        <div className="md:col-span-4 p-6 sm:p-8 rounded-3xl bg-[#0E120F] border border-[#232C25] hover:border-[#A1E705]/40 transition-all flex flex-col justify-between shadow-lg">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#18201A] border border-[#2A362D] flex items-center justify-center text-[#A1E705] mb-5">
              <Receipt className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#F8FAF7] font-display mb-2">
              Automated Invoicing & Collections
            </h3>
            <p className="text-sm text-[#9EA69F] leading-relaxed mb-6">
              Generate GST e-invoices with IRN instantly. Automated WhatsApp nudges collect receivables 2.5x faster.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#141A15] border border-[#232C25] flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-[#6E776F] block">Avg. Collection Cycle</span>
              <span className="text-lg font-bold text-[#A1E705]">16 Days</span>
            </div>
            <span className="px-2 py-1 rounded bg-[#1C261E] text-[#A1E705] text-[10px]">
              -64% Faster
            </span>
          </div>
        </div>

        {/* Bento 3: Virtual Corporate Cards (4 cols) */}
        <div className="md:col-span-4 p-6 sm:p-8 rounded-3xl bg-[#0E120F] border border-[#232C25] hover:border-[#A1E705]/40 transition-all flex flex-col justify-between shadow-lg">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#18201A] border border-[#2A362D] flex items-center justify-center text-[#A1E705] mb-5">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#F8FAF7] font-display mb-2">
              Smart Corporate Cards
            </h3>
            <p className="text-sm text-[#9EA69F] leading-relaxed mb-6">
              Issue team debit cards with custom spend limits, automated receipt capture, and instant freeze controls.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141A15] border border-[#232C25] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-lime-card-gradient flex items-center justify-center text-[#0A0D0B] font-bold text-xs">
              ₹
            </div>
            <div>
              <span className="text-xs font-semibold text-[#F8FAF7] block">Marketing Card • **7854</span>
              <span className="text-[10px] font-mono text-[#A1E705]">₹50,000 Monthly Limit</span>
            </div>
          </div>
        </div>

        {/* Bento 4: Forward Runway Simulation (8 cols) */}
        <div className="md:col-span-8 p-6 sm:p-8 rounded-3xl bg-[#0E120F] border border-[#232C25] hover:border-[#A1E705]/40 transition-all flex flex-col justify-between relative overflow-hidden group shadow-lg">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#18201A] border border-[#2A362D] flex items-center justify-center text-[#A1E705] mb-5">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAF7] font-display mb-2">
              Predictive Runway & Cash Burn Forecast
            </h3>
            <p className="text-sm text-[#9EA69F] max-w-lg leading-relaxed mb-6">
              Simulate future hires, tax outflows, and client payment delays 90 days before they affect your bank balance.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#141A15] border border-[#232C25] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#A1E705]" />
              <div>
                <span className="text-[#F8FAF7] font-bold block">Advance Tax & GST Provision Shield</span>
                <span className="text-[#6E776F]">₹3,85,000 auto-quarantined for quarterly advance tax</span>
              </div>
            </div>
            <span className="text-sm font-bold text-[#A1E705] font-mono">
              11.4 Months Safe Runway
            </span>
          </div>
        </div>

      </div>

    </section>
  );
};

