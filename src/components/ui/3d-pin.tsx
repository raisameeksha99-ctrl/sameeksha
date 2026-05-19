"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export const PinContainer = ({
  children,
  title,
  href,
  className,
  containerClassName,
}: {
  children: React.ReactNode;
  title?: string;
  href?: string;
  className?: string;
  containerClassName?: string;
}) => {
  const navigate = useNavigate();
  const [transform, setTransform] = useState("rotateX(0deg)");
  const [isMobile, setIsMobile] = useState(true);

  React.useEffect(() => {
    const checkDevice = () => {
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      const isLowPerf = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setIsMobile(isTouch || isLowPerf);
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  const onMouseEnter = () => {
    if (isMobile) return;
    setTransform("rotateX(15deg) scale(1.02)");
  };
  const onMouseLeave = () => {
    if (isMobile) return;
    setTransform("rotateX(0deg) scale(1)");
  };

  const handleClick = (e: React.MouseEvent) => {
    if (href) {
      if (href.startsWith("/")) {
        e.preventDefault();
        navigate(href);
      } else {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    }
  };

  return (
    <div
      className={cn(
        "relative group/pin z-50 cursor-pointer w-full",
        containerClassName
      )}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={handleClick}
    >
      <div
        style={{
          perspective: isMobile ? undefined : "1000px",
          transformStyle: isMobile ? undefined : "preserve-3d",
        }}
        className="relative w-full h-full"
      >
        <div
          style={{
            transform: isMobile ? undefined : transform,
            transformStyle: isMobile ? undefined : "preserve-3d",
          }}
          className="relative w-full h-full transition-transform duration-500"
        >
          <div className={cn("relative z-50 w-full h-full", className)}>{children}</div>
        </div>
      </div>
      <PinPerspective title={title} isMobile={isMobile} />
    </div>
  );
};

export const PinPerspective = ({
  title,
  isMobile,
}: {
  title?: string;
  isMobile?: boolean;
}) => {
  if (isMobile) return null;
  return (
    <motion.div className="pointer-events-none w-full h-full absolute inset-0 flex items-center justify-center opacity-0 group-hover/pin:opacity-100 z-[60] transition duration-500">
      <div className="w-full h-full -mt-7 flex-none relative">
        <div className="absolute top-0 inset-x-0 flex justify-center">
          <div className="relative flex space-x-2 items-center z-10 rounded-full bg-[var(--bg-muted)] py-1.5 px-4 ring-1 ring-[var(--border)] group-hover/pin:ring-[var(--color-brand-500)]/50 transition-all shadow-xl">
            <span className="relative z-20 text-[var(--fg)] text-xs font-semibold inline-block py-0.5">
              {title}
            </span>
            <span className="absolute -bottom-0 left-[1.125rem] h-px w-[calc(100%-2.25rem)] bg-gradient-to-r from-transparent via-[var(--color-brand-500)] to-transparent transition-opacity duration-500 opacity-40"></span>
          </div>
        </div>

        <div
          style={{
            perspective: "1000px",
            transform: "rotateX(70deg) translateZ(0)",
          }}
          className="absolute left-1/2 top-1/2 ml-[0.09375rem] mt-4 -translate-x-1/2 -translate-y-1/2"
        >
          <>
            {[0, 2, 4].map((delay) => (
              <motion.div
                key={delay}
                initial={{
                  opacity: 0,
                  scale: 0,
                  x: "-50%",
                  y: "-50%",
                }}
                animate={{
                  opacity: [0, 1, 0.5, 0],
                  scale: 1,
                  z: 0,
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  delay: delay,
                }}
                className="absolute left-1/2 top-1/2 h-[11.25rem] w-[11.25rem] rounded-[50%] bg-[var(--color-brand-500)]/[0.08] shadow-[0_8px_16px_rgb(0_0_0/0.1)]"
              ></motion.div>
            ))}
          </>
        </div>

        <>
          <motion.div className="absolute right-1/2 bottom-1/2 bg-gradient-to-b from-transparent to-[var(--color-brand-500)] translate-y-[14px] w-px h-20 group-hover/pin:h-40 blur-[2px]" />
          <motion.div className="absolute right-1/2 bottom-1/2 bg-gradient-to-b from-transparent to-[var(--color-brand-500)] translate-y-[14px] w-px h-20 group-hover/pin:h-40" />
          <motion.div className="absolute right-1/2 translate-x-[1.5px] bottom-1/2 bg-[var(--color-brand-600)] translate-y-[14px] w-[4px] h-[4px] rounded-full z-40 blur-[3px]" />
          <motion.div className="absolute right-1/2 translate-x-[0.5px] bottom-1/2 bg-[var(--color-brand-300)] translate-y-[14px] w-[2px] h-[2px] rounded-full z-40" />
        </>
      </div>
    </motion.div>
  );
};
