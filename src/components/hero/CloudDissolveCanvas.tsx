import { useEffect, useRef, type MutableRefObject } from 'react';
import { createCloudShaderRenderer } from '../../animations/cloudDissolveShader';

interface CloudDissolveCanvasProps {
  progressRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
  variant?: 'emerald-orange' | 'orange-blue';
}

/**
 * Full-viewport WebGL noise-based cloud dissolve layer.
 * Reads scroll progress from a mutable ref so scrolling causes zero React re-renders.
 * Includes a lightweight 2D canvas fallback if WebGL is unavailable.
 */
export function CloudDissolveCanvas({
  progressRef,
  prefersReducedMotion,
  variant = 'emerald-orange',
}: CloudDissolveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeValue = variant === 'orange-blue' ? 1 : 0;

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

      const grad = ctx.createRadialGradient(
        canvas.width * 0.5 + driftX,
        canvas.height * 0.48,
        canvas.width * 0.08,
        canvas.width * 0.5 + driftX,
        canvas.height * 0.48,
        canvas.width * 0.78,
      );
      grad.addColorStop(
        0,
        modeValue === 1
          ? `rgba(56, 189, 248, ${peak * 0.9})`
          : `rgba(23, 59, 36, ${peak * 0.92})`,
      );
      grad.addColorStop(
        0.55,
        modeValue === 1
          ? `rgba(180, 75, 18, ${peak * 0.92})`
          : `rgba(9, 10, 8, ${peak * 0.96})`,
      );
      grad.addColorStop(1, `rgba(5, 5, 5, ${peak})`);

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

