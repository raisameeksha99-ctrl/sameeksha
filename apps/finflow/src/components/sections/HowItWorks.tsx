import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollHighlightText } from '../ui/ScrollHighlightText';
import { Link2, Cpu, Compass, ArrowRight } from 'lucide-react';

interface Step {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
}

const steps: Step[] = [
  {
    step: '01',
    title: 'Connect your accounts',
    subtitle: '60-second setup',
    description:
      'Link your Indian current accounts (HDFC, ICICI, SBI, Axis) and payment gateways with 256-bit bank-grade encryption.',
    icon: Link2,
  },
  {
    step: '02',
    title: 'Let FinFlow organize',
    subtitle: 'Automated reconciliation',
    description:
      'Our engine categorizes transactions, matches vendor invoices with GST records, and flags cash anomalies in real time.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Make confident decisions',
    subtitle: 'Clear forward runway',
    description:
      'Simulate future cash flows before hiring senior talent or committing to leases. Know exactly where your finances stand.',
    icon: Compass,
  },
];

export const HowItWorks: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  return (
    <section id="how-it-works" className="relative py-24 md:py-32 bg-[#070908] border-t border-[#1C241E] overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/4 w-80 h-80 rounded-full bg-[#A1E705]/5 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header — Center Aligned with Scroll Highlight */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141A15] border border-[#222B24] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#A1E705]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#A1E705] font-semibold">
              Simple 3-Step Flow
            </span>
          </div>

          <h2 className="relative text-3xl sm:text-5xl font-bold tracking-tight text-[#F8FAF7] font-display leading-[1.1]">
            Less Financial Confusion. <br />
            <ScrollHighlightText>More Confident Decisions.</ScrollHighlightText>
          </h2>
          <p className="text-base text-[#9EA69F] mt-3 max-w-lg mx-auto font-normal leading-relaxed">
            From raw bank statements to forward-looking clarity in three simple steps.
          </p>
        </div>

        {/* 3 Connected Step Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
          {steps.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeStep === index;

            return (
              <div
                key={item.step}
                onMouseEnter={() => setActiveStep(index)}
                className={`p-7 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer relative overflow-hidden group ${
                  isActive
                    ? 'bg-[#141A15] border-[#A1E705]/60 shadow-[0_15px_35px_rgba(0,0,0,0.5),0_0_20px_rgba(161,231,5,0.08)]'
                    : 'bg-[#0E120F] border-[#222B24] hover:bg-[#141A15] hover:border-[#333F36]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className={`text-3xl font-extrabold font-mono tracking-tighter ${
                        isActive ? 'text-[#A1E705]' : 'text-[#6E776F] group-hover:text-[#9EA69F]'
                      }`}
                    >
                      {item.step}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                        isActive ? 'bg-[#A1E705] text-[#0A0D0B]' : 'bg-[#18201A] text-[#9EA69F]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-[#F8FAF7] font-display mb-1.5">
                    {item.title}
                  </h3>
                  <span className="text-xs font-mono text-[#A1E705] block mb-3">
                    {item.subtitle}
                  </span>
                  <p className="text-sm text-[#9EA69F] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-[#1E2620] flex items-center justify-between text-xs font-mono text-[#9EA69F]">
                  <span>Step {index + 1} of 3</span>
                  <ArrowRight className={`w-4 h-4 transition-transform ${isActive ? 'text-[#A1E705] translate-x-1' : 'text-[#6E776F]'}`} />
                </div>

                {isActive && (
                  <motion.div
                    layoutId="activeStepHighlight"
                    className="absolute top-0 left-0 right-0 h-1 bg-[#A1E705]"
                  />
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
