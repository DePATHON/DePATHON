import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from './useScrollProgress';

export interface ParallaxLayerConfig {
  ref: RefObject<HTMLElement | null>;
  /** Maximum horizontal/vertical translation in pixels at pointer extremes (-1 to +1) */
  strength: number;
  /** Maximum Y-axis rotation (horizontal pointer) in degrees */
  rotateYStrength?: number;
  /** Maximum X-axis rotation (vertical pointer) in degrees */
  rotateXStrength?: number;
  /** Z-axis depth offset in pixels (requires transform-style: preserve-3d parent) */
  depthZ?: number;
  /** Invert movement direction relative to pointer */
  invert?: boolean;
  /** Base scale to prevent edge exposure during translation/rotation */
  baseScale?: number;
  /** Subtle scale boost when pointer enters the viewport */
  hoverScaleBoost?: number;
}

interface QuickToSet {
  el: HTMLElement;
  x: gsap.QuickToFunc;
  y: gsap.QuickToFunc;
  rotX?: gsap.QuickToFunc;
  rotY?: gsap.QuickToFunc;
  scaleX?: gsap.QuickToFunc;
  scaleY?: gsap.QuickToFunc;
  strength: number;
  rotateXStrength: number;
  rotateYStrength: number;
  baseScale: number;
  hoverScaleBoost: number;
  sign: number;
}

/**
 * Reusable GSAP `quickTo`-based 3D mouse-follow parallax hook.
 * - Normalizes pointer coordinates to [-1, +1] relative to the viewport.
 * - Drives 3D translation, rotateX/rotateY, perspective depth, and subtle hover scale.
 * - Triggers zero React re-renders on pointer move.
 * - Automatically disables on touch-only devices and `prefers-reduced-motion`.
 */
export function useMouseParallax(layers: ParallaxLayerConfig[]): void {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) return;

    // Disable on touch-only / coarse-pointer devices (mobile)
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (isTouchOnly) return;

    const getResponsiveMultiplier = () => {
      const width = window.innerWidth;
      if (width < 768) return 0;
      if (width < 1024) return 0.6; // Reduced intensity on tablet
      return 1;
    };

    let multiplier = getResponsiveMultiplier();
    const quickToSets: QuickToSet[] = [];

    for (const layer of layers) {
      const el = layer.ref.current;
      if (!el) continue;

      const rotateXStrength = layer.rotateXStrength ?? 0;
      const rotateYStrength = layer.rotateYStrength ?? 0;
      const baseScale = layer.baseScale ?? 1;
      const hoverScaleBoost = layer.hoverScaleBoost ?? 0;

      gsap.set(el, {
        scaleX: baseScale,
        scaleY: baseScale,
        z: layer.depthZ ?? 0,
        transformPerspective: 1150,
        transformOrigin: 'center center',
        transformStyle: 'preserve-3d',
        force3D: true,
      });

      const x = gsap.quickTo(el, 'x', {
        duration: 0.55,
        ease: 'power2.out',
      });
      const y = gsap.quickTo(el, 'y', {
        duration: 0.55,
        ease: 'power2.out',
      });

      const rotX =
        rotateXStrength > 0
          ? gsap.quickTo(el, 'rotationX', {
              duration: 0.65,
              ease: 'power2.out',
            })
          : undefined;
      const rotY =
        rotateYStrength > 0
          ? gsap.quickTo(el, 'rotationY', {
              duration: 0.65,
              ease: 'power2.out',
            })
          : undefined;
      const scaleX =
        hoverScaleBoost > 0
          ? gsap.quickTo(el, 'scaleX', {
              duration: 0.85,
              ease: 'power2.out',
            })
          : undefined;
      const scaleY =
        hoverScaleBoost > 0
          ? gsap.quickTo(el, 'scaleY', {
              duration: 0.85,
              ease: 'power2.out',
            })
          : undefined;

      quickToSets.push({
        el,
        x,
        y,
        rotX,
        rotY,
        scaleX,
        scaleY,
        strength: layer.strength,
        rotateXStrength,
        rotateYStrength,
        baseScale,
        hoverScaleBoost,
        sign: layer.invert ? -1 : 1,
      });
    }

    if (quickToSets.length === 0) return;

    const applyCoordinates = (nx: number, ny: number, isActive: boolean) => {
      if (multiplier === 0) {
        for (const item of quickToSets) {
          item.x(0);
          item.y(0);
          item.rotX?.(0);
          item.rotY?.(0);
          item.scaleX?.(item.baseScale);
          item.scaleY?.(item.baseScale);
        }
        return;
      }

      for (const item of quickToSets) {
        item.x(nx * item.strength * item.sign * multiplier);
        item.y(ny * item.strength * item.sign * multiplier);

        if (item.rotY && item.rotateYStrength > 0) {
          item.rotY(nx * item.rotateYStrength * item.sign * multiplier);
        }
        if (item.rotX && item.rotateXStrength > 0) {
          item.rotX(-ny * item.rotateXStrength * item.sign * multiplier);
        }
        if (item.scaleX && item.scaleY && item.hoverScaleBoost > 0) {
          const targetScale = isActive ? item.baseScale + item.hoverScaleBoost : item.baseScale;
          item.scaleX(targetScale);
          item.scaleY(targetScale);
        }
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const nx = Math.max(-1, Math.min(1, (event.clientX / vw) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (event.clientY / vh) * 2 - 1));
      applyCoordinates(nx, ny, true);
    };

    const handlePointerLeave = () => {
      applyCoordinates(0, 0, false);
    };

    const handleResize = () => {
      multiplier = getResponsiveMultiplier();
      if (multiplier === 0) {
        applyCoordinates(0, 0, false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      window.removeEventListener('resize', handleResize);

      for (const item of quickToSets) {
        gsap.killTweensOf(item.el);
        gsap.set(item.el, {
          clearProps: 'x,y,z,rotationX,rotationY,scaleX,scaleY,transformPerspective,transformStyle',
        });
      }
    };
  }, [layers, prefersReducedMotion]);
}
