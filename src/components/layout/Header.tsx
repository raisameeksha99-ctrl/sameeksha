import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useScrollY } from '@/hooks'
import { SITE, NAV_LINKS } from '@/constants'
import { Container, Magnetic } from '@/components'

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const scrollY = useScrollY()
  const isScrolled = scrollY > 20
  const location = useLocation()
  const isHomePage = location.pathname === '/'

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-[100] transition-all duration-300',
        (isScrolled || mobileOpen)
          ? 'bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--border)] py-3'
          : 'py-5 bg-transparent'
      )}
    >
      <Container>
        <nav className="flex items-center justify-between">
          {/* Logo */}
          <Magnetic range={30} strength={0.15}>
            <Link
              to="/"
              className="font-display font-bold text-lg tracking-tight text-[var(--fg)] hover:text-[var(--color-brand-500)] transition-colors block py-1"
            >
              {SITE.name}
              <span className="text-[var(--color-brand-500)]">.</span>
            </Link>
          </Magnetic>

          {/* Desktop nav */}
          <ul className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Magnetic range={35} strength={0.2}>
                  <Link
                    to={isHomePage ? link.href : `/${link.href}`}
                    className="text-sm font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors relative group block py-2 px-1"
                  >
                    {link.label}
                    <span className="absolute bottom-1 left-1 w-0 h-px bg-[var(--color-brand-500)] transition-all duration-300 group-hover:w-[calc(100%-8px)]" />
                  </Link>
                </Magnetic>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <div className="hidden md:block">
            <Magnetic range={50} strength={0.25}>
              <Link
                to={isHomePage ? '#contact' : '/#contact'}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] bg-[var(--color-brand-500)] text-white hover:bg-[var(--color-brand-600)] transition-all duration-200"
              >
                Let&apos;s talk
              </Link>
            </Magnetic>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-[var(--radius-md)] text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer relative z-50"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </Container>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="md:hidden max-h-[calc(100vh-80px)] overflow-y-auto bg-[var(--bg)] border-t border-b border-[var(--border)] shadow-xl"
          >
            <Container>
              <ul className="flex flex-col py-4 gap-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={isHomePage ? link.href : `/${link.href}`}
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2.5 text-sm font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-muted)] rounded-[var(--radius-md)] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li className="pt-2">
                  <Link
                    to={isHomePage ? '#contact' : '/#contact'}
                    onClick={() => setMobileOpen(false)}
                    className="block w-full text-center px-4 py-2.5 text-sm font-medium rounded-[var(--radius-md)] bg-[var(--color-brand-500)] text-white"
                  >
                    Let&apos;s talk
                  </Link>
                </li>
              </ul>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
