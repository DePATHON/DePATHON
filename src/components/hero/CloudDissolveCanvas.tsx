import { useEffect, useRef, type MutableRefObject } from 'react';
import { createCloudShaderRenderer } from '../../animations/cloudDissolveShader';

export type CloudVariant =
  | 'emerald-orange'
  | 'orange-blue'
  | 'emerald-neon'
  | 'amber-gold'
  | 'violet-crimson'
  | 'fantastic-blue'
  | 'emerald-teal'
  | 'astral-silver';

interface CloudDissolveCanvasProps {
  progressRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
  variant?: CloudVariant;
}

const VARIANT_TO_MODE: Record<CloudVariant, number> = {
  'emerald-orange': 0,
  'orange-blue': 1,
  'emerald-neon': 2,
  'amber-gold': 3,
  'violet-crimson': 4,
  'fantastic-blue': 5,
  'emerald-teal': 6,
  'astral-silver': 7,
};

function getFallbackStops(mode: number, peak: number): [string, string, string] {
  switch (mode) {
    case 1:
      return [
        `rgba(56, 189, 248, ${peak * 0.9})`,
        `rgba(180, 75, 18, ${peak * 0.92})`,
        `rgba(5, 5, 5, ${peak})`,
      ];
    case 2:
      return [
        `rgba(7, 200, 148, ${peak * 0.88})`,
        `rgba(21, 36, 22, ${peak * 0.94})`,
        `rgba(5, 6, 6, ${peak})`,
      ];
    case 3:
      return [
        `rgba(245, 158, 11, ${peak * 0.86})`,
        `rgba(120, 70, 27, ${peak * 0.92})`,
        `rgba(5, 6, 6, ${peak})`,
      ];
    case 4:
      return [
        `rgba(225, 29, 72, ${peak * 0.84})`,
        `rgba(30, 16, 60, ${peak * 0.94})`,
        `rgba(5, 6, 6, ${peak})`,
      ];
    case 5:
      return [
        `rgba(56, 189, 248, ${peak * 0.88})`,
        `rgba(21, 101, 192, ${peak * 0.92})`,
        `rgba(5, 8, 16, ${peak})`,
      ];
    case 6:
      return [
        `rgba(38, 218, 132, ${peak * 0.78})`,
        `rgba(14, 92, 82, ${peak * 0.92})`,
        `rgba(4, 12, 12, ${peak})`,
      ];
    case 7:
      return [
        `rgba(203, 213, 225, ${peak * 0.82})`,
        `rgba(71, 85, 105, ${peak * 0.92})`,
        `rgba(8, 10, 14, ${peak})`,
      ];
    case 0:
    default:
      return [
        `rgba(23, 59, 36, ${peak * 0.92})`,
        `rgba(9, 10, 8, ${peak * 0.96})`,
        `rgba(5, 5, 5, ${peak})`,
      ];
  }
}

/**
 * Full-viewport WebGL noise-based cloud dissolve layer.
 * Reads scroll/animation progress from a mutable ref so updates cause zero React re-renders.
 * Includes a lightweight 2D canvas fallback if WebGL is unavailable.
 */
export function CloudDissolveCanvas({
  progressRef,
  prefersReducedMotion,
  variant = 'emerald-orange',
}: CloudDissolveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeValue = VARIANT_TO_MODE[variant];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion) return;

    const webgl = createCloudShaderRenderer(canvas);
    let rafId: number | null = null;
    const startTime = performance.now();

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      if (webgl) {
        webgl.resize(rect.width, rect.height);
      } else {
        canvas.width = Math.max(1, Math.floor(rect.width));
        canvas.height = Math.max(1, Math.floor(rect.height));
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });

    const renderFallback2D = (progress: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (progress <= 0.001 || progress >= 0.999) return;

      const peak = Math.sin(progress * Math.PI);
      const driftX = (progress - 0.5) * canvas.width * 0.35;
      const [innerColor, midColor, outerColor] = getFallbackStops(modeValue, peak);

      const grad = ctx.createRadialGradient(
        canvas.width * 0.5 + driftX,
        canvas.height * 0.48,
        canvas.width * 0.08,
        canvas.width * 0.5 + driftX,
        canvas.height * 0.48,
        canvas.width * 0.78,
      );
      grad.addColorStop(0, innerColor);
      grad.addColorStop(0.55, midColor);
      grad.addColorStop(1, outerColor);

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const tick = (now: number) => {
      const progress = progressRef.current;
      if (webgl) {
        webgl.render(progress, (now - startTime) * 0.001, modeValue);
      } else {
        renderFallback2D(progress);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
      webgl?.dispose();
    };
  }, [progressRef, prefersReducedMotion, modeValue]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
}
