import { useEffect, useRef, useState } from 'react';
import {
  isCloudTransitionLocked,
  registerCloudTransitionListener,
  setCloudTransitionLocked,
  type CloudTransitionRequest,
} from '../../animations/cloudDissolveShader';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import { CloudDissolveCanvas, type CloudVariant } from '../hero/CloudDissolveCanvas';

const TRANSITION_DURATION_MS = 1000;

export function CloudTransitionOverlay() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeVariant, setActiveVariant] = useState<CloudVariant | null>(null);
  const progressRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const unregister = registerCloudTransitionListener(
      ({ variant, onMidpoint }: CloudTransitionRequest) => {
        if (isCloudTransitionLocked()) return;
        setCloudTransitionLocked(true);

        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }

        progressRef.current = 0.002;
        setActiveVariant(variant);

        const startTime = performance.now();
        let midpointFired = false;

        const step = (now: number) => {
          const elapsed = now - startTime;
          const linear = Math.min(1, Math.max(0, elapsed / TRANSITION_DURATION_MS));
          // Smooth S-curve keeping exact 0.50 midpoint symmetry
          const eased = linear * linear * (3 - 2 * linear);
          progressRef.current = eased;

          if (!midpointFired && eased >= 0.5) {
            midpointFired = true;
            onMidpoint();
          }

          if (linear < 1) {
            rafRef.current = window.requestAnimationFrame(step);
          } else {
            progressRef.current = 0;
            rafRef.current = null;
            setCloudTransitionLocked(false);
            setActiveVariant(null);
          }
        };

        rafRef.current = window.requestAnimationFrame(step);
      },
    );

    return () => {
      unregister();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  if (!activeVariant || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden"
    >
      <CloudDissolveCanvas
        progressRef={progressRef}
        prefersReducedMotion={prefersReducedMotion}
        variant={activeVariant}
      />
    </div>
  );
}
