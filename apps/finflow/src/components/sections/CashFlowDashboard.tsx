import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollHighlightText } from '../ui/ScrollHighlightText';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { AnimatedCounter, formatIndianCurrency } from '../ui/AnimatedCounter';

type TimeRange = 'weekly' | 'monthly' | 'forecast';

interface ChartPoint {
  label: string;
  inflow: number;
  outflow: number;
  balance: number;
  detail: string;
}

const dataWeekly: ChartPoint[] = [
  { label: 'Mon', inflow: 280000, outflow: 95000, balance: 2120000, detail: 'Merchant settlements' },
  { label: 'Tue', inflow: 140000, outflow: 120000, balance: 2140000, detail: 'Milestone credited' },
  { label: 'Wed', inflow: 390000, outflow: 60000, balance: 2470000, detail: 'Enterprise retainer' },
  { label: 'Thu', inflow: 85000, outflow: 210000, balance: 2345000, detail: 'Vendor tooling payout' },
  { label: 'Fri', inflow: 420000, outflow: 140000, balance: 2625000, detail: 'Client invoice cleared' },
  { label: 'Sat', inflow: 65000, outflow: 45000, balance: 2645000, detail: 'UPI settlements' },
  { label: 'Sun', inflow: 40000, outflow: 25000, balance: 2660000, detail: 'Overnight interest' },
];

const dataMonthly: ChartPoint[] = [
  { label: 'Jun', inflow: 1480000, outflow: 910000, balance: 2250000, detail: 'Retainer renewals' },
  { label: 'Jul', inflow: 1320000, outflow: 1050000, balance: 2520000, detail: 'Q2 operational run' },
  { label: 'Aug', inflow: 1850000, outflow: 890000, balance: 3480000, detail: 'Enterprise contract' },
  { label: 'Sep', inflow: 1620000, outflow: 970000, balance: 4130000, detail: 'On-time settlements' },
  { label: 'Oct', inflow: 1940000, outflow: 1040000, balance: 5030000, detail: 'Seasonal inflow spike' },
  { label: 'Nov', inflow: 1720000, outflow: 980000, balance: 5770000, detail: 'Current projection' },
];

const dataForecast: ChartPoint[] = [
  { label: 'Dec', inflow: 1850000, outflow: 1200000, balance: 3080000, detail: 'Projected Q3 Tax' },
  { label: 'Jan', inflow: 2100000, outflow: 950000, balance: 4230000, detail: 'Annual renewals' },
  { label: 'Feb', inflow: 1750000, outflow: 980000, balance: 5000000, detail: 'Steady operations' },
  { label: 'Mar', inflow: 2400000, outflow: 1300000, balance: 6100000, detail: 'FY close billings' },
  { label: 'Apr', inflow: 2150000, outflow: 990000, balance: 7260000, detail: 'Q1 expansion' },
];

export const CashFlowDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('monthly');
  const [hoveredPoint, setHoveredPoint] = useState<ChartPoint | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const chartContainerRef = useRef<HTMLDivElement>(null);

  const getActiveData = (): ChartPoint[] => {
    if (timeRange === 'weekly') return dataWeekly;
    if (timeRange === 'forecast') return dataForecast;
    return dataMonthly;
  };

  const chartData = getActiveData();
  const availableBalance = 2480450;
  const totalInflow = chartData.reduce((acc, curr) => acc + curr.inflow, 0);
  const totalOutflow = chartData.reduce((acc, curr) => acc + curr.outflow, 0);

  const maxVal = Math.max(...chartData.map((d) => Math.max(d.inflow, d.outflow, d.balance))) * 1.15;

  const handleRangeChange = (range: TimeRange) => {
    setTimeRange(range);
    setHoveredPoint(null);
    setHoveredIndex(null);
    setMousePos(null);
  };

  // Real-time mouse movement tracking for cursor-following info box
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!chartContainerRef.current) return;
    const rect = chartContainerRef.current.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    // Calculate nearest data point index
    const stepWidth = rect.width / (chartData.length + 1);
    const calculatedIndex = Math.round(rawX / stepWidth - 1);
    const clampedIndex = Math.max(0, Math.min(calculatedIndex, chartData.length - 1));

    setHoveredIndex(clampedIndex);
    setHoveredPoint(chartData[clampedIndex]);
    setMousePos({ x: rawX, y: rawY });
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
    setHoveredIndex(null);
    setMousePos(null);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!chartContainerRef.current || e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = chartContainerRef.current.getBoundingClientRect();
    const rawX = touch.clientX - rect.left;
    const rawY = touch.clientY - rect.top;

    const stepWidth = rect.width / (chartData.length + 1);
    const calculatedIndex = Math.round(rawX / stepWidth - 1);
    const clampedIndex = Math.max(0, Math.min(calculatedIndex, chartData.length - 1));

    setHoveredIndex(clampedIndex);
    setHoveredPoint(chartData[clampedIndex]);
    setMousePos({ x: rawX, y: rawY });
  };

  // Calculate dynamic floating tooltip coordinates
  const tooltipWidth = 230;
  const tooltipHeight = 135;
  const containerWidth = chartContainerRef.current?.clientWidth || 700;
  const containerHeight = chartContainerRef.current?.clientHeight || 260;

  const tooltipX = mousePos
    ? mousePos.x > containerWidth - tooltipWidth - 20
      ? Math.max(10, mousePos.x - tooltipWidth - 16)
      : mousePos.x + 16
    : 0;

  const tooltipY = mousePos
    ? Math.max(8, Math.min(mousePos.y - 65, containerHeight - tooltipHeight - 8))
    : 0;

  // Active SVG X coordinate for scrubber laser line
  const activeSvgX =
    hoveredIndex !== null
      ? (700 / (chartData.length + 1)) * (hoveredIndex + 1)
      : null;

  return (
    <section id="cash-flow" className="relative py-24 md:py-32 bg-[#070908] border-t border-[#1C241E] overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] rounded-full bg-[#A1E705]/5 blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Headline — Center Aligned with Scroll Highlight */}
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141A15] border border-[#222B24] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#A1E705]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#A1E705] font-semibold">
              Cash Flow Engine
            </span>
          </div>

          <h2 className="relative text-3xl sm:text-5xl font-bold tracking-tight text-[#F8FAF7] font-display">
            Know Where Your Money Is Going. <br />
            <ScrollHighlightText>And Where It's Headed.</ScrollHighlightText>
          </h2>
          <p className="text-base text-[#9EA69F] mt-3 max-w-lg mx-auto font-normal leading-relaxed">
            Real-time cash clarity with automated bank feeds and forward-looking runway forecasts.
          </p>
        </div>

        {/* Dashboard Frame */}
        <div className="rounded-3xl bg-[#0E120F] border border-[#222B24] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#1C241E]">
            
            {/* Time Range Selector */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#141A15] border border-[#222B24] w-fit max-w-full overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                onClick={() => handleRangeChange('weekly')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
                  timeRange === 'weekly'
                    ? 'bg-[#A1E705] text-[#0A0D0B] font-bold shadow-[0_0_15px_rgba(161,231,5,0.3)]'
                    : 'text-[#9EA69F] hover:text-[#F8FAF7] hover:bg-[#18201A]'
                }`}
              >
                Weekly (7D)
              </button>
              <button
                onClick={() => handleRangeChange('monthly')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
                  timeRange === 'monthly'
                    ? 'bg-[#A1E705] text-[#0A0D0B] font-bold shadow-[0_0_15px_rgba(161,231,5,0.3)]'
                    : 'text-[#9EA69F] hover:text-[#F8FAF7] hover:bg-[#18201A]'
                }`}
              >
                Monthly (6M)
              </button>
              <button
                onClick={() => handleRangeChange('forecast')}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1 ${
                  timeRange === 'forecast'
                    ? 'bg-[#A1E705] text-[#0A0D0B] font-bold shadow-[0_0_15px_rgba(161,231,5,0.3)]'
                    : 'text-[#9EA69F] hover:text-[#F8FAF7] hover:bg-[#18201A]'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                Forecast
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-[#9EA69F]">
              <Calendar className="w-3.5 h-3.5 text-[#A1E705]" />
              <span>FY 2026–27 Sync</span>
            </div>
          </div>

          {/* 3 Core High-Clarity Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            
            {/* 1. Available Balance */}
            <div className="p-5 rounded-xl bg-[#141A15] border border-[#222B24]">
              <span className="text-xs font-mono text-[#9EA69F] uppercase tracking-wider block mb-1">
                Available Liquid Cash
              </span>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-[#F8FAF7]">
                ₹<AnimatedCounter to={availableBalance} duration={1400} />
              </div>
              <span className="text-xs font-mono text-[#A1E705] flex items-center gap-1 mt-1.5">
                ● 11.4 Months Runway
              </span>
            </div>

            {/* 2. Total Inflow */}
            <div className="p-5 rounded-xl bg-[#141A15] border border-[#222B24]">
              <span className="text-xs font-mono text-[#9EA69F] uppercase tracking-wider block mb-1">
                Total Inflows
              </span>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-[#A1E705]">
                +₹<AnimatedCounter to={totalInflow} duration={1400} />
              </div>
              <span className="text-xs font-mono text-[#9EA69F] flex items-center gap-1 mt-1.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A1E705]" /> Reconciled Invoices
              </span>
            </div>

            {/* 3. Total Outflows */}
            <div className="p-5 rounded-xl bg-[#141A15] border border-[#222B24]">
              <span className="text-xs font-mono text-[#9EA69F] uppercase tracking-wider block mb-1">
                Total Outflows
              </span>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-[#F8FAF7]">
                -₹<AnimatedCounter to={totalOutflow} duration={1400} />
              </div>
              <span className="text-xs font-mono text-amber-400 flex items-center gap-1 mt-1.5">
                <ArrowDownLeft className="w-3.5 h-3.5" /> Payroll & Operations
              </span>
            </div>

          </div>

          {/* Clean Interactive SVG Chart */}
          <div className="relative p-5 sm:p-6 rounded-xl bg-[#141A15] border border-[#222B24]">
            
            {/* Chart Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-mono">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A1E705]" />
                  <span className="text-[#F8FAF7]">Inflow</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3E4A43]" />
                  <span className="text-[#9EA69F]">Outflow</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[#9EA69F]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A1E705] animate-pulse" />
                <span>Hover & glide across chart for live metrics</span>
              </div>
            </div>

            {/* Chart Canvas with Real-time Mouse & Touch Scrubbing */}
            <div
              ref={chartContainerRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleMouseLeave}
              className="relative w-full h-[220px] sm:h-[260px] cursor-crosshair select-none"
            >
              <svg className="w-full h-full overflow-visible" viewBox="0 0 700 240" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A1E705" />
                    <stop offset="100%" stopColor="#657B38" />
                  </linearGradient>
                </defs>

                {/* Horizontal guide lines */}
                {[0.25, 0.5, 0.75].map((r) => (
                  <line
                    key={r}
                    x1="0"
                    y1={240 * r}
                    x2="700"
                    y2={240 * r}
                    stroke="#1C241E"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}

                {/* Real-time Vertical Scrubber Laser Line & Highlight Column */}
                {activeSvgX !== null && (
                  <g className="pointer-events-none transition-all duration-100">
                    <rect
                      x={activeSvgX - 22}
                      y="10"
                      width="44"
                      height="220"
                      fill="#A1E705"
                      opacity="0.05"
                      rx="6"
                    />
                    <line
                      x1={activeSvgX}
                      y1="10"
                      x2={activeSvgX}
                      y2="230"
                      stroke="#A1E705"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                      opacity="0.85"
                    />
                  </g>
                )}

                {chartData.map((pt, i) => {
                  const stepX = 700 / (chartData.length + 1);
                  const x = stepX * (i + 1);
                  const barWidth = 24;
                  const inH = (pt.inflow / maxVal) * 180;
                  const outH = (pt.outflow / maxVal) * 180;
                  const balY = 220 - (pt.balance / maxVal) * 170;
                  const isHovered = hoveredIndex === i;

                  return (
                    <g key={pt.label} className="cursor-pointer group">
                      {/* Inflow bar */}
                      <rect
                        x={x - barWidth - 2}
                        y={230 - inH}
                        width={barWidth}
                        height={Math.max(inH, 4)}
                        rx="3"
                        fill="url(#chartBarGrad)"
                        className={`transition-all duration-150 ${
                          isHovered
                            ? 'opacity-100 filter drop-shadow-[0_0_10px_rgba(161,231,5,0.7)]'
                            : hoveredIndex !== null
                            ? 'opacity-40'
                            : 'opacity-80 group-hover:opacity-100'
                        }`}
                      />

                      {/* Outflow bar */}
                      <rect
                        x={x + 2}
                        y={230 - outH}
                        width={barWidth}
                        height={Math.max(outH, 4)}
                        rx="3"
                        fill={isHovered ? '#3E4F42' : '#232C25'}
                        className={`transition-all duration-150 ${
                          isHovered
                            ? 'opacity-100'
                            : hoveredIndex !== null
                            ? 'opacity-40'
                            : 'opacity-80'
                        }`}
                      />

                      {/* X label */}
                      <text
                        x={x}
                        y={240}
                        fill={isHovered ? '#A1E705' : '#6E776F'}
                        fontSize="11"
                        fontWeight={isHovered ? 'bold' : 'normal'}
                        textAnchor="middle"
                        fontFamily="JetBrains Mono"
                        className="transition-colors duration-150"
                      >
                        {pt.label}
                      </text>

                      {/* Balance dot */}
                      <circle
                        cx={x}
                        cy={balY}
                        r={isHovered ? 6 : 4}
                        fill="#A1E705"
                        stroke="#0A0D0B"
                        strokeWidth={isHovered ? 2.5 : 2}
                        className="transition-all duration-150"
                      />
                      {isHovered && (
                        <circle
                          cx={x}
                          cy={balY}
                          r={13}
                          fill="none"
                          stroke="#A1E705"
                          strokeWidth="1.5"
                          opacity="0.5"
                          className="animate-ping"
                          style={{
                            transformOrigin: `${x}px ${balY}px`,
                            animationDuration: '1.8s',
                          }}
                        />
                      )}
                    </g>
                  );
                })}

                {/* Connecting Trend Line */}
                {chartData.length > 1 && (
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, ease: 'easeOut' }}
                    d={chartData.reduce((acc, pt, i) => {
                      const stepX = 700 / (chartData.length + 1);
                      const x = stepX * (i + 1);
                      const y = 220 - (pt.balance / maxVal) * 170;
                      return `${acc} ${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                    }, '')}
                    fill="none"
                    stroke="#A1E705"
                    strokeWidth="2"
                  />
                )}
              </svg>

              {/* Real-time Cursor Floating Info Box */}
              <AnimatePresence>
                {hoveredPoint && mousePos && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      x: tooltipX,
                      y: tooltipY,
                    }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{
                      x: { type: 'spring', damping: 28, stiffness: 400 },
                      y: { type: 'spring', damping: 28, stiffness: 400 },
                      opacity: { duration: 0.12 },
                      scale: { duration: 0.12 },
                    }}
                    className="absolute top-0 left-0 z-30 pointer-events-none"
                    style={{ width: `${tooltipWidth}px` }}
                  >
                    <div className="p-3.5 rounded-xl bg-[#0E1310]/95 backdrop-blur-xl border border-[#A1E705]/50 shadow-[0_12px_35px_rgba(0,0,0,0.85),0_0_25px_rgba(161,231,5,0.22)] text-xs font-mono">
                      
                      {/* Header: Period + Status Indicator */}
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#222C24]">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#A1E705] animate-pulse" />
                          <span className="font-bold text-[#F8FAF7] text-sm font-display tracking-wide">
                            {hoveredPoint.label}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#A1E705] bg-[#1A251D] px-2 py-0.5 rounded-full border border-[#2B3B2F] font-semibold">
                          Live Feed
                        </span>
                      </div>

                      {/* Detail / Reason Context */}
                      <div className="text-[11px] text-[#9EA69F] mb-2.5 truncate font-sans">
                        {hoveredPoint.detail}
                      </div>

                      {/* Real-time Financial Breakdown */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[#9EA69F] flex items-center gap-1.5 text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A1E705]" />
                            Inflow:
                          </span>
                          <span className="text-[#A1E705] font-bold">
                            +₹{formatIndianCurrency(hoveredPoint.inflow)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#9EA69F] flex items-center gap-1.5 text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#526056]" />
                            Outflow:
                          </span>
                          <span className="text-[#D8E0D9] font-medium">
                            -₹{formatIndianCurrency(hoveredPoint.outflow)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-[#1C251F]">
                          <span className="text-[#6E776F] text-[10px] uppercase tracking-wider">
                            Net Balance:
                          </span>
                          <span className="text-[#F8FAF7] font-bold">
                            ₹{formatIndianCurrency(hoveredPoint.balance)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* Simple Verified Activity Bar */}
          <div className="mt-6 pt-4 border-t border-[#1C241E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#9EA69F]">
              <span className="w-2 h-2 rounded-full bg-[#A1E705]" />
              <span>Latest Verified Inflow:</span>
              <span className="text-[#F8FAF7] font-semibold">Tata Digital (+₹3,54,000)</span>
            </div>
            <span className="text-[#A1E705]">Reconciled via HDFC Bank Feed</span>
          </div>

        </div>

      </div>
    </section>
  );
};
