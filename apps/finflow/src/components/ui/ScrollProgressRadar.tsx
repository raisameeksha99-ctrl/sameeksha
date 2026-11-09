import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const ScrollProgressRadar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    /* Top Floating Acid Lime Progress Laser */
    <div className="fixed top-0 left-0 right-0 h-[2.5px] bg-[#111411] z-[60] pointer-events-none">
      <motion.div
        className="h-full bg-[#A1E705] shadow-[0_0_12px_#A1E705]"
        style={{ scaleX, transformOrigin: '0%' }}
      />
    </div>
  );
};
