import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

export type CursorType = 'default' | 'pointer' | 'project'

export function CustomCursor() {
  const [cursorType, setCursorType] = useState<CursorType>('default')
  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(true)

  // Motion values for exact mouse position
  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)

  // Spring settings for smooth delayed follow (GPU accelerated)
  const springConfig = { damping: 30, stiffness: 220, mass: 0.5 }
  const springX = useSpring(mouseX, springConfig)
  const springY = useSpring(mouseY, springConfig)

  useEffect(() => {
    // Check if the device supports/prefers pointer interactions (disable on touch screens)
    const checkDevice = () => {
      const isTouch = window.matchMedia('(pointer: coarse)').matches
      const isLowPerf = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setIsMobile(isTouch || isLowPerf)
    }

    checkDevice()
    window.addEventListener('resize', checkDevice)

    if (isMobile) return

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
      if (!isVisible) setIsVisible(true)
    }

    const handleMouseLeaveWindow = () => {
      setIsVisible(false)
    }

    const handleMouseEnterWindow = () => {
      setIsVisible(true)
    }

    // Global mouseover scanner to adapt cursor states dynamically
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target) return

      // Find closest interactive element with data-cursor or standard controls
      const interactiveEl = target.closest('a, button, [role="button"], [data-cursor]') as HTMLElement | null

      if (interactiveEl) {
        const type = interactiveEl.getAttribute('data-cursor') as CursorType | null
        if (type === 'project') {
          setCursorType('project')
        } else {
          setCursorType('pointer')
        }
      } else {
        setCursorType('default')
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeaveWindow)
    document.addEventListener('mouseenter', handleMouseEnterWindow)
    document.addEventListener('mouseover', handleMouseOver)

    return () => {
      window.removeEventListener('resize', checkDevice)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeaveWindow)
      document.removeEventListener('mouseenter', handleMouseEnterWindow)
      document.removeEventListener('mouseover', handleMouseOver)
    }
  }, [mouseX, mouseY, isVisible, isMobile])

  if (isMobile || !isVisible) return null

  // Size configurations per state
  const sizes = {
    default: { width: 10, height: 10, radius: 5 },
    pointer: { width: 44, height: 44, radius: 22 },
    project: { width: 96, height: 96, radius: 48 }
  }

  const activeSize = sizes[cursorType]

  return (
    <>
      {/* ── Soft Blurred Ambient Glow (Delayed follow) ── */}
      <motion.div
        className="fixed top-0 left-0 rounded-full pointer-events-none z-[9999] opacity-20 dark:opacity-30 transition-transform"
        style={{
          x: springX,
          y: springY,
          translateX: '-50%',
          translateY: '-50%',
          width: cursorType === 'project' ? 320 : 220,
          height: cursorType === 'project' ? 320 : 220,
          filter: 'blur(60px)',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.95) 0%, rgba(96, 165, 250, 0.45) 25%, rgba(165, 180, 252, 0.2) 60%, rgba(221, 214, 254, 0.05) 85%, transparent 100%)',
        }}
      />

      {/* ── Outer Ring/Pill Container (Spring follow) ── */}
      <motion.div
        className={cn(
          "fixed top-0 left-0 pointer-events-none z-[99999] flex items-center justify-center font-display border transition-colors duration-300",
          cursorType === 'project'
            ? "bg-white/95 border-neutral-200/80 text-neutral-900 shadow-xl"
            : cursorType === 'pointer'
            ? "bg-transparent border-[var(--color-brand-500)]/45 dark:border-[var(--color-brand-400)]/45"
            : "bg-transparent border-[var(--fg-muted)]/20 dark:border-[var(--fg-subtle)]/20"
        )}
        animate={{
          width: activeSize.width,
          height: activeSize.height,
          borderRadius: activeSize.radius,
        }}
        transition={{
          type: "spring",
          damping: 28,
          stiffness: 280,
          mass: 0.6
        }}
        style={{
          x: springX,
          y: springY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <AnimatePresence mode="wait">
          {cursorType === 'project' && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              className="text-[9px] uppercase tracking-[0.2em] font-bold text-center select-none leading-normal text-neutral-800"
            >
              View<br/><span className="text-blue-600">Project</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── Precise Center Dot (Zero-delay tracking) ── */}
      {cursorType === 'default' && (
        <motion.div
          className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[var(--color-brand-500)] pointer-events-none z-[100000]"
          style={{
            x: mouseX,
            y: mouseY,
            translateX: '-50%',
            translateY: '-50%',
          }}
        />
      )}
    </>
  )
}
