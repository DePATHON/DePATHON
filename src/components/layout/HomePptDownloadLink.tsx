import { useEffect, useRef, useState } from 'react';
import { FileDown } from 'lucide-react';

const PPT_TEMPLATE_URL = '/templates/DePATHON-27-PPT-Template.pptx';
const FADE_START = 0.05;
const FADE_END = 0.28;

export function HomePptDownloadLink() {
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
      className="fixed bottom-3 left-3 z-[45] flex flex-col items-start gap-1 select-none sm:bottom-6 sm:left-6"
    >
      <span className="rounded-sm border border-[#176B45]/50 bg-[#050606]/75 px-1.5 py-0.5 font-mono-tech text-[7px] leading-[1.15] font-semibold tracking-[0.1em] text-[#B99A55] uppercase backdrop-blur-sm sm:text-[8.5px] sm:tracking-[0.13em]">
        Official Deck Format
      </span>

      <a
        href={PPT_TEMPLATE_URL}
        download="DePATHON-27-PPT-Template.pptx"
        aria-label="Download DePATHON PPT Template"
        className="group relative inline-flex items-center gap-1.5 rounded-sm border border-[#36B878]/65 bg-[#071A12]/85 px-2.5 py-1.5 font-mono-tech text-[9px] font-semibold tracking-[0.1em] text-[#76FF9B] uppercase shadow-[0_8px_24px_rgba(0,0,0,0.75),inset_0_0_14px_rgba(7,200,148,0.12)] backdrop-blur-md transition-all duration-200 hover:scale-[1.03] hover:border-[#76FF9B] hover:bg-[#0B3D29]/90 hover:text-white hover:shadow-[0_0_22px_rgba(7,200,148,0.35),0_10px_28px_rgba(0,0,0,0.85)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#76FF9B] sm:px-3 sm:py-1.5 sm:text-[10px]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -left-px h-1.5 w-1.5 border-t border-l border-[#B99A55]/85"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-px -bottom-px h-1.5 w-1.5 border-r border-b border-[#B99A55]/85"
        />
        <FileDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
        <span>Download PPT Template</span>
      </a>
    </div>
  );
}

