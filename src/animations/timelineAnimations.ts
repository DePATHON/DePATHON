import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface TimelineAnimationConfig {
  sectionEl: HTMLElement;
  stageEl: HTMLElement;
  maskPathEl: SVGPathElement | null;
  energyGroupEl: SVGGElement | null;
  wavefrontGroupEl: SVGGElement | null;
  nodeEls: (HTMLElement | null)[];
  nodeThresholdsY: number[];
  cardEls: (HTMLElement | null)[];
  prefersReducedMotion: boolean;
}

const SVG_VIEWBOX_HEIGHT = 1600;

/**
 * Coordinates GSAP ScrollTrigger animations for the DePATHON Energy Rope Timeline:
 * 1. Independently scrubs the SVG reveal mask along `ROPE_SVG_PATH` from 0% (dormant) to 100% (illuminated),
 *    updating the wavefront particle/spark position via `getPointAtLength()`, scaling glow intensity,
 *    and activating each milestone node as the wavefront crosses its Y threshold.
 * 2. Progressively reveals milestone cards independently.
 * 3. Respects `prefers-reduced-motion` and cleans up via `ctx.revert()` on unmount.
 */
export function createTimelineAnimations({
  sectionEl,
  stageEl,
  maskPathEl,
  energyGroupEl,
  wavefrontGroupEl,
  nodeEls,
  nodeThresholdsY,
  cardEls,
  prefersReducedMotion,
}: TimelineAnimationConfig): () => void {
  const ctx = gsap.context(() => {
    const validNodes = nodeEls.filter((el): el is HTMLElement => el !== null);
    const validCards = cardEls.filter((el): el is HTMLElement => el !== null);
    const totalLength = maskPathEl ? maskPathEl.getTotalLength() : 0;

    if (prefersReducedMotion) {
      if (maskPathEl && totalLength > 0) {
        gsap.set(maskPathEl, {
          strokeDasharray: totalLength,
          strokeDashoffset: 0,
        });
      }
      if (energyGroupEl) {
        gsap.set(energyGroupEl, { opacity: 1 });
      }
      if (wavefrontGroupEl) {
        gsap.set(wavefrontGroupEl, { opacity: 0 });
      }
      validNodes.forEach((nodeEl) => {
        nodeEl.dataset.activated = 'true';
      });
      gsap.set(validCards, { opacity: 1, y: 0, x: 0 });
      return;
    }

    // 1. Scroll-driven rope activation (independent of card entrance animations)
    if (maskPathEl && totalLength > 0) {
      gsap.set(maskPathEl, {
        strokeDasharray: totalLength,
        strokeDashoffset: totalLength,
      });

      if (energyGroupEl) {
        gsap.set(energyGroupEl, { opacity: 0.45 });
      }
      if (wavefrontGroupEl) {
        gsap.set(wavefrontGroupEl, { opacity: 0 });
      }
      validNodes.forEach((nodeEl) => {
        nodeEl.dataset.activated = 'false';
      });

      const applyRopeProgress = (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        const currentLen = clamped * totalLength;

        maskPathEl.style.strokeDashoffset = String(totalLength - currentLen);

        if (energyGroupEl) {
          // Glow intensity scales smoothly from 0.45 -> 1.0 across full scroll
          energyGroupEl.style.opacity = String(0.45 + 0.55 * clamped);
        }

        const pt = maskPathEl.getPointAtLength(currentLen);
        const wavefrontYRatio = pt.y / SVG_VIEWBOX_HEIGHT;

        if (wavefrontGroupEl) {
          const isTraveling = clamped > 0.01 && clamped < 0.995;
          wavefrontGroupEl.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
          wavefrontGroupEl.style.opacity = isTraveling ? String(0.65 + 0.35 * clamped) : '0';
        }

        nodeEls.forEach((nodeEl, idx) => {
          if (!nodeEl) return;
          const threshold = nodeThresholdsY[idx] ?? 1;
          const isActive = clamped > 0.01 && (wavefrontYRatio >= threshold || clamped >= 0.995);
          nodeEl.dataset.activated = isActive ? 'true' : 'false';
        });
      };

      ScrollTrigger.create({
        trigger: stageEl,
        start: 'top 78%',
        end: 'bottom 45%',
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyRopeProgress(self.progress);
        },
        onRefresh: (self) => {
          applyRopeProgress(self.progress);
        },
      });
    }

    // 2. Milestone card entrance animations (independent of rope scrub)
    validCards.forEach((cardEl) => {
      const side = cardEl.dataset.side;
      const xOffset = side === 'left' ? -24 : side === 'right' ? 24 : 0;

      gsap.fromTo(
        cardEl,
        { opacity: 0, y: 20, x: xOffset },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cardEl,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    });
  }, sectionEl);

  return () => {
    ctx.revert();
  };
}
