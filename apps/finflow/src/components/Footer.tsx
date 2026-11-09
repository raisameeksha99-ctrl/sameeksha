import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#070908] border-t border-[#1C241E] text-[#9EA69F] pt-16 pb-12 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 pb-12 border-b border-[#1C241E]">
          
          {/* Brand & Address Column */}
          <div className="col-span-2 md:col-span-4 flex flex-col justify-between">
            <div>
              <a href="#" className="flex items-center gap-2.5 mb-4 group">
                <div className="w-8 h-8 rounded-lg bg-[#141A15] border border-[#222B24] group-hover:border-[#A1E705]/60 flex items-center justify-center transition-colors">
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

              <p className="text-xs text-[#9EA69F] leading-relaxed mb-4 max-w-sm">
                Financial clarity, multi-bank accounting, and automated cash flow intelligence for fast-moving businesses.
              </p>

              <div className="text-xs font-mono text-[#6E776F] space-y-0.5">
                <p>12th Main Road, Indiranagar, Bengaluru, KA 560038</p>
                <p className="text-[#A1E705]">hello@finflow.in</p>
              </div>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141A15] border border-[#222B24] w-fit text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-[#A1E705] animate-pulse" />
              <span className="text-[#F8FAF7]">All Systems Operational • 99.99%</span>
            </div>
          </div>

          {/* Product Links */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F8FAF7] mb-3">
              Product
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-[#A1E705] transition-colors">Cash Flow Engine</a></li>
              <li><a href="#features" className="hover:text-[#A1E705] transition-colors">GST E-Invoicing</a></li>
              <li><a href="#features" className="hover:text-[#A1E705] transition-colors">Corporate Cards</a></li>
              <li><a href="#cash-flow" className="hover:text-[#A1E705] transition-colors">Runway Simulation</a></li>
            </ul>
          </div>

          {/* Solutions Links */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F8FAF7] mb-3">
              Solutions
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">Growing Startups</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">D2C & Retail Brands</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">Software Exporters</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">CA Partners</a></li>
            </ul>
          </div>

          {/* Resources Links */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F8FAF7] mb-3">
              Resources
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">Tax Calendar FY27</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">GSTR-2B Input Guide</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">Runway Calculator</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">API Documentation</a></li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F8FAF7] mb-3">
              Company
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">Security & Trust</a></li>
              <li><a href="#" className="hover:text-[#A1E705] transition-colors">Contact</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-[#6E776F]">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026 FinFlow Technologies Pvt. Ltd.</span>
            <span>•</span>
            <a href="#" className="hover:text-[#F8FAF7] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#F8FAF7] transition-colors">Terms of Service</a>
          </div>

          <div className="flex items-center gap-2 text-[#9EA69F]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#A1E705]" />
            <span>256-bit Encrypted Banking Rails</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
