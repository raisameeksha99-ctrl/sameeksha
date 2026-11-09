import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogoPreloader } from './components/ui/LogoPreloader';
import { ScrollProgressRadar } from './components/ui/ScrollProgressRadar';
import { AmbientBackgroundAnimation } from './components/ui/AmbientBackgroundAnimation';
import { ProgressiveReveal } from './components/ui/ProgressiveReveal';
import { Navbar } from './components/Navbar';
import { Hero } from './components/hero/Hero';
import { FeaturesBento } from './components/sections/FeaturesBento';
import { CashFlowDashboard } from './components/sections/CashFlowDashboard';
import { HowItWorks } from './components/sections/HowItWorks';
import { FinalCta } from './components/sections/FinalCta';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
  const [introFinished, setIntroFinished] = useState(false);

  return (
    <div className="min-h-screen bg-[#070908] text-[#F8FAF7] overflow-x-hidden selection:bg-[#A1E705] selection:text-[#070908] relative">
      {/* Subtle Low-Opacity Background Animation */}
      <AmbientBackgroundAnimation />

      {/* Logo Intro Animation */}
      {!introFinished && (
        <LogoPreloader onComplete={() => setIntroFinished(true)} />
      )}

      {/* Top Scroll Indicator */}
      <ScrollProgressRadar />

      {/* Navigation Bar — Always Fixed to Viewport Window */}
      <Navbar />

      {/* Main Website Flow */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.6,
          ease: 'easeOut',
        }}
        className="relative z-10"
      >
        <main>
          {/* Section 1: Hero (Redesigned per Reference: Bezel, Lime Rays, Centered Copy, Pill Input & Dashboard Mockup) */}
          <Hero />

          {/* Section 2: Features Bento Grid */}
          <ProgressiveReveal threshold={0.15}>
            <FeaturesBento />
          </ProgressiveReveal>

          {/* Section 3: Interactive Cash-Flow Experience */}
          <ProgressiveReveal threshold={0.12}>
            <CashFlowDashboard />
          </ProgressiveReveal>

          {/* Section 4: How FinFlow Works */}
          <ProgressiveReveal threshold={0.15}>
            <HowItWorks />
          </ProgressiveReveal>

          {/* Section 5: Final CTA */}
          <ProgressiveReveal threshold={0.2}>
            <FinalCta />
          </ProgressiveReveal>
        </main>

        {/* Section 6: Minimal Dark Footer */}
        <Footer />
      </motion.div>
    </div>
  );
};

export default App;
