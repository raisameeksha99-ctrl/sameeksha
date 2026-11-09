import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Home', href: '#', hasDropdown: true },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Blog', href: '#resources' },
  { label: 'Career', href: '#career' },
];

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Detect when scrolled past Hero section to Section 2 (Features Bento) and onwards
      const featuresEl = document.getElementById('features');
      if (featuresEl) {
        const rect = featuresEl.getBoundingClientRect();
        // Activated when section 2 enters upper portion of viewport (<= 160px from top)
        setIsPastHero(rect.top <= 160);
      } else {
        setIsPastHero(window.scrollY > 650);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCtaClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById('hero-email-input');
    if (el) {
      el.focus();
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
          isScrolled
            ? 'py-3.5 bg-[#0A0D0B]/90 backdrop-blur-xl border-b border-[#222B24] shadow-[0_10px_30px_rgba(0,0,0,0.5)]'
            : 'py-5 bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            
            {/* Left: Brand Logo (Finexa/FinFlow Geometric Monogram) */}
            <a href="#" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 rounded-lg bg-[#151A16] border border-[#222B24] group-hover:border-[#A1E705]/60 flex items-center justify-center transition-colors">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-[#A1E705]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 4h14M4 11h10M4 18h6" />
                  <circle cx="18" cy="18" r="2.5" fill="#A1E705" stroke="none" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-[#F8FAF7] font-display">
                FinFlow
              </span>
            </a>

            {/* Center: Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-7">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-[#9EA69F] hover:text-[#F8FAF7] transition-colors flex items-center gap-1 group"
                >
                  <span>{item.label}</span>
                  {item.hasDropdown && (
                    <ChevronDown className="w-3.5 h-3.5 text-[#6E776F] group-hover:text-[#F8FAF7] transition-colors" />
                  )}
                </a>
              ))}
            </nav>

            {/* Right: "Try For Free ↗" Button */}
            {/* When at Hero: Secondary button. When moved to second section and onwards: Primary vibrant acid-lime button! */}
            <div className="hidden md:flex items-center">
              <motion.a
                href="#get-started"
                onClick={handleCtaClick}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={`group relative inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer overflow-hidden ${
                  isPastHero
                    ? 'bg-[#A1E705] hover:bg-[#b5fa11] text-[#0A0D0B] border border-[#A1E705] shadow-[0_0_24px_rgba(161,231,5,0.45)] hover:shadow-[0_0_35px_rgba(161,231,5,0.65)]'
                    : 'bg-[#151A16] hover:bg-[#1B221D] border border-[#222B24] hover:border-[#A1E705]/50 text-[#F8FAF7] shadow-sm hover:shadow-[0_0_20px_rgba(161,231,5,0.18)]'
                }`}
              >
                <span className="relative z-10 transition-colors duration-300">
                  Try For Free
                </span>
                <ArrowUpRight
                  className={`w-4 h-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 relative z-10 ${
                    isPastHero ? 'text-[#0A0D0B] stroke-[2.5]' : 'text-[#A1E705]'
                  }`}
                />

                {/* Subtle animated neon aura ping when active in primary mode */}
                {isPastHero && (
                  <span className="absolute inset-0 rounded-full bg-[#A1E705]/20 animate-pulse pointer-events-none" />
                )}
              </motion.a>
            </div>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-[#151A16] border border-[#222B24] text-[#F8FAF7] hover:border-[#A1E705]/50 transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#A1E705]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[65px] z-40 bg-[#0A0D0B]/95 backdrop-blur-xl border-b border-[#222B24] p-6 md:hidden shadow-2xl"
          >
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-[#F8FAF7] hover:text-[#A1E705] py-2 transition-colors flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#9EA69F]" />
                </a>
              ))}

              <div className="pt-4 border-t border-[#222B24]">
                <a
                  href="#get-started"
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    handleCtaClick(e);
                  }}
                  className="w-full py-3 text-center rounded-full bg-[#A1E705] text-[#0A0D0B] text-sm font-bold shadow-[0_0_20px_rgba(161,231,5,0.3)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Try For Free</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
