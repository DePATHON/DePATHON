import { useEffect, useRef, useState } from 'react';
import '../../styles/verticalNav.css';

const FADE_START = 0.05;
const FADE_END = 0.28;

export function VerticalNav() {
  const brandingRef = useRef<HTMLDivElement | null>(null);
  const [isHidden, setIsHidden] = useState(false);

  // Scroll-linked fade/hide for left vertical identity strip
  useEffect(() => {
    let rafId = 0;

    const applyScrollState = () => {
      rafId = 0;
      const branding = brandingRef.current;
      if (!branding) return;

      const vh = Math.max(1, window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / vh));

      if (p <= FADE_START) {
        branding.style.opacity = '1';
        branding.style.transform = 'translate3d(0px, -50%, 0)';
        branding.style.visibility = 'visible';
        setIsHidden(false);
      } else if (p >= FADE_END) {
        branding.style.opacity = '0';
        branding.style.transform = 'translate3d(-14px, -50%, 0)';
        branding.style.visibility = 'hidden';
        setIsHidden(true);
      } else {
        const t = (p - FADE_START) / (FADE_END - FADE_START);
        const s = t * t * (3 - 2 * t);
        const opacity = 1 - s;
        const brandShiftX = -14 * s;

        branding.style.opacity = opacity.toFixed(4);
        branding.style.transform = `translate3d(${brandShiftX.toFixed(2)}px, -50%, 0)`;
        branding.style.visibility = 'visible';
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
    <aside
      ref={brandingRef}
      aria-label="Event identity"
      aria-hidden={isHidden || undefined}
      className={`depathon-left-branding${isHidden ? ' depathon-left-branding--hidden' : ''}`}
    >
      <div className="depathon-left-branding__rail">
        <span className="depathon-left-branding__word">AI</span>
        <span className="depathon-left-branding__word">DEVELOPMENT</span>
        <span className="depathon-left-branding__word">INNOVATION</span>
        <span className="depathon-left-branding__divider" aria-hidden="true" />
        <span className="depathon-left-branding__college">MIT COLLEGE</span>
      </div>
    </aside>
  );
}
