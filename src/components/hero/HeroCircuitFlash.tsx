import { useEffect, useState, type RefObject } from 'react';
import { CircuitFlash } from './CircuitFlash';

interface HeroCircuitFlashProps {
  introLayerRef: RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
}

type ViewportTier = 'mobile' | 'tablet' | 'desktop';

const SCROLL_PAUSE_THRESHOLD = 0.48;
const CIRCUIT_COLORS: [string, string] = ['#07C894', '#B99A55'];

const FLANK_TARGETS: Record<
  ViewportTier,
  { left: [number, number]; right: [number, number] }
> = {
  mobile: { left: [0.36, 0.44], right: [0.64, 0.44] },
  tablet: { left: [0.52, 0.44], right: [0.46, 0.44] },
  desktop: { left: [0.55, 0.48], right: [0.45, 0.48] },
};

function getViewportTier(): ViewportTier {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 640) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

/**
 * Dual V-flank Circuit Flash overlay placed behind the foreground spire & marquee
 * and strictly masked to the blurred emerald-gold side chamber walls.
 */
export function HeroCircuitFlash({
  introLayerRef,
  prefersReducedMotion,
}: HeroCircuitFlashProps) {
  const [isScrollHidden, setIsScrollHidden] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.scrollY / Math.max(1, window.innerHeight) >= SCROLL_PAUSE_THRESHOLD;
  });

  const [viewportTier, setViewportTier] = useState<ViewportTier>(getViewportTier);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 639px)');
    const tabletQuery = window.matchMedia('(min-width: 640px) and (max-width: 1023px)');

    const syncViewport = () => {
      const nextTier: ViewportTier = mobileQuery.matches
        ? 'mobile'
        : tabletQuery.matches
          ? 'tablet'
          : 'desktop';
      setViewportTier((prev) => (prev === nextTier ? prev : nextTier));
    };

    syncViewport();
    mobileQuery.addEventListener('change', syncViewport);
    tabletQuery.addEventListener('change', syncViewport);
    return () => {
      mobileQuery.removeEventListener('change', syncViewport);
      tabletQuery.removeEventListener('change', syncViewport);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    const evaluateVisibility = () => {
      rafId = 0;
      const scrollProgress = window.scrollY / Math.max(1, window.innerHeight);
      const introOpacityHidden = introLayerRef.current?.style.opacity === '0';
      const nextHidden = scrollProgress >= SCROLL_PAUSE_THRESHOLD || introOpacityHidden;
      setIsScrollHidden((prev) => (prev === nextHidden ? prev : nextHidden));
    };

    const scheduleCheck = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateVisibility);
      }
    };

    evaluateVisibility();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    let styleObserver: MutationObserver | null = null;
    const introLayerEl = introLayerRef.current;
    if (introLayerEl && typeof MutationObserver !== 'undefined') {
      styleObserver = new MutationObserver(scheduleCheck);
      styleObserver.observe(introLayerEl, {
        attributes: true,
        attributeFilter: ['style'],
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
      styleObserver?.disconnect();
    };
  }, [introLayerRef]);

  const isPaused = prefersReducedMotion || isScrollHidden;
  const isMobile = viewportTier === 'mobile';
  const flankPoints = isMobile ? 6 : 7;
  const flankLabels = isMobile ? 0 : 2;
  const targets = FLANK_TARGETS[viewportTier];

  return (
    <div
      aria-hidden="true"
      className="hero-circuit-flank-root pointer-events-none absolute inset-0 z-[5] overflow-hidden select-none"
    >
      <div className="hero-circuit-flank-mask hero-circuit-flank-mask--left">
        <div className="hero-circuit-flank-box hero-circuit-flank-box--left">
          <CircuitFlash
            className="h-full w-full"
            colors={CIRCUIT_COLORS}
            backgroundColor="transparent"
            shape="rect"
            cellSize={isMobile ? 14 : 15}
            cellAspect={1.35}
            coverage={isMobile ? 0.48 : 0.45}
            scale={1.1}
            drift={0.75}
            brightness={isMobile ? 0.45 : 0.42}
            twinkle={isMobile ? 0.52 : 0.45}
            signals={isMobile ? 0.46 : 0.4}
            traceLength={6}
            points={flankPoints}
            labels={flankLabels}
            rays={isMobile ? 0.5 : 0.45}
            target={targets.left}
            focus={0.65}
            regions={false}
            status={false}
            grid={0.35}
            glow={isMobile ? 0.72 : 0.65}
            grain={0}
            speed={0.55}
            seed={17}
            interactive={false}
            intro={!prefersReducedMotion}
            paused={isPaused}
          />
        </div>
      </div>

      <div className="hero-circuit-flank-mask hero-circuit-flank-mask--right">
        <div className="hero-circuit-flank-box hero-circuit-flank-box--right">
          <CircuitFlash
            className="h-full w-full"
            colors={CIRCUIT_COLORS}
            backgroundColor="transparent"
            shape="rect"
            cellSize={isMobile ? 14 : 15}
            cellAspect={1.35}
            coverage={isMobile ? 0.48 : 0.45}
            scale={1.1}
            drift={0.75}
            brightness={isMobile ? 0.45 : 0.42}
            twinkle={isMobile ? 0.52 : 0.45}
            signals={isMobile ? 0.46 : 0.4}
            traceLength={6}
            points={flankPoints}
            labels={flankLabels}
            rays={isMobile ? 0.5 : 0.45}
            target={targets.right}
            focus={0.65}
            regions={false}
            status={false}
            grid={0.35}
            glow={isMobile ? 0.72 : 0.65}
            grain={0}
            speed={0.55}
            seed={42}
            interactive={false}
            intro={!prefersReducedMotion}
            paused={isPaused}
          />
        </div>
      </div>
    </div>
  );
}
