import React, { useEffect, useState } from 'react';

interface AnimatedCounterProps {
  from?: number;
  to: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  formatter?: (val: number) => string;
}

// Indian Currency Formatter: 1845600 -> "18,45,600"
export const formatIndianCurrency = (val: number): string => {
  const rounded = Math.round(val);
  const str = rounded.toString();
  if (str.length <= 3) return str;
  
  const lastThree = str.substring(str.length - 3);
  const otherNumbers = str.substring(0, str.length - 3);
  const formattedOthers = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${formattedOthers},${lastThree}`;
};

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  from = 0,
  to,
  duration = 1600,
  prefix = '',
  suffix = '',
  className = '',
  formatter = formatIndianCurrency,
}) => {
  const [current, setCurrent] = useState(from);

  useEffect(() => {
    let startTime: number | null = null;
    let animId: number;

    const easeOutExpo = (t: number): number => {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    };

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutExpo(progress);

      const nextVal = from + (to - from) * easedProgress;
      setCurrent(nextVal);

      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      }
    };

    animId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animId);
  }, [from, to, duration]);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {prefix}{formatter(current)}{suffix}
    </span>
  );
};

