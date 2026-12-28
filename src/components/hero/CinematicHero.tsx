import { useEffect, useMemo, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createCinematicCloudSequence } from '../../animations/scrollAnimations';
import { useMouseParallax } from '../../hooks/useMouseParallax';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import { useVideoMetadata } from '../../hooks/useVideoMetadata';
import { AtmosphericParticles } from './AtmosphericParticles';
import { CinematicOverlay } from './CinematicOverlay';
import { CloudDissolveCanvas } from './CloudDissolveCanvas';
import { HeroCircuitFlash } from './HeroCircuitFlash';
import { HeroEnergyWave } from './HeroEnergyWave';
import { IntroVideo } from './IntroVideo';

interface CinematicHeroProps {
  introSrc?: string;
  onReady?: () => void;
}

export function CinematicHero({
  introSrc = '/videos/intro.mp4',
  onReady,
}: CinematicHeroProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const introLayerRef = useRef<HTMLDivElement | null>(null);
  const introVideoRef = useRef<HTMLVideoElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const cloudProgressRef = useRef<number>(0);

  // Dedicated 3D parallax layer refs (kept separate from ScrollTrigger targets)
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const introParallaxRef = useRef<HTMLDivElement | null>(null);
  const cloudParallaxRef = useRef<HTMLDivElement | null>(null);
  const particlesParallaxRef = useRef<HTMLDivElement | null>(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const { isMetadataLoaded, isCanPlay, hasError } = useVideoMetadata(
    introVideoRef,
    introSrc,
  );

  const parallaxLayers = useMemo(
    () => [
      { ref: bgParallaxRef, strength: 4, invert: true, baseScale: 1.05 },
      {
        ref: introParallaxRef,
        strength: 8,
        rotateYStrength: 1.1,
        rotateXStrength: 0.75,
        invert: true,
        baseScale: 1.06,
        hoverScaleBoost: 0.003,
      },
      {
        ref: cloudParallaxRef,
        strength: 11,
        rotateYStrength: 0.8,
        rotateXStrength: 0.5,
        invert: false,
        baseScale: 1.06,
      },
      { ref: particlesParallaxRef, strength: 17, invert: false, baseScale: 1.03 },
    ],
    [],
  );

  useMouseParallax(parallaxLayers);

  useEffect(() => {
    if (isCanPlay || isMetadataLoaded || hasError) {
      onReady?.();
      ScrollTrigger.refresh();
    }
  }, [isCanPlay, isMetadataLoaded, hasError, onReady]);

  useEffect(() => {
    const stageEl = stageRef.current;
    const introLayerEl = introLayerRef.current;
    if (!stageEl || !introLayerEl) return;

    const cleanup = createCinematicCloudSequence({
      stageEl,
      bgLayerEl: bgParallaxRef.current,
      introLayerEl,
      introVideoEl: introVideoRef.current,
      scrollCueEl: scrollCueRef.current,
      cloudProgressRef,
      prefersReducedMotion,
    });

    return cleanup;
  }, [prefersReducedMotion]);

  return (
    <div
      id="top"
      ref={stageRef}
      style={{ perspective: '1150px', transformStyle: 'preserve-3d' }}
      className="relative z-20 h-dvh w-full overflow-hidden bg-[#050505]"
    >
      {/* Layer 1: Deep atmospheric background */}
      <div
        ref={bgParallaxRef}
        aria-hidden="true"
        className="cinematic-atmosphere-fallback pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* Layer 2: Sharp, continuously looping intro video + upper-spire energy wave + foreground pillar cutout */}
      <div ref={introLayerRef} className="absolute inset-0 z-10 h-full w-full">
        <div ref={introParallaxRef} className="relative h-full w-full">
          <div className="relative z-0 h-full w-full">
            <IntroVideo ref={introVideoRef} src={introSrc} hasError={hasError} />
          </div>
          <HeroCircuitFlash
            introLayerRef={introLayerRef}
            prefersReducedMotion={prefersReducedMotion}
          />
          <HeroEnergyWave />
          <img
            src="/images/throne-pillar-foreground.png"
            alt=""
            aria-hidden="true"
            className="cinematic-video-layer pointer-events-none z-20 select-none"
          />
        </div>
      </div>

      {/* Static full-bleed vignette & scroll cue outside 3D/scroll-tilted video plane */}
      <div className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-hidden">
        <CinematicOverlay ref={overlayRef} scrollCueRef={scrollCueRef} />
      </div>

      {/* Layer 3: Organic WebGL FBM cloud dissolve (dark emerald -> slight warm orange) */}
      <div
        ref={cloudParallaxRef}
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      >
        <CloudDissolveCanvas
          progressRef={cloudProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>

      {/* Layer 4: Foreground atmospheric particles */}
      <div
        ref={particlesParallaxRef}
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      >
        <AtmosphericParticles prefersReducedMotion={prefersReducedMotion} />
      </div>
    </div>
  );
}
