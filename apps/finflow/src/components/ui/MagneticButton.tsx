import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onClick,
  variant = 'primary',
  strength = 0.35,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    
    // Magnetic physical pull
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const distanceX = (clientX - centerX) * strength;
    const distanceY = (clientY - centerY) * strength;
    setPosition({ x: distanceX, y: distanceY });

    // Cursor spotlight percentage inside button
    const spotX = ((clientX - left) / width) * 100;
    const spotY = ((clientY - top) / height) * 100;
    setSpotlightPos({ x: spotX, y: spotY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-[#A1E705] text-[#121515] font-bold shadow-[0_0_20px_rgba(161,231,5,0.25)] hover:shadow-[0_0_40px_rgba(161,231,5,0.5),0_0_15px_rgba(161,231,5,0.7)] border border-[#A1E705]';
      case 'secondary':
        return 'bg-[#181C1B] text-[#F6F8F5] border border-[#2A322E] hover:border-[#A1E705]/60 hover:shadow-[0_0_25px_rgba(161,231,5,0.15)]';
      case 'ghost':
        return 'bg-transparent text-[#9EA79F] hover:text-[#F6F8F5] border border-transparent hover:border-[#2A322E] hover:bg-[#181C1B]/60';
    }
  };

  return (
    <motion.button
      ref={buttonRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      animate={{
        x: position.x,
        y: position.y,
        scale: isHovered ? 1.035 : 1,
      }}
      whileTap={{ scale: 0.96 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 18,
        mass: 0.15,
      }}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold cursor-pointer select-none overflow-hidden transition-all duration-300 group ${getVariantStyles()} ${className}`}
    >
      {/* Dynamic Cursor Light Spotlight (tracks mouse movement) */}
      {variant === 'secondary' && isHovered && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-60"
          style={{
            background: `radial-gradient(circle 60px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(161, 231, 5, 0.22), transparent)`,
          }}
        />
      )}

      {/* Shimmer Light Reflection Sweep on Hover */}
      <div className="absolute inset-0 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-in-out pointer-events-none bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-12 z-0" />

      {/* Ambient Pulsing Glow Border for Primary */}
      {variant === 'primary' && (
        <div className="absolute inset-0 rounded-full border border-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      )}

      {/* Button Content with Z-index to stay above shimmer */}
      <span className="relative z-10 flex items-center gap-2 transition-transform duration-200">
        {children}
      </span>
    </motion.button>
  );
};
