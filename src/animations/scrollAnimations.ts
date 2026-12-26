import type { MutableRefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CLOUD_SWAP_POINT = 0.5; // Midpoint of cloud phase where clouds cover the seam

export interface CloudSequenceConfig {
  stageEl: HTMLElement;
  bgLayerEl: HTMLElement | null;
  introLayerEl: HTMLElement;
  introVideoEl: HTMLVideoElement | null;
  scrollCueEl: HTMLElement | null;
  cloudProgressRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
}

/**
 * Coordinates the continuous, reversible cinematic intro -> cloud dissolve -> TimeControlRoom transition:
 * 1. Sharp looping intro video at scroll top (p = 0).
 * 2. Organic WebGL cloud dissolve (dark emerald -> slight warm orange, p = 0 -> 1.0) with pinSpacing: false
 *    so the Temporal Workstation rises directly underneath and is revealed as the clouds part.
 */
export function createCinematicCloudSequence({
  stageEl,
  bgLayerEl,
  introLayerEl,
  introVideoEl,
  scrollCueEl,
  cloudProgressRef,
  prefersReducedMotion,
}: CloudSequenceConfig): () => void {
  let pastSwap = false;

  const setPastSwap = (revealed: boolean) => {
    if (pastSwap === revealed) return;
    pastSwap = revealed;

    if (revealed) {
      introLayerEl.style.opacity = '0';
      if (bgLayerEl) bgLayerEl.style.opacity = '0';
      stageEl.style.backgroundColor = 'transparent';
      if (introVideoEl && !introVideoEl.paused) {
        introVideoEl.pause();
      }
    } else {
      introLayerEl.style.opacity = '1';
      if (bgLayerEl) bgLayerEl.style.opacity = '1';
      stageEl.style.backgroundColor = '#050505';
      if (introVideoEl && introVideoEl.paused) {
        void introVideoEl.play().catch(() => {
          // Ignore autoplay restriction errors
        });
      }
    }
  };

  // Initial state: Intro sharp & visible
  introLayerEl.style.opacity = '1';
  if (bgLayerEl) bgLayerEl.style.opacity = '1';
  stageEl.style.backgroundColor = '#050505';
  cloudProgressRef.current = 0;

  const ctx = gsap.context(() => {
    ScrollTrigger.create({
      trigger: stageEl,
      start: 'top top',
      end: '+=100%',
      pin: true,
      pinSpacing: false,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;

        // Scroll cue fades out immediately as visitor begins scrolling
        if (scrollCueEl) {
          const cueOpacity = Math.max(0, 1 - p / 0.12);
          scrollCueEl.style.opacity = String(cueOpacity);
        }

        // Release pointer events once workstation is revealed beneath the parting clouds
        stageEl.style.pointerEvents = p >= 0.85 ? 'none' : 'auto';

        if (prefersReducedMotion) {
          cloudProgressRef.current = 0;
          setPastSwap(p >= CLOUD_SWAP_POINT);
          return;
        }

        // Continuous WebGL cloud dissolve transition (0 -> 1.0)
        cloudProgressRef.current = p;

        // Hide intro seamlessly behind dense clouds at midpoint (p = 0.5) to reveal Temporal Workstation
        setPastSwap(p >= CLOUD_SWAP_POINT);
      },
      onLeave: () => {
        stageEl.style.pointerEvents = 'none';
        stageEl.style.opacity = '0';
      },
      onEnterBack: () => {
        stageEl.style.opacity = '1';
        stageEl.style.pointerEvents = 'auto';
      },
    });
  }, stageEl);

  const handleResize = () => {
    ScrollTrigger.refresh();
  };

  window.addEventListener('resize', handleResize, { passive: true });

  return () => {
    window.removeEventListener('resize', handleResize);
    ctx.revert();
  };
}
