import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

interface ScrollHighlightTextProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  highlightColor?: string;
  defaultColor?: string;
  showBrush?: boolean;
}

export const ScrollHighlightText: React.FC<ScrollHighlightTextProps> = ({
  children,
  className = '',
  glow = true,
  highlightColor = '#A1E705',
  defaultColor = '#8A948C',
  showBrush = true,
}) => {
  const ref = useRef<HTMLSpanElement>(null);

  // Track the element's position relative to the viewport:
  // Starts transitioning when element top reaches 88% of viewport height (just entering)
  // Reaches full highlight when top reaches 48% (near viewport center)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 88%', 'start 48%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  // Color interpolation from muted slate to vibrant acid lime
  const color = useTransform(
    smoothProgress,
    [0, 0.75, 1],
    [defaultColor, highlightColor, highlightColor]
  );

  // Soft neon bloom glow that activates on scroll
  const textShadow = useTransform(
    smoothProgress,
    [0, 0.65, 1],
    [
      '0 0 0px rgba(161,231,5,0)',
      '0 0 24px rgba(161,231,5,0.45)',
      '0 0 16px rgba(161,231,5,0.25)',
    ]
  );

  // Fluorescent highlighter brush stroke underneath text
  const brushWidth = useTransform(smoothProgress, [0.1, 0.9], ['0%', '100%']);
  const brushOpacity = useTransform(smoothProgress, [0.1, 0.45, 1], [0, 0.3, 0.22]);

  return (
    <span ref={ref} className={`relative inline-block ${className}`}>
      {/* Background highlighter brush effect */}
      {showBrush && (
        <motion.span
          style={{
            width: brushWidth,
            opacity: brushOpacity,
          }}
          className="absolute left-0 bottom-0.5 sm:bottom-1 h-2.5 sm:h-3.5 -z-10 rounded-sm bg-gradient-to-r from-[#A1E705]/20 via-[#A1E705]/35 to-[#A1E705]/15 pointer-events-none blur-[2px]"
        />
      )}

      {/* Highlighted text */}
      <motion.span
        style={{
          color,
          textShadow: glow ? textShadow : undefined,
        }}
        className="transition-colors duration-150 inline-block font-display font-bold"
      >
        {children}
      </motion.span>
    </span>
  );
};
