import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LogoPreloaderProps {
  onComplete: () => void;
}

export const LogoPreloader: React.FC<LogoPreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Lock body scroll while intro is playing
    document.body.style.overflow = 'hidden';

    // Animate progress from 0% to 100% over ~1.7 seconds
    const startTime = performance.now();
    const duration = 1700;

    const updateCounter = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const pct = Math.min(Math.round((elapsed / duration) * 100), 100);
      setProgress(pct);

      if (elapsed < duration) {
        requestAnimationFrame(updateCounter);
      } else {
        // Trigger exit sequence after brief pause (around 2.1s total)
        setTimeout(() => {
          setIsExiting(true);
        }, 300);
      }
    };

    const animId = requestAnimationFrame(updateCounter);

    return () => {
      cancelAnimationFrame(animId);
      document.body.style.overflow = '';
    };
  }, []);

  const handleAnimationComplete = () => {
    document.body.style.overflow = '';
    onComplete();
  };

  const letters = 'FinFlow'.split('');

  return (
    <AnimatePresence onExitComplete={handleAnimationComplete}>
      {!isExiting ? (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{
            y: '-100%',
            transition: {
              duration: 0.65,
              ease: [0.76, 0, 0.24, 1] as const,
            },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#121515] select-none cursor-default overflow-hidden"
        >
          {/* Subtle Ambient Radial Lime Halo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 0.15 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
            className="absolute w-[450px] h-[450px] rounded-full bg-[#A1E705] blur-[140px] pointer-events-none"
          />

          {/* Background Micro Grid */}
          <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none" />

          {/* Center Logo Group */}
          <div className="relative z-10 flex flex-col items-center">
            
            {/* Animated SVG Monogram Box */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0, rotate: -8 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
              className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#111411] border border-[#292D26] flex items-center justify-center shadow-[0_0_35px_rgba(161,231,5,0.15)] mb-6 group"
            >
              {/* Outer pulsing ring */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: [0, 0.6, 0], scale: [0.9, 1.35, 1.5] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-2xl border border-[#A1E705]/40 pointer-events-none"
              />

              {/* FinFlow Geometric SVG Drawing */}
              <svg
                viewBox="0 0 40 40"
                className="w-12 h-12 text-[#A1E705] overflow-visible"
                fill="none"
              >
                {/* Top Bar */}
                <motion.line
                  x1="8"
                  y1="10"
                  x2="32"
                  y2="10"
                  stroke="#A1E705"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: 'easeInOut' }}
                />

                {/* Middle Bar */}
                <motion.line
                  x1="8"
                  y1="20"
                  x2="24"
                  y2="20"
                  stroke="#A1E705"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.25, ease: 'easeInOut' }}
                />

                {/* Bottom Stem & Node */}
                <motion.line
                  x1="8"
                  y1="10"
                  x2="8"
                  y2="30"
                  stroke="#A1E705"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.05, ease: 'easeInOut' }}
                />

                {/* Pulsing Dot / Node */}
                <motion.circle
                  cx="28"
                  cy="28"
                  r="4.5"
                  fill="#A1E705"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 15,
                    delay: 0.5,
                  }}
                  className="drop-shadow-[0_0_12px_#A1E705]"
                />
              </svg>
            </motion.div>

            {/* Staggered Brand Typography: "FinFlow" */}
            <div className="flex items-center overflow-hidden mb-2">
              {letters.map((char, index) => (
                <motion.span
                  key={index}
                  initial={{ y: 35, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.35 + index * 0.06,
                    ease: [0.16, 1, 0.3, 1] as const,
                  }}
                  className={`text-3xl sm:text-4xl font-extrabold font-display tracking-tight ${
                    index >= 3 ? 'text-[#A1E705]' : 'text-[#F5F5EE]'
                  }`}
                >
                  {char}
                </motion.span>
              ))}
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8, type: 'spring' }}
                className="w-2 h-2 rounded-full bg-[#A1E705] ml-1 mt-3"
              />
            </div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.85 }}
              className="text-[11px] font-mono tracking-widest text-[#A5A99F] uppercase mb-8"
            >
              Financial Clarity for Growing Businesses
            </motion.p>

            {/* Sleek Progress Bar & Numerical Counter */}
            <div className="w-56 sm:w-64 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#6E7468]">INITIALIZING RAILS</span>
                <span className="text-[#A1E705] font-semibold">{progress}%</span>
              </div>

              {/* Progress Track */}
              <div className="h-[2px] w-full bg-[#1A2019] rounded-full overflow-hidden relative">
                <motion.div
                  className="h-full bg-[#A1E705] shadow-[0_0_8px_#A1E705]"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: 'linear' }}
                />
              </div>
            </div>

          </div>

          {/* Bottom Security / Trust Pill */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="absolute bottom-10 flex items-center gap-2 text-[10px] font-mono text-[#6E7468]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#A1E705] animate-ping" />
            <span>RBI AA SECURE RAIL • 256-BIT ENCRYPTION</span>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

