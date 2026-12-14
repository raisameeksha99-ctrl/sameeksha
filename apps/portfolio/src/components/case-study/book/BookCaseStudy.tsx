import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  BookOpen,
  ExternalLink,
  MoreVertical,
} from 'lucide-react'
import { playPageTurnSound } from '@/lib/pageTurnSound'
import { cn } from '@/lib/utils'

export interface BookSlide {
  id: string
  chapterNumber: string
  chapterLabel: string
  content: React.ReactNode
}

interface BookCaseStudyProps {
  projectTitle: string
  slides: BookSlide[]
  liveUrl?: string
  liveLabel?: string
}

export function BookCaseStudy({
  projectTitle,
  slides,
  liveUrl,
  liveLabel = 'View Website',
}: BookCaseStudyProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  )

  const prefersReducedMotion = useReducedMotion()
  const touchStartX = useRef<number | null>(null)
  const pageScrollRef = useRef<HTMLDivElement | null>(null)
  const stepperScrollRef = useRef<HTMLDivElement | null>(null)
  const stepperTabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const mobileCarouselRef = useRef<HTMLDivElement | null>(null)
  const mobileSlideScrollRefs = useRef<(HTMLDivElement | null)[]>([])
  const currentIndexRef = useRef(currentIndex)
  const isProgrammaticScrollRef = useRef(false)
  const programmaticTimeoutRef = useRef<number | null>(null)
  const scrollSettleTimeoutRef = useRef<number | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    currentIndexRef.current = currentIndex
  }, [currentIndex])

  useEffect(() => {
    return () => {
      if (programmaticTimeoutRef.current !== null) window.clearTimeout(programmaticTimeoutRef.current)
      if (scrollSettleTimeoutRef.current !== null) window.clearTimeout(scrollSettleTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const container = stepperScrollRef.current
    const activeTab = stepperTabRefs.current[currentIndex]
    if (!container || !activeTab) return
    const targetLeft =
      activeTab.offsetLeft - container.clientWidth / 2 + activeTab.offsetWidth / 2
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' })
  }, [currentIndex])

  useEffect(() => {
    if (!isMobile) return
    const carousel = mobileCarouselRef.current
    if (!carousel) return

    const syncCarouselWidth = () => {
      if (carousel.clientWidth <= 0) return
      isProgrammaticScrollRef.current = true
      carousel.scrollTo({
        left: currentIndexRef.current * carousel.clientWidth,
        behavior: 'auto',
      })
      if (programmaticTimeoutRef.current !== null) window.clearTimeout(programmaticTimeoutRef.current)
      programmaticTimeoutRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false
      }, 100)
    }

    syncCarouselWidth()
    const observer = new ResizeObserver(syncCarouselWidth)
    observer.observe(carousel)
    return () => observer.disconnect()
  }, [isMobile])

  const total = slides.length
  const activeSlide = slides[currentIndex]

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (nextIndex === currentIndex) return
      if (nextIndex < 0 || nextIndex >= total) return

      const dir: 1 | -1 = nextIndex > currentIndex ? 1 : -1
      setDirection(dir)

      if (soundEnabled) {
        playPageTurnSound(dir === 1 ? 'next' : 'prev')
      }

      setCurrentIndex(nextIndex)
      if (isMobile && mobileCarouselRef.current) {
        const carousel = mobileCarouselRef.current
        const targetLeft = nextIndex * carousel.clientWidth
        isProgrammaticScrollRef.current = true
        if (programmaticTimeoutRef.current !== null) window.clearTimeout(programmaticTimeoutRef.current)
        programmaticTimeoutRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false
        }, 450)
        carousel.scrollTo({ left: targetLeft, behavior: 'smooth' })
        const slideScroller = mobileSlideScrollRefs.current[nextIndex]
        if (slideScroller) slideScroller.scrollTop = 0
      } else if (pageScrollRef.current) {
        pageScrollRef.current.scrollTop = 0
      }
    },
    [currentIndex, total, soundEnabled, isMobile]
  )

  const handleNext = useCallback(() => {
    if (currentIndex < total - 1) goToIndex(currentIndex + 1)
  }, [currentIndex, total, goToIndex])

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) goToIndex(currentIndex - 1)
  }, [currentIndex, goToIndex])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePrev()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleNext, handlePrev])

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isMobile) return
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isMobile || touchStartX.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = touchStartX.current - endX
    touchStartX.current = null
    if (Math.abs(delta) < 60) return
    if (delta > 0) handleNext()
    else handlePrev()
  }

  const handleMobileCarouselScroll = () => {
    const carousel = mobileCarouselRef.current
    if (!carousel || carousel.clientWidth <= 0) return

    if (isProgrammaticScrollRef.current) {
      const targetLeft = currentIndexRef.current * carousel.clientWidth
      if (Math.abs(carousel.scrollLeft - targetLeft) < 2) {
        isProgrammaticScrollRef.current = false
      }
      return
    }

    if (scrollSettleTimeoutRef.current !== null) {
      window.clearTimeout(scrollSettleTimeoutRef.current)
    }
    scrollSettleTimeoutRef.current = window.setTimeout(() => {
      const nextIdx = Math.max(
        0,
        Math.min(total - 1, Math.round(carousel.scrollLeft / carousel.clientWidth))
      )
      if (nextIdx !== currentIndexRef.current) {
        const dir: 1 | -1 = nextIdx > currentIndexRef.current ? 1 : -1
        setDirection(dir)
        if (soundEnabled) {
          playPageTurnSound(dir === 1 ? 'next' : 'prev')
        }
        setCurrentIndex(nextIdx)
      }
    }, 90)
  }

  const handleStepperWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = stepperScrollRef.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY
    }
  }

  const prevSlide = currentIndex > 0 ? slides[currentIndex - 1] : null
  const nextSlide = currentIndex < total - 1 ? slides[currentIndex + 1] : null

  const renderLiveButton = (className: string) => {
    if (!liveUrl) return null
    const content = (
      <>
        <span>{liveLabel}</span>
        <ExternalLink size={13} />
      </>
    )
    return liveUrl.startsWith('/') ? (
      <Link to={liveUrl} className={className}>
        {content}
      </Link>
    ) : (
      <a href={liveUrl} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    )
  }

  return (
    <div className="w-full h-[100dvh] bg-[var(--bg-subtle)] text-[var(--fg)] flex flex-col overflow-hidden select-none">
      {/* ── TOP PORTFOLIO BAR ────────────────────────────────────────── */}
      <header className="shrink-0 bg-[var(--bg)]/95 border-b border-[var(--border)] px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 backdrop-blur-md z-50">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/#work"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-medium bg-[var(--bg-muted)] hover:bg-[var(--border)]/60 border border-[var(--border)] text-[var(--fg)] transition-colors shrink-0"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to Work</span>
          </Link>

          <div className="hidden md:flex items-center truncate">
            <span className="font-display font-bold text-sm text-[var(--fg)] truncate">
              {projectTitle}
            </span>
          </div>
        </div>

        {/* Center Chapter Tabs (Desktop) */}
        <nav
          aria-label="Case study pages"
          className="hidden 2xl:flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border)]"
        >
          {slides.map((sl, idx) => {
            const isActive = idx === currentIndex
            return (
              <button
                key={sl.id}
                type="button"
                onClick={() => goToIndex(idx)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5',
                  isActive
                    ? 'bg-[var(--color-brand-500)] text-white font-semibold shadow-sm'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-muted)]'
                )}
              >
                <span className="font-mono text-[10px] opacity-80">{sl.chapterNumber}</span>
                <span>{sl.chapterLabel}</span>
              </button>
            )
          })}
        </nav>

        {/* Desktop Right Controls (Restored inline on md+) */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {renderLiveButton(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white shadow-sm transition-colors shrink-0'
          )}

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Mute page turn sound' : 'Enable page turn sound'}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-medium border transition-colors cursor-pointer',
              soundEnabled
                ? 'bg-[var(--color-brand-500)]/10 border-[var(--color-brand-500)]/30 text-[var(--color-brand-500)]'
                : 'bg-[var(--bg-muted)] border-[var(--border)] text-[var(--fg-subtle)]'
            )}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-md)] bg-[var(--bg-muted)] border border-[var(--border)] text-xs font-mono text-[var(--fg)]">
            <BookOpen size={13} className="text-[var(--color-brand-500)]" />
            <span>
              {String(currentIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Mobile Right Controls: View Button in Header + 3-Dot Options Menu (< md only) */}
        <div className="md:hidden relative flex items-center gap-2 shrink-0" ref={menuRef}>
          {renderLiveButton(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white shadow-sm transition-colors shrink-0'
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Open case study options"
            aria-expanded={menuOpen}
            className="inline-flex items-center justify-center w-9 h-9 rounded-[var(--radius-md)] bg-[var(--bg-muted)] hover:bg-[var(--border)]/60 border border-[var(--border)] text-[var(--fg)] transition-colors cursor-pointer"
          >
            <MoreVertical size={16} />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="absolute right-0 top-11 w-60 rounded-xl bg-[var(--bg)] border border-[var(--border)] shadow-[var(--shadow-elevated)] p-2 z-[60] space-y-1.5"
              >
                {/* Pagination Row */}
                <div className="px-2.5 py-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--fg)]">
                    <BookOpen size={14} className="text-[var(--color-brand-500)]" />
                    <span className="font-medium">Page</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      disabled={currentIndex === 0}
                      aria-label="Previous page"
                      className="p-1 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft size={12} />
                    </button>
                    <span className="text-xs font-mono font-semibold text-[var(--fg)] min-w-[46px] text-center">
                      {String(currentIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={currentIndex === total - 1}
                      aria-label="Next page"
                      className="p-1 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>

                {/* Sound Toggle Row */}
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  className="w-full px-2.5 py-2 rounded-lg hover:bg-[var(--bg-muted)] flex items-center justify-between text-xs text-[var(--fg)] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium">
                    {soundEnabled ? (
                      <Volume2 size={14} className="text-[var(--color-brand-500)]" />
                    ) : (
                      <VolumeX size={14} className="text-[var(--fg-subtle)]" />
                    )}
                    <span>Page Sound</span>
                  </span>
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold',
                      soundEnabled
                        ? 'bg-[var(--color-brand-500)]/15 text-[var(--color-brand-500)]'
                        : 'bg-[var(--bg-muted)] text-[var(--fg-subtle)]'
                    )}
                  >
                    {soundEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Compact Chapter Stepper for < 2xl screens */}
      <div
        ref={stepperScrollRef}
        onWheel={handleStepperWheel}
        className="2xl:hidden shrink-0 w-full min-w-0 px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto touch-pan-x overscroll-x-contain bg-[var(--bg-subtle)] border-b md:border-b-0 border-[var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((sl, idx) => {
          const isActive = idx === currentIndex
          return (
            <button
              key={sl.id}
              ref={(el) => {
                stepperTabRefs.current[idx] = el
              }}
              type="button"
              onClick={() => goToIndex(idx)}
              className={cn(
                'shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all cursor-pointer flex items-center gap-1.5',
                isActive
                  ? 'bg-[var(--color-brand-500)] text-white border-[var(--color-brand-500)] font-semibold'
                  : 'bg-[var(--bg)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]'
              )}
            >
              <span className="font-mono text-[10px] opacity-80">{sl.chapterNumber}</span>
              <span>{sl.chapterLabel}</span>
            </button>
          )
        })}
      </div>

      {/* ── UNIFIED WHOLE-PAGE 3D BOOK STAGE ─────────────────────────── */}
      <main
        className="flex-1 min-h-0 w-full flex items-center justify-center p-0 md:p-4 lg:p-6 overflow-hidden"
        style={isMobile ? undefined : { perspective: '2200px' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full h-full max-w-6xl flex min-w-0">
          {/* Subtle Stacked Book Pages Edge on Right */}
          <div
            aria-hidden
            className="hidden md:block absolute right-[-5px] top-3 bottom-3 w-2 rounded-r-xl bg-[var(--bg-muted)] border border-l-0 border-[var(--border)] shadow-sm pointer-events-none"
          />
          <div
            aria-hidden
            className="hidden md:block absolute right-[-9px] top-5 bottom-5 w-2 rounded-r-xl bg-[var(--bg-subtle)] border border-l-0 border-[var(--border)] pointer-events-none opacity-80"
          />

          {/* Mobile: Native Horizontal Scroll-Snap Carousel | Desktop/Tablet: 3D Book Page Flip */}
          {isMobile ? (
            <div
              ref={mobileCarouselRef}
              onScroll={handleMobileCarouselScroll}
              className="w-full min-w-0 h-full flex overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {slides.map((sl, idx) => (
                <article
                  key={sl.id}
                  aria-hidden={idx !== currentIndex}
                  className="w-full h-full shrink-0 snap-center snap-always bg-[var(--bg)] flex flex-col overflow-hidden"
                >
                  <div
                    ref={(el) => {
                      mobileSlideScrollRefs.current[idx] = el
                    }}
                    className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain p-4 pb-10"
                  >
                    <div className="max-w-5xl mx-auto">{sl.content}</div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait" custom={direction}>
              <motion.article
                key={activeSlide.id}
                custom={direction}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : direction === 1
                      ? { opacity: 0, rotateY: 28, x: 40, scale: 0.98 }
                      : { opacity: 0, rotateY: -75, x: -30, scale: 0.98 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, rotateY: 0, x: 0, scale: 1 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : direction === 1
                      ? { opacity: 0, rotateY: -82, x: -24, scale: 0.97 }
                      : { opacity: 0, rotateY: 28, x: 40, scale: 0.97 }
                }
                transition={{
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                }}
                className="relative w-full h-full rounded-none md:rounded-[24px] bg-[var(--bg)] border-0 md:border border-[var(--border)] md:shadow-[var(--shadow-elevated)] overflow-hidden flex flex-col"
              >
                {/* Subtle Book Spine Binding Shadow on Left Edge */}
                <div
                  aria-hidden
                  className="hidden md:block absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/[0.05] via-black/[0.015] to-transparent pointer-events-none z-20"
                />

                {/* Scrollable Single Whole Page Content */}
                <div
                  ref={pageScrollRef}
                  className="relative z-10 flex-1 min-h-0 overflow-y-auto p-4 pb-8 md:p-8 lg:p-10"
                >
                  <div className="max-w-5xl mx-auto">{activeSlide.content}</div>
                </div>
              </motion.article>
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* ── BOTTOM PAGE-TURN CONTROLS (Tablet & Desktop Only) ────────── */}
      <footer className="hidden md:flex shrink-0 bg-[var(--bg)]/95 border-t border-[var(--border)] px-3 sm:px-6 py-2.5 items-center justify-between gap-4 z-50">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={cn(
            'inline-flex items-center gap-2 px-3.5 py-2 rounded-[var(--radius-md)] text-xs font-semibold border transition-all min-h-[38px]',
            currentIndex === 0
              ? 'opacity-35 cursor-not-allowed bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--fg-subtle)]'
              : 'cursor-pointer bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] border-[var(--border)] text-[var(--fg)] active:scale-95'
          )}
        >
          <ChevronLeft size={15} />
          <span className="hidden sm:inline">
            {prevSlide ? prevSlide.chapterLabel : 'Previous'}
          </span>
          <span className="sm:hidden">Prev</span>
        </button>

        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1.5">
            {slides.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                onClick={() => goToIndex(idx)}
                aria-label={`Go to ${sl.chapterLabel}`}
                className={cn(
                  'h-1.5 rounded-full transition-all cursor-pointer',
                  idx === currentIndex
                    ? 'w-6 bg-[var(--color-brand-500)]'
                    : 'w-1.5 bg-[var(--border)] hover:bg-[var(--fg-subtle)]'
                )}
              />
            ))}
          </div>
          <span className="hidden lg:block text-[10px] text-[var(--fg-subtle)] font-mono">
            Use ← / → arrow keys or swipe to turn pages
          </span>
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={currentIndex === total - 1}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-md)] text-xs font-semibold border transition-all min-h-[38px]',
            currentIndex === total - 1
              ? 'opacity-35 cursor-not-allowed bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--fg-subtle)]'
              : 'cursor-pointer bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] border-[var(--color-brand-500)] text-white shadow-[var(--shadow-brand)] active:scale-95'
          )}
        >
          <span>
            {nextSlide ? `Next: ${nextSlide.chapterLabel}` : 'End of Case Study'}
          </span>
          <ChevronRight size={15} />
        </button>
      </footer>
    </div>
  )
}
