import { useEffect, useMemo, useRef, useState } from 'react';
import { useMouseParallax } from '../../hooks/useMouseParallax';

const FADE_START = 0.05;
const FADE_END = 0.28;

export function HeroBrandLogo() {
  const scrollFadeRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const [isHidden, setIsHidden] = useState(false);

  // Subtle living scene parallax so the logo breathes with the chamber depth
  const parallaxLayers = useMemo(
    () => [
      {
        ref: parallaxRef,
        strength: 6,
        rotateYStrength: 0.7,
        rotateXStrength: 0.45,
        invert: false,
      },
    ],
    [],
  );

  useMouseParallax(parallaxLayers);

  // Sync fade/hide with HorizontalNav on a dedicated inner wrapper so outer
  // responsive centering (-translate-x-1/2) and mouse parallax never collide.
  useEffect(() => {
    let rafId = 0;

    const applyScrollState = () => {
      rafId = 0;
      const el = scrollFadeRef.current;
      if (!el) return;

      const vh = Math.max(1, window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / vh));

      if (p <= FADE_START) {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0px, 0)';
        el.style.visibility = 'visible';
        setIsHidden(false);
      } else if (p >= FADE_END) {
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, -14px, 0)';
        el.style.visibility = 'hidden';
        setIsHidden(true);
      } else {
        const t = (p - FADE_START) / (FADE_END - FADE_START);
        const s = t * t * (3 - 2 * t);
        const opacity = 1 - s;
        const shiftY = -14 * s;

        el.style.opacity = opacity.toFixed(4);
        el.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
        el.style.visibility = 'visible';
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
      aria-hidden={isHidden || undefined}
      style={{ perspective: '1000px' }}
      className={[
        'pointer-events-none fixed z-[38] select-none',
        // Mobile: top-left alongside mobile menu trigger, above HorizontalNav
        'top-[12px] left-[16px] w-[140px] translate-x-0 sm:w-[165px]',
        // Tablet (768px–1099px): top-left nav region
        'md:top-[16px] md:left-[20px] md:w-[clamp(170px,20vw,230px)]',
        // Desktop (1100px+): prominent top-left nav placement
        'lg:top-[16px] lg:left-[clamp(20px,2.5vw,44px)] lg:w-[clamp(230px,18vw,320px)]',
      ].join(' ')}
    >
      <div ref={scrollFadeRef} className="transition-opacity duration-150">
        <div ref={parallaxRef} className="relative will-change-transform">
          {/* Layer 1: Deep emerald-black edge-free radial scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[22%] -inset-y-[38%] -z-10"
            style={{
              background:
                'radial-gradient(ellipse 62% 56% at 50% 50%, rgba(4, 14, 10, 0.58) 0%, rgba(4, 14, 10, 0.28) 46%, transparent 74%)',
            }}
          />
          {/* Layer 2: Subtle Doomsday emerald + warm antique-gold mist glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[18%] -inset-y-[32%] -z-10"
            style={{
              background:
                'radial-gradient(ellipse 46% 42% at 38% 54%, rgba(54, 184, 120, 0.14) 0%, transparent 70%), radial-gradient(ellipse 48% 40% at 64% 46%, rgba(185, 154, 85, 0.08) 0%, transparent 72%)',
            }}
          />
          <img
            src="/images/depathon-logo.png"
            alt="DePATHON 2027"
            draggable={false}
            className="relative z-10 block h-auto w-full object-contain [filter:contrast(1.12)_brightness(0.95)_saturate(1.12)_sepia(0.08)_hue-rotate(-4deg)_drop-shadow(0_10px_26px_rgba(0,0,0,0.85))_drop-shadow(0_2px_6px_rgba(0,0,0,0.92))]"
          />
        </div>
      </div>
    </div>
  );
}
