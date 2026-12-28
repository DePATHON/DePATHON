import { useEffect, useRef, useState } from 'react';

const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/IBmyyZEMYqRKyLfYhJBreV';
const FADE_START = 0.05;
const FADE_END = 0.28;

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 sm:h-6 sm:w-6"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.26-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.31.38-.44.51-.15.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
    </svg>
  );
}

export function HomeWhatsAppLink() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isHidden, setIsHidden] = useState(false);

  // Fade out and hide as soon as the user scrolls past the initial hero screen
  useEffect(() => {
    let rafId = 0;

    const applyScrollState = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;

      const vh = Math.max(1, window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / vh));

      if (p <= FADE_START) {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0px, 0)';
        el.style.visibility = 'visible';
        el.style.pointerEvents = 'auto';
        setIsHidden(false);
      } else if (p >= FADE_END) {
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, 10px, 0)';
        el.style.visibility = 'hidden';
        el.style.pointerEvents = 'none';
        setIsHidden(true);
      } else {
        const t = (p - FADE_START) / (FADE_END - FADE_START);
        const s = t * t * (3 - 2 * t);
        const opacity = 1 - s;
        const shiftY = 10 * s;

        el.style.opacity = opacity.toFixed(4);
        el.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
        el.style.visibility = 'visible';
        el.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
        setIsHidden(false);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyScrollState);
      }
    };

    applyScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden={isHidden || undefined}
      className="fixed right-3 bottom-3 z-[45] flex flex-col items-end gap-1 select-none sm:right-7 sm:bottom-7 sm:gap-1.5"
    >
      <span className="max-w-[94px] rounded-sm border border-[#176B45]/50 bg-[#050606]/75 px-1.5 py-0.5 text-center font-mono-tech text-[8px] leading-[1.2] font-semibold tracking-[0.1em] text-[#B99A55] uppercase backdrop-blur-sm sm:max-w-none sm:px-2 sm:text-[10px] sm:leading-[1.25] sm:tracking-[0.16em]">
        Only for registered teams
      </span>

      <a
        href={WHATSAPP_GROUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Join WhatsApp group (Only for registered teams)"
        title="Only for registered teams"
        className="group relative inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#36B878]/65 bg-[#071A12]/85 text-[#76FF9B] shadow-[0_8px_24px_rgba(0,0,0,0.75),inset_0_0_14px_rgba(7,200,148,0.12)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#76FF9B] hover:bg-[#0B3D29]/90 hover:text-white hover:shadow-[0_0_22px_rgba(7,200,148,0.35),0_10px_28px_rgba(0,0,0,0.85)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#76FF9B] sm:h-12 sm:w-12"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -right-px h-2 w-2 border-t border-r border-[#B99A55]/85"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -left-px h-2 w-2 border-b border-l border-[#B99A55]/85"
        />
        <WhatsAppIcon />
      </a>
    </div>
  );
}
