import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Bell,
  BarChart3,
  ArrowLeftRight,
  CreditCard,
  Settings,
  Layers,
  Wifi,
  MoreHorizontal,
} from 'lucide-react';
import { AnimatedCounter } from '../ui/AnimatedCounter';

type PeriodType = '1D' | '1m' | '1w' | '6m' | '1y';

interface BarData {
  day: string;
  height: number;
  active?: boolean;
  value: string;
}

const periodDatasets: Record<PeriodType, { revenue: number; change: string; isPositive: boolean; bars: BarData[] }> = {
  '1D': {
    revenue: 42150,
    change: '+4.2%',
    isPositive: true,
    bars: [
      { day: '09:00', height: 25, value: '₹8,500' },
      { day: '11:00', height: 45, value: '₹14,200' },
      { day: '13:00', height: 80, active: true, value: '₹22,100' },
      { day: '15:00', height: 60, value: '₹18,300' },
      { day: '17:00', height: 90, active: true, value: '₹26,800' },
      { day: '19:00', height: 40, value: '₹11,400' },
      { day: '21:00', height: 30, value: '₹7,900' },
      { day: '23:00', height: 15, value: '₹3,200' },
    ],
  },
  '1w': {
    revenue: 678897,
    change: '-1.7%',
    isPositive: false,
    bars: [
      { day: 'Mon', height: 42, value: '₹1,24,000' },
      { day: 'Tue', height: 28, value: '₹84,000' },
      { day: 'Wed', height: 58, value: '₹1,72,000' },
      { day: 'Thu', height: 35, value: '₹98,000' },
      { day: 'Fri', height: 88, active: true, value: '₹2,64,000' },
      { day: 'Sat', height: 48, value: '₹1,45,000' },
      { day: 'Sun', height: 30, value: '₹91,000' },
      { day: 'Mon', height: 62, value: '₹1,85,000' },
      { day: 'Tue', height: 40, value: '₹1,18,000' },
      { day: 'Wed', height: 75, value: '₹2,25,000' },
    ],
  },
  '1m': {
    revenue: 2838900,
    change: '+14.2%',
    isPositive: true,
    bars: [
      { day: 'W1', height: 50, value: '₹6,40,000' },
      { day: 'W2', height: 65, value: '₹8,10,000' },
      { day: 'W3', height: 40, value: '₹5,20,000' },
      { day: 'W4', height: 95, active: true, value: '₹12,40,000' },
    ],
  },
  '6m': {
    revenue: 14250000,
    change: '+22.8%',
    isPositive: true,
    bars: [
      { day: 'May', height: 45, value: '₹18,50,000' },
      { day: 'Jun', height: 60, value: '₹24,10,000' },
      { day: 'Jul', height: 55, value: '₹22,00,000' },
      { day: 'Aug', height: 75, value: '₹29,80,000' },
      { day: 'Sep', height: 70, value: '₹27,50,000' },
      { day: 'Oct', height: 92, active: true, value: '₹36,20,000' },
    ],
  },
  '1y': {
    revenue: 32400000,
    change: '+38.5%',
    isPositive: true,
    bars: [
      { day: 'Q1', height: 55, value: '₹68,00,000' },
      { day: 'Q2', height: 70, value: '₹85,00,000' },
      { day: 'Q3', height: 82, value: '₹98,00,000' },
      { day: 'Q4', height: 96, active: true, value: '₹1,15,00,000' },
    ],
  },
};

export const HeroDashboardMockup: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('1w');
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [hoveredBar, setHoveredBar] = useState<BarData | null>(null);

  const topTabs = ['Dashboard', 'My Wallet', 'Transfer', 'Transaction', 'Accounts', 'Peoples', 'Contracts'];
  const currentData = periodDatasets[selectedPeriod];

  return (
    <div className="w-full max-w-5xl mx-auto rounded-3xl bg-[#0E120F]/95 backdrop-blur-xl border border-[#232C25] shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_50px_rgba(161,231,5,0.06)] overflow-hidden text-[#F8FAF7] select-none transition-shadow hover:shadow-[0_30px_100px_rgba(0,0,0,0.9),0_0_60px_rgba(161,231,5,0.12)]">
      
      <div className="flex flex-col lg:flex-row">
        
        {/* Left Sidebar */}
        <aside className="w-full lg:w-56 bg-[#0B0F0C] border-b lg:border-b-0 lg:border-r border-[#1E2620] p-4 flex flex-col justify-between shrink-0">
          <div>
            {/* Top Logo in Sidebar */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1A221C]">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#18201A] border border-[#2A362D] flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-sm bg-[#A1E705]" />
                </div>
                <span className="font-display font-bold text-sm tracking-tight text-[#F8FAF7]">
                  FinFlow
                </span>
              </div>
              <button className="text-[#6E776F] hover:text-[#F8FAF7] transition-colors p-1">
                <Layers className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#141A15] border border-[#1E2620] mb-5 text-xs text-[#6E776F]">
              <Search className="w-3.5 h-3.5" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent text-xs text-[#F8FAF7] placeholder-[#6E776F] focus:outline-none w-full"
                readOnly
              />
            </div>

            {/* Menu Items */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#6E776F] px-2 block mb-2">
                Main menu
              </span>
              
              {[
                { name: 'Dashboard', icon: LayoutDashboard },
                { name: 'Notification', icon: Bell },
                { name: 'Analytics', icon: BarChart3 },
                { name: 'Transaction', icon: ArrowLeftRight },
                { name: 'Card', icon: CreditCard },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setActiveMenu(item.name)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#18201A] text-[#F8FAF7] border border-[#2A362D]'
                        : 'text-[#9EA69F] hover:text-[#F8FAF7] hover:bg-[#131914]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#A1E705]' : 'text-[#6E776F]'}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Sidebar Tag */}
          <div className="pt-4 border-t border-[#1A221C] hidden lg:block">
            <span className="text-[10px] font-mono text-[#6E776F] px-2 block">
              Feature: Live Rails 2.4
            </span>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-5 flex flex-col justify-between bg-[#0E120F]">
          
          {/* Top Horizontal Tabs & Profile */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#1E2620] min-w-0">
            <div className="flex items-center gap-1 overflow-x-auto max-w-full min-w-0 touch-pan-x py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-xs">
              {topTabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#18201A] text-[#F8FAF7] font-semibold border border-[#2A362D]'
                        : 'text-[#9EA69F] hover:text-[#F8FAF7]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button className="p-1.5 rounded-lg bg-[#141A15] border border-[#1E2620] text-[#9EA69F] hover:text-[#F8FAF7]">
                <Settings className="w-3.5 h-3.5" />
              </button>
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#A1E705] to-[#657B38] flex items-center justify-center text-[10px] font-bold text-[#0A0D0B]">
                SR
              </div>
            </div>
          </div>

          {/* 4 Metric Summary Cards in a Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
            
            {/* Card 1: Total Income */}
            <div className="p-3.5 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-[#A1E705]/30 transition-colors">
              <div className="flex items-center justify-between text-[#9EA69F] mb-1.5">
                <span className="text-[11px]">Total Income</span>
                <span className="text-xs text-[#A1E705]">☵</span>
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-[#F8FAF7]">
                ₹28,389.98
              </div>
              <div className="flex items-center gap-1 text-[10px] text-[#A1E705] mt-1">
                <span className="px-1 py-0.2 rounded bg-[#182218] border border-[#A1E705]/20">+3.1%</span>
                <span className="text-[#6E776F]">Since Last Week</span>
              </div>
            </div>

            {/* Card 2: Total Expense */}
            <div className="p-3.5 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-amber-500/30 transition-colors">
              <div className="flex items-center justify-between text-[#9EA69F] mb-1.5">
                <span className="text-[11px]">Total Expense</span>
                <span className="text-xs text-amber-400">⌘</span>
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-[#F8FAF7]">
                ₹5,200.00
              </div>
              <div className="flex items-center gap-1 text-[10px] text-amber-400 mt-1">
                <span className="px-1 py-0.2 rounded bg-[#221A15] border border-amber-500/20">-1.7%</span>
                <span className="text-[#6E776F]">Since Last Week</span>
              </div>
            </div>

            {/* Card 3: Monthly Expense */}
            <div className="p-3.5 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-amber-500/30 transition-colors">
              <div className="flex items-center justify-between text-[#9EA69F] mb-1.5">
                <span className="text-[11px]">Monthly Expense</span>
                <span className="text-xs text-amber-400">◫</span>
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-[#F8FAF7]">
                ₹2,300.00
              </div>
              <div className="flex items-center gap-1 text-[10px] text-amber-400 mt-1">
                <span className="px-1 py-0.2 rounded bg-[#221A15] border border-amber-500/20">-1.7%</span>
                <span className="text-[#6E776F]">Since Last Week</span>
              </div>
            </div>

            {/* Card 4: Total Savings */}
            <div className="p-3.5 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-[#A1E705]/30 transition-colors">
              <div className="flex items-center justify-between text-[#9EA69F] mb-1.5">
                <span className="text-[11px]">Total Savings</span>
                <span className="text-xs text-[#A1E705]">◓</span>
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-[#F8FAF7]">
                ₹3,500.00
              </div>
              <div className="flex items-center gap-1 text-[10px] text-[#A1E705] mt-1">
                <span className="px-1 py-0.2 rounded bg-[#182218] border border-[#A1E705]/20">+2.85%</span>
                <span className="text-[#6E776F]">Since Last Week</span>
              </div>
            </div>

          </div>

          {/* Middle Row: Revenue Analytics Bar Graph + Metallic Corporate Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
            
            {/* Center Left: Revenue Analytics Bar Graph (7 cols) */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-[#121713] border border-[#1E2620] flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl sm:text-2xl font-bold font-mono text-[#F8FAF7]">
                      ₹<AnimatedCounter to={currentData.revenue} duration={800} />
                    </span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        currentData.isPositive
                          ? 'bg-[#182218] border-[#A1E705]/30 text-[#A1E705]'
                          : 'bg-amber-950/40 border-amber-600/30 text-amber-400'
                      }`}
                    >
                      {currentData.change}
                    </span>
                  </div>

                  {/* Period Filter Buttons: 1D, 1m, 1w, 6m, 1y */}
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0E120F] border border-[#1E2620]">
                    {(['1D', '1m', '1w', '6m', '1y'] as PeriodType[]).map((period) => (
                      <button
                        key={period}
                        onClick={() => setSelectedPeriod(period)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                          selectedPeriod === period
                            ? 'bg-[#18201A] text-[#A1E705] font-bold border border-[#A1E705]/30 shadow-xs'
                            : 'text-[#6E776F] hover:text-[#F8FAF7]'
                        }`}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-[#6E776F] mb-4">
                  Earning in Selected Range
                </p>
              </div>

              {/* Bar Chart Graphics */}
              <div className="relative pt-2">
                {/* Horizontal reference labels */}
                <div className="flex flex-col gap-3 text-[10px] font-mono text-[#6E776F] mb-1">
                  <span>₹4k</span>
                  <span>₹3k</span>
                  <span>₹2k</span>
                </div>

                {/* Bars Container */}
                <div className="flex items-end justify-between gap-1.5 h-28 pt-2 border-t border-[#1E2620]">
                  {currentData.bars.map((bar, idx) => (
                    <div
                      key={idx}
                      onMouseEnter={() => setHoveredBar(bar)}
                      onMouseLeave={() => setHoveredBar(null)}
                      className="flex-1 flex flex-col items-center gap-1 cursor-pointer group"
                    >
                      <div className="w-full h-24 flex items-end justify-center">
                        <motion.div
                          key={`${selectedPeriod}-${idx}`}
                          initial={{ height: 0 }}
                          animate={{ height: `${bar.height}%` }}
                          transition={{ duration: 0.5, delay: idx * 0.03, ease: 'easeOut' }}
                          className={`w-full max-w-[16px] rounded-t-sm transition-all duration-200 ${
                            bar.active
                              ? 'bg-[#A1E705] shadow-[0_0_12px_rgba(161,231,5,0.4)]'
                              : 'bg-[#202922] group-hover:bg-[#344237]'
                          }`}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-[#6E776F] group-hover:text-[#F8FAF7]">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Interactive Bar Tooltip */}
                {hoveredBar && (
                  <div className="absolute top-0 right-4 px-2 py-1 rounded bg-[#18201A] border border-[#A1E705]/40 text-[10px] font-mono text-[#A1E705]">
                    {hoveredBar.day}: {hoveredBar.value}
                  </div>
                )}
              </div>
            </div>

            {/* Center Right: Finexa-style Acid Lime Metallic Corporate Card (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              
              {/* The Metallic Gradient Physical Card */}
              <motion.div
                whileHover={{ scale: 1.02, rotateZ: 0.5 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="relative p-4 sm:p-5 rounded-2xl bg-lime-card-gradient text-[#0A0D0B] shadow-[0_15px_35px_rgba(161,231,5,0.25)] flex flex-col justify-between h-[180px] overflow-hidden group cursor-pointer"
              >
                {/* Surface Reflection Gloss */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent pointer-events-none" />

                {/* Card Header: Chip & Wifi */}
                <div className="flex items-center justify-between relative z-10">
                  <div className="w-8 h-6 rounded bg-[#F8FAF7]/30 border border-black/20 flex items-center justify-center">
                    <div className="w-5 h-4 border border-black/30 rounded-xs grid grid-cols-2" />
                  </div>
                  <Wifi className="w-4 h-4 text-[#0A0D0B] rotate-90" />
                </div>

                {/* Card Number */}
                <div className="relative z-10 my-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-mono font-bold tracking-widest text-[#0A0D0B]">
                    <span>👁</span>
                    <span>4576 5321 0255 7854</span>
                  </div>
                </div>

                {/* Card Footer: Expiry & CVC */}
                <div className="flex items-end justify-between relative z-10 text-[10px] font-mono font-bold">
                  <div>
                    <span className="opacity-70 text-[8px] block">Valid Thru</span>
                    <span>03/29</span>
                  </div>
                  <div>
                    <span className="opacity-70 text-[8px] block">CVC</span>
                    <span>•••</span>
                  </div>
                </div>
              </motion.div>

              {/* Quick Card Action Badges (under the card) */}
              <div className="grid grid-cols-4 gap-2 mt-3">
                <button className="p-2 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-[#A1E705]/40 transition-colors text-[10px] font-mono text-[#9EA69F] hover:text-[#F8FAF7] flex flex-col items-center gap-1 cursor-pointer hover:scale-105 active:scale-95">
                  <CreditCard className="w-3.5 h-3.5 text-[#A1E705]" />
                  <span>Lock</span>
                </button>
                <button className="p-2 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-[#A1E705]/40 transition-colors text-[10px] font-mono text-[#9EA69F] hover:text-[#F8FAF7] flex flex-col items-center gap-1 cursor-pointer hover:scale-105 active:scale-95">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#A1E705]" />
                  <span>Limit</span>
                </button>
                <button className="p-2 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-[#A1E705]/40 transition-colors text-[10px] font-mono text-[#9EA69F] hover:text-[#F8FAF7] flex flex-col items-center gap-1 cursor-pointer hover:scale-105 active:scale-95">
                  <BarChart3 className="w-3.5 h-3.5 text-[#A1E705]" />
                  <span>Spend</span>
                </button>
                <button className="p-2 rounded-xl bg-[#121713] border border-[#1E2620] hover:border-[#A1E705]/40 transition-colors text-[10px] font-mono text-[#9EA69F] hover:text-[#F8FAF7] flex flex-col items-center gap-1 cursor-pointer hover:scale-105 active:scale-95">
                  <MoreHorizontal className="w-3.5 h-3.5 text-[#A1E705]" />
                  <span>More</span>
                </button>
              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
};
