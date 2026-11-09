import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Check, ArrowUpRight } from 'lucide-react';
import { HeroThreeBackground } from './HeroThreeBackground';
import { HeroDashboardMockup } from './HeroDashboardMockup';
import { Card3DTilt } from '../ui/Card3DTilt';

export const Hero: React.FC = () => {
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
    <section id="hero" className="relative w-full min-h-[96vh] pt-32 sm:pt-36 pb-20 sm:pb-28 overflow-hidden bg-[#070908]">
      
      {/* 1. Interactive 3D WebGL Background (Three.js Particle Wave & 3D Rupee Tokens) */}
      <HeroThreeBackground />

      {/* 2. Full-Bleed Atmospheric Volumetric Lime Beams & Flares */}
      <div className="absolute -top-20 -left-20 w-[550px] h-[550px] beam-light-flare pointer-events-none z-0 opacity-90" />
      <div className="absolute top-0 left-0 w-[750px] h-[600px] beam-light-ray pointer-events-none z-0 rotate-12 opacity-80" />
      <div className="absolute top-1/4 -right-28 w-[500px] h-[500px] rounded-full bg-[#A1E705]/10 blur-[150px] pointer-events-none z-0" />

      {/* 3. Subtle Architectural Blueprint Grid & Star Dust */}
      <div className="absolute inset-0 bg-grid-blueprint opacity-35 pointer-events-none z-0" />
      <div className="absolute inset-0 star-dust opacity-30 pointer-events-none z-0" />

      {/* Hero Foreground Content (Unenclosed, Expansive Full Layout) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        
        {/* Centered Typography & Action Controls */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          
          {/* Dual Pill Badge: [ Popular ] [ 5000+ 5 Star Review ] */}
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#141A15]/90 border border-[#232C25] backdrop-blur-md mb-8 shadow-sm hover:border-[#A1E705]/40 transition-colors"
          >
            <span className="px-3 py-1 rounded-full bg-[#2A3728] text-[11px] font-semibold text-[#A1E705] font-mono">
              Popular
            </span>
            <div className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono text-[#9EA69F]">
              <Star className="w-3.5 h-3.5 text-[#A1E705] fill-[#A1E705]" />
              <span>5000+ 5 Star Review</span>
            </div>
          </motion.div>

          {/* Bold Centered Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] as const }}
            className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#F8FAF7] font-display leading-[1.08] mb-6"
          >
            Trusted Accounting for <br />
            <span className="text-[#F8FAF7]">Thriving Businesses</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-base sm:text-lg text-[#9EA69F] max-w-xl font-normal leading-relaxed mb-10"
          >
            Manage money, track spending, and grow smarter with our all-in-one fintech SaaS solution.
          </motion.p>

          {/* Combined Pill Email Input Container */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="w-full max-w-md sm:max-w-lg"
          >
            <div className="relative flex items-center p-1.5 rounded-full bg-[#131914]/90 border border-[#263229] focus-within:border-[#A1E705]/60 shadow-[0_12px_40px_rgba(0,0,0,0.6),0_0_25px_rgba(161,231,5,0.1)] backdrop-blur-xl transition-all">
              <input
                id="hero-email-input"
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
          </motion.form>

        </div>

        {/* 4. Interactive 3D Perspective Tilt on the Central Dashboard Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 45 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.55, ease: [0.16, 1, 0.3, 1] as const }}
          className="w-full relative z-10"
        >
          <Card3DTilt maxTilt={6} scale={1.01}>
            <HeroDashboardMockup />
          </Card3DTilt>
        </motion.div>

      </div>

    </section>
  );
};
