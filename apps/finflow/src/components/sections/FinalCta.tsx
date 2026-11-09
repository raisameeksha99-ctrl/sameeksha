import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollHighlightText } from '../ui/ScrollHighlightText';
import { Star, Check, ArrowUpRight } from 'lucide-react';

export const FinalCta: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail('');
    }, 4000);
  };

  return (
    <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Outer Rounded Container with Corner Light Ray */}
      <div className="relative rounded-[28px] sm:rounded-[36px] bg-[#0A0D0B] border border-[#222B24] p-8 sm:p-14 lg:p-20 overflow-hidden text-center shadow-[0_20px_70px_rgba(0,0,0,0.8)]">
        
        {/* Neon Lime Corner Ray & Ambient Glow */}
        <div className="absolute -top-20 -left-20 w-96 h-96 beam-light-flare pointer-events-none" />
        <div className="absolute top-0 left-0 w-[500px] h-[400px] beam-light-ray pointer-events-none rotate-12" />
        <div className="absolute inset-0 bg-grid-blueprint opacity-35 pointer-events-none" />
        <div className="absolute inset-0 star-dust opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#141A15]/90 border border-[#232C25] backdrop-blur-md mb-6">
            <span className="px-3 py-1 rounded-full bg-[#2A3728] text-[11px] font-semibold text-[#A1E705] font-mono">
              Get Started
            </span>
            <div className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono text-[#9EA69F]">
              <Star className="w-3.5 h-3.5 text-[#A1E705] fill-[#A1E705]" />
              <span>Join 5000+ Fast-Growing Businesses</span>
            </div>
          </div>

          {/* Headline */}
          <h2 className="relative text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F8FAF7] font-display leading-[1.1] mb-6">
            Take Control of Your <br />
            <ScrollHighlightText>Business Accounting</ScrollHighlightText>
          </h2>

          <p className="text-base text-[#9EA69F] max-w-lg mx-auto mb-10 leading-relaxed">
            Start tracking cash flow, syncing bank accounts, and understanding your numbers in under 3 minutes.
          </p>

          {/* Combined Pill Input Container */}
          <form onSubmit={handleSubmit} className="w-full max-w-md sm:max-w-lg mb-8">
            <div className="relative flex items-center p-1.5 rounded-full bg-[#131914]/90 border border-[#263229] focus-within:border-[#A1E705]/60 shadow-[0_10px_35px_rgba(0,0,0,0.5),0_0_20px_rgba(161,231,5,0.08)] backdrop-blur-xl transition-all">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="What's your work email?"
                className="bg-transparent text-sm sm:text-base text-[#F8FAF7] placeholder-[#6E776F] px-4 py-2 sm:py-2.5 w-full focus:outline-none"
                required
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#A1E705] hover:bg-[#b2f518] text-[#0A0D0B] text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 shrink-0 shadow-[0_0_20px_rgba(161,231,5,0.3)] hover:shadow-[0_0_30px_rgba(161,231,5,0.5)] cursor-pointer active:scale-95"
              >
                {submitted ? (
                  <span className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 stroke-[3]" /> Access Granted
                  </span>
                ) : (
                  <span>Get Started for free</span>
                )}
              </button>
            </div>
          </form>

          <p className="text-xs text-[#6E776F] font-mono">
            Zero credit card required • Instant 14-day full access • RBI-compliant
          </p>

        </div>

      </div>

    </section>
  );
};
