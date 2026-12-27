import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';

export interface HerbieRobotProps {
  isSpeaking?: boolean;
  onInteract?: () => void;
  prefersReducedMotion?: boolean;
  className?: string;
}

/**
 * Interactive H.E.R.B.I.E. robot mascot layered from the supplied transparent PNG:
 * - Actual metallic & white tape-reel eye disks spin strictly in place (faster while speaking)
 * - Stationary arms & grounded contact shadow
 * - Subtle wheel-balance idle motion & cursor-tracking lean
 */
export function HerbieRobot({
  isSpeaking = false,
  onInteract,
  prefersReducedMotion: prefersReducedMotionProp,
  className = '',
}: HerbieRobotProps) {
  const uid = useId().replace(/:/g, '');
  const shadowGradId = `herbie-shadow-${uid}`;

  const systemReduced = usePrefersReducedMotion();
  const prefersReducedMotion = prefersReducedMotionProp ?? systemReduced;

  const rootRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const leftReelRef = useRef<HTMLImageElement | null>(null);
  const rightReelRef = useRef<HTMLImageElement | null>(null);
  const voiceLedsRef = useRef<SVGGElement | null>(null);

  // Idle wheel balance + in-place spinning tape-reel eye disks
  useEffect(() => {
    const rootEl = rootRef.current;
    const bodyEl = bodyRef.current;
    if (!rootEl || !bodyEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.to(bodyEl, {
        y: -4,
        rotation: 1.0,
        transformOrigin: '50% 97%',
        duration: 2.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      if (leftReelRef.current) {
        gsap.to(leftReelRef.current, {
          rotation: 360,
          transformOrigin: '50% 50%',
          duration: isSpeaking ? 1.8 : 4.5,
          ease: 'none',
          repeat: -1,
        });
      }

      if (rightReelRef.current) {
        gsap.to(rightReelRef.current, {
          rotation: -360,
          transformOrigin: '50% 50%',
          duration: isSpeaking ? 1.5 : 3.8,
          ease: 'none',
          repeat: -1,
        });
      }
    }, rootEl);

    return () => {
      ctx.revert();
    };
  }, [isSpeaking, prefersReducedMotion]);

  // Subtle cursor-following head/body lean
  useEffect(() => {
    if (prefersReducedMotion) return;
    const rootEl = rootRef.current;
    const bodyEl = bodyRef.current;
    if (!rootEl || !bodyEl) return;

    const qx = gsap.quickTo(bodyEl, 'skewX', { duration: 0.35, ease: 'power2.out' });

    const handleMove = (e: PointerEvent) => {
      const rect = rootEl.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const normalized = Math.max(-1, Math.min(1, dx / 320));
      qx(normalized * 2.2);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
    };
  }, [prefersReducedMotion]);

  // Pulsing voice LEDs when speaking
  useEffect(() => {
    const ledsEl = voiceLedsRef.current;
    if (!ledsEl || prefersReducedMotion) return;

    if (!isSpeaking) {
      gsap.set(ledsEl, { opacity: 0.28 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ledsEl,
        { opacity: 0.35 },
        { opacity: 1, duration: 0.16, ease: 'sine.inOut', yoyo: true, repeat: -1 },
      );
    }, ledsEl);

    return () => {
      ctx.revert();
    };
  }, [isSpeaking, prefersReducedMotion]);

  const handleHover = () => {
    const bodyEl = bodyRef.current;
    if (!bodyEl || prefersReducedMotion) return;
    gsap
      .timeline()
      .to(bodyEl, {
        y: -8,
        rotation: -1.5,
        transformOrigin: '50% 97%',
        duration: 0.16,
        ease: 'power2.out',
      })
      .to(bodyEl, {
        y: -4,
        rotation: 0,
        transformOrigin: '50% 97%',
        duration: 0.26,
        ease: 'bounce.out',
      });
  };

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={onInteract}
      onMouseEnter={handleHover}
      aria-label="H.E.R.B.I.E. — DePATHON Event Guide Robot"
      className={`group relative inline-flex cursor-pointer select-none items-center justify-center overflow-visible bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${className}`}
    >
      <div className="relative aspect-[3/4] h-36 w-auto overflow-visible sm:h-44 md:h-48 lg:h-52">
        {/* Static grounded contact shadow on the lounge floor */}
        <svg
          viewBox="0 0 600 800"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={shadowGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0, 0, 0, 0.55)" />
              <stop offset="60%" stopColor="rgba(0, 0, 0, 0.22)" />
              <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
            </radialGradient>
          </defs>
          <ellipse cx="300" cy="776" rx="135" ry="18" fill={`url(#${shadowGradId})`} />
        </svg>

        {/* Moving body + locked HTML tape-reel eyes */}
        <div ref={bodyRef} className="relative h-full w-full">
          <svg
            viewBox="0 0 600 800"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Stationary Left & Right Arms */}
            <image
              href="/images/herbie-arm-left.png"
              x="0"
              y="0"
              width="600"
              height="800"
              preserveAspectRatio="xMidYMid meet"
            />
            <image
              href="/images/herbie-arm-right.png"
              x="0"
              y="0"
              width="600"
              height="800"
              preserveAspectRatio="xMidYMid meet"
            />

            {/* Main H.E.R.B.I.E. Body */}
            <image
              href="/images/herbie-body-base.png"
              x="0"
              y="0"
              width="600"
              height="800"
              preserveAspectRatio="xMidYMid meet"
            />

            {/* Speaking telemetry LEDs beneath his eyes */}
            <g ref={voiceLedsRef} opacity="0.28">
              <circle cx="268" cy="171" r="4.5" fill="#38BDF8" />
              <circle cx="294" cy="171" r="5" fill="#BAE6FD" />
              <circle cx="320" cy="171" r="4.5" fill="#38BDF8" />
            </g>
          </svg>

          {/* Left Eye Disk — spins strictly in place around its own center */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: '42.833%',
              top: '18.25%',
              width: '10.333%',
              aspectRatio: '1 / 1',
            }}
          >
            <img
              ref={leftReelRef}
              src="/images/herbie-reel-left.png"
              alt=""
              aria-hidden="true"
              className="h-full w-full rounded-full object-contain"
            />
          </div>

          {/* Right Eye Disk — spins strictly in place around its own center */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: '55.633%',
              top: '16.238%',
              width: '10%',
              aspectRatio: '1 / 1',
            }}
          >
            <img
              ref={rightReelRef}
              src="/images/herbie-reel-right.png"
              alt=""
              aria-hidden="true"
              className="h-full w-full rounded-full object-contain"
            />
          </div>
        </div>
      </div>
    </button>
  );
}
