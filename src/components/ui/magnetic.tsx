import React, { useRef, useState, useEffect } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

interface MagneticProps {
  children: React.ReactElement
  range?: number // Interaction radius (px)
  strength?: number // Attraction force (0 to 1)
  className?: string
  enabled?: boolean
}

export function Magnetic({
  children,
  range = 50,
  strength = 0.3,
  className,
  enabled = true,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [isMobile, setIsMobile] = useState(true)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const springConfig = { damping: 15, stiffness: 150, mass: 0.6 }
  const springX = useSpring(x, springConfig)
  const springY = useSpring(y, springConfig)

  useEffect(() => {
    const checkDevice = () => {
      const isTouch = window.matchMedia('(pointer: coarse)').matches
      const isLowPerf = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setIsMobile(isTouch || isLowPerf)
    }

    checkDevice()
    window.addEventListener('resize', checkDevice)
    return () => window.removeEventListener('resize', checkDevice)
  }, [])

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!enabled || isMobile || !ref.current) return

    const { clientX, clientY } = e
    const { left, top, width, height } = ref.current.getBoundingClientRect()
    
    // Calculate the distance from center of element to pointer
    const centerX = left + width / 2
    const centerY = top + height / 2
    
    const deltaX = clientX - centerX
    const deltaY = clientY - centerY
    
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
    
    // If the cursor is close enough, apply attraction pull
    if (distance < range) {
      setIsHovered(true)
      x.set(deltaX * strength)
      y.set(deltaY * strength)
    } else {
      handleMouseLeave()
    }
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    x.set(0)
    y.set(0)
  }

  // If magnetic is disabled or device is mobile, render standard element preserving className
  if (!enabled || isMobile) {
    return className ? <div className={className}>{children}</div> : children
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        x: springX,
        y: springY,
      }}
      animate={{
        scale: isHovered ? 1.02 : 1,
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
