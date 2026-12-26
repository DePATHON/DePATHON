import { Menu, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useMouseParallax } from '../../hooks/useMouseParallax';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navParallaxRef = useRef<HTMLDivElement | null>(null);

  // Layer 5: Subtle interface depth without affecting readability
  const parallaxLayers = useMemo(
    () => [{ ref: navParallaxRef, strength: 2, invert: false }],
    [],
  );

  useMouseParallax(parallaxLayers);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <nav
        aria-label="Primary Navigation"
        className="bg-gradient-to-b from-[#050505]/85 via-[#050505]/40 to-transparent"
      >
        <div
          ref={navParallaxRef}
          className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8 lg:px-12"
        >
          {/* Brand Mark */}
          <a
            href="#top"
            className="group flex items-center gap-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A55]"
            aria-label="DevGuild Home"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="text-[#B99A55] transition-transform duration-500 group-hover:scale-105"
            >
              <polygon
                points="14,2 25,8.5 25,19.5 14,26 3,19.5 3,8.5"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <polygon
                points="14,7.5 20,11 20,17 14,20.5 8,17 8,11"
                stroke="#173B24"
                strokeWidth="1.25"
                fill="rgba(23, 59, 36, 0.35)"
              />
              <circle cx="14" cy="14" r="1.5" fill="currentColor" />
            </svg>
            <span className="font-display text-sm font-semibold tracking-[0.3em] text-[#F5F5F5] uppercase sm:text-base">
              DevGuild
            </span>
          </a>

          {/* Desktop Minimal Identity */}
          <div className="hidden items-center gap-6 md:flex">
            <span className="font-mono-tech text-[11px] tracking-[0.26em] text-[#A7A7A7]/80 uppercase">
              AI <span className="text-[#B99A55]/70">•</span> Development{' '}
              <span className="text-[#B99A55]/70">•</span> Innovation
            </span>
            <span className="h-3 w-px bg-[#A7A7A7]/20" aria-hidden="true" />
            <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B99A55]/85 uppercase">
              MIT College
            </span>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#A7A7A7]/15 bg-[#090A08]/70 text-[#F5F5F5] backdrop-blur-sm transition-colors hover:border-[#B99A55]/50 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A55] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Translucent Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-b border-[#B99A55]/15 bg-[#050505]/95 px-6 py-6 backdrop-blur-md md:hidden"
        >
          <div className="flex flex-col gap-3">
            <p className="font-mono-tech text-[11px] tracking-[0.25em] text-[#B99A55] uppercase">
              AI • Development • Innovation
            </p>
            <p className="text-xs leading-relaxed text-[#A7A7A7]">
              For the Students. By the Students. Building the Future.
            </p>
            <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#A7A7A7]/60 uppercase">
              MIT College
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
