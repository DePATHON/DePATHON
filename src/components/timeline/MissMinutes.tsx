import { useCallback, useEffect, useId, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';

export type MissMinutesExpression = 'smile' | 'curious' | 'surprised' | 'happy' | 'talking';
export type MissMinutesPoseReaction = 'wave' | 'point-monitor' | 'point-visitor' | 'peek' | 'excited';

export interface MissMinutesProps {
  containerRef?: RefObject<HTMLElement | null>;
  isMonitorHovered?: boolean;
  isTimelineOpen?: boolean;
  selectedMilestoneIndex?: number | null;
  isTalking?: boolean;
  mouthAmplitudeRef?: MutableRefObject<number>;
  poseReaction?: MissMinutesPoseReaction;
  spotKey?: string | number;
  canRelocate?: boolean;
  onRelocate?: () => void;
  onDodge?: (message: string) => void;
  prefersReducedMotion?: boolean;
  className?: string;
}

// Exact 800x800 coordinates & sampled colors from miss-minutes-face-blank.png
const LEFT_EYE = { cx: 305.0, cy: 267.5, rx: 52.0, ry: 79.5, pupilCx: 305.0, pupilCy: 275.0, pupilRx: 25.0, pupilRy: 47.0 };
const RIGHT_EYE = { cx: 483.5, cy: 267.5, rx: 52.5, ry: 79.5, pupilCx: 483.5, pupilCy: 275.0, pupilRx: 24.5, pupilRy: 47.0 };
const COLORS = {
  orange: '#F28221',
  ink: '#2A2929',
  tongue: '#E06D53',
};

export function MissMinutes({
  isMonitorHovered = false,
  isTimelineOpen = false,
  selectedMilestoneIndex = null,
  isTalking = false,
  mouthAmplitudeRef,
  poseReaction,
  spotKey,
  canRelocate = true,
  onRelocate,
  onDodge,
  prefersReducedMotion: prefersReducedMotionProp,
  className = '',
}: MissMinutesProps) {
  const uid = useId().replace(/:/g, '');
  const leftEyeClipId = `mm-le-clip-${uid}`;
  const rightEyeClipId = `mm-re-clip-${uid}`;
  const shadowGradId = `mm-shadow-${uid}`;

  const systemReducedMotion = usePrefersReducedMotion();
  const prefersReducedMotion = prefersReducedMotionProp ?? systemReducedMotion;

  const rootRef = useRef<HTMLButtonElement | null>(null);
  const bodyGroupRef = useRef<SVGGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const leftEyelidRef = useRef<SVGGElement | null>(null);
  const rightEyelidRef = useRef<SVGGElement | null>(null);
  const talkMouthRef = useRef<SVGEllipseElement | null>(null);
  const pointCueRef = useRef<SVGGElement | null>(null);
  const visitorPulseRef = useRef<SVGCircleElement | null>(null);

  const [isDodging, setIsDodging] = useState(false);
  const [isCursorNear, setIsCursorNear] = useState(false);
  const dodgeCooldownRef = useRef<number>(0);
  const dodgeTimerRef = useRef<number | null>(null);
  const prevSpotKeyRef = useRef<string | number | undefined>(spotKey);

  const hasSelectedMilestone = selectedMilestoneIndex !== null && selectedMilestoneIndex !== undefined;

  const isWideEyed = isDodging || poseReaction === 'point-visitor' || poseReaction === 'peek';

  const activeExpression: MissMinutesExpression = isDodging
    ? 'surprised'
    : isTalking
      ? 'talking'
      : poseReaction === 'point-visitor' || poseReaction === 'peek'
        ? 'surprised'
        : poseReaction === 'excited' || hasSelectedMilestone || isTimelineOpen
          ? 'happy'
          : isCursorNear
            ? 'curious'
            : 'smile';

  const isPointing =
    !isDodging &&
    poseReaction !== 'point-visitor' &&
    poseReaction !== 'peek' &&
    (poseReaction === 'point-monitor' ||
      poseReaction === 'excited' ||
      isMonitorHovered ||
      isTimelineOpen ||
      hasSelectedMilestone ||
      isTalking);

  // Grounded idle breathing (shoes stay planted) and natural 2–3s blinking
  useEffect(() => {
    const rootEl = rootRef.current;
    const bodyEl = bodyGroupRef.current;
    if (!rootEl || !bodyEl) return;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion && !poseReaction) {
        gsap.to(bodyEl, {
          scaleY: 1.025,
          scaleX: 0.99,
          rotation: 1.2,
          svgOrigin: '400 760',
          duration: 2.2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }

      if (prefersReducedMotion) return;

      const eyelids = [leftEyelidRef.current, rightEyelidRef.current].filter(
        (el): el is SVGGElement => el !== null,
      );

      if (eyelids.length > 0) {
        gsap.set(eyelids, { scaleY: 0, transformOrigin: '50% 0%' });

        const scheduleBlink = () => {
          const delaySec = 2.0 + Math.random() * 1.0;
          gsap.delayedCall(delaySec, () => {
            const doubleBlink = Math.random() < 0.22;
            const tl = gsap.timeline({ onComplete: scheduleBlink });
            tl.to(eyelids, { scaleY: 1, duration: 0.075, ease: 'power2.in' }).to(eyelids, {
              scaleY: 0,
              duration: 0.095,
              ease: 'power2.out',
            });
            if (doubleBlink) {
              tl.to(eyelids, { scaleY: 1, duration: 0.07, ease: 'power2.in', delay: 0.14 }).to(
                eyelids,
                { scaleY: 0, duration: 0.09, ease: 'power2.out' },
              );
            }
          });
        };

        scheduleBlink();
      }
    }, rootEl);

    return () => {
      ctx.revert();
    };
  }, [poseReaction, prefersReducedMotion]);

  // Pose Reaction Choreography ('wave' | 'point-monitor' | 'point-visitor' | 'peek' | 'excited')
  useEffect(() => {
    const bodyEl = bodyGroupRef.current;
    const cueEl = pointCueRef.current;
    const visitorPulseEl = visitorPulseRef.current;
    if (!bodyEl) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        if (poseReaction === 'peek') {
          gsap.set(bodyEl, { y: 0, scaleY: 0.98, x: 0, scaleX: 1.01, rotation: -3, svgOrigin: '400 760' });
        } else {
          gsap.set(bodyEl, { y: 0, scaleY: 1, x: 0, scaleX: 1, rotation: 0, svgOrigin: '400 760' });
        }
        return;
      }

      if (poseReaction === 'wave') {
        gsap.set(bodyEl, { y: 0, x: 0, scaleX: 1, scaleY: 1 });
        gsap
          .timeline({ repeat: -1, yoyo: true })
          .fromTo(
            bodyEl,
            { rotation: -3, scaleY: 1, svgOrigin: '400 760' },
            { rotation: 3.5, scaleY: 1.03, svgOrigin: '400 760', duration: 0.85, ease: 'sine.inOut' },
          );
      } else if (poseReaction === 'point-monitor') {
        gsap.to(bodyEl, {
          x: -16,
          y: 0,
          scaleY: 1.01,
          skewX: -2.5,
          rotation: -2,
          svgOrigin: '400 760',
          duration: 0.38,
          ease: 'power2.out',
        });
      } else if (poseReaction === 'point-visitor') {
        gsap.to(bodyEl, { x: 0, y: -6, scaleX: 1.05, scaleY: 1.05, skewX: 0, rotation: 0, svgOrigin: '400 760', duration: 0.25, ease: 'back.out(1.7)' });
        if (visitorPulseEl) {
          gsap.fromTo(
            visitorPulseEl,
            { scale: 0.7, opacity: 0.85, svgOrigin: '400 320' },
            { scale: 1.35, opacity: 0, duration: 0.9, ease: 'power2.out', repeat: -1 },
          );
        }
      } else if (poseReaction === 'peek') {
        gsap.to(bodyEl, {
          y: 0,
          scaleY: 0.98,
          scaleX: 1.01,
          x: 0,
          skewX: 0,
          rotation: -3,
          svgOrigin: '400 760',
          duration: 0.35,
          ease: 'power2.out',
        });
      } else if (poseReaction === 'excited') {
        gsap
          .timeline()
          .to(bodyEl, { y: -26, scaleY: 1.05, scaleX: 0.97, x: -12, svgOrigin: '400 760', duration: 0.18, ease: 'power2.out' })
          .to(bodyEl, { y: 0, scaleY: 0.96, scaleX: 1.03, svgOrigin: '400 760', duration: 0.16, ease: 'power2.in' })
          .to(bodyEl, { y: -20, scaleY: 1.04, scaleX: 0.98, svgOrigin: '400 760', duration: 0.16, ease: 'power2.out' })
          .to(bodyEl, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: '400 760', duration: 0.2, ease: 'bounce.out' });
      } else {
        gsap.to(bodyEl, { y: 0, x: isPointing ? -12 : 0, skewX: isPointing ? -2.2 : isCursorNear && !isDodging ? 2.5 : 0, scaleX: 1, scaleY: 1, duration: 0.35, ease: 'power2.out' });
      }

      if (isPointing && cueEl) {
        gsap.fromTo(
          cueEl,
          { x: 0, opacity: 0.7 },
          { x: -14, opacity: 1, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 },
        );
      }
    }, bodyEl);

    return () => {
      ctx.revert();
    };
  }, [isCursorNear, isDodging, isPointing, poseReaction, prefersReducedMotion]);

  // Appear animation whenever spotKey changes after mount
  useEffect(() => {
    if (prevSpotKeyRef.current === spotKey) return;
    prevSpotKeyRef.current = spotKey;

    const rootEl = rootRef.current;
    if (!rootEl) return;

    if (prefersReducedMotion) {
      gsap.set(rootEl, { scale: 1, opacity: 1, y: 0, rotation: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        rootEl,
        { scale: 0.15, opacity: 0, y: 12, rotation: 10 },
        { scale: 1, opacity: 1, y: 0, rotation: 0, duration: 0.34, ease: 'back.out(1.7)' },
      );
    }, rootEl);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion, spotKey]);

  // Real-time MP3 lip-sync + smooth sine fallback when talking
  useEffect(() => {
    const mouthEl = talkMouthRef.current;
    if (!mouthEl || prefersReducedMotion || activeExpression !== 'talking') return;

    let rafId: number | null = null;
    const startTime = performance.now();

    const updateMouth = (now: number) => {
      const amp = mouthAmplitudeRef?.current ?? 0;
      if (amp > 0.02) {
        mouthEl.setAttribute('ry', (5 + amp * 28).toFixed(1));
        mouthEl.setAttribute('rx', (34 + amp * 8).toFixed(1));
      } else {
        const elapsed = now - startTime;
        const fallbackRy = 15 + Math.sin(elapsed * 0.018) * 10;
        mouthEl.setAttribute('ry', fallbackRy.toFixed(1));
        mouthEl.setAttribute('rx', '36');
      }
      rafId = window.requestAnimationFrame(updateMouth);
    };

    rafId = window.requestAnimationFrame(updateMouth);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [activeExpression, mouthAmplitudeRef, prefersReducedMotion]);

  // Independent cursor-tracking pupils inside cream eye sockets via gsap.quickTo
  useEffect(() => {
    if (prefersReducedMotion) return;
    const rootEl = rootRef.current;
    const leftPupil = leftPupilRef.current;
    const rightPupil = rightPupilRef.current;
    if (!rootEl || !leftPupil || !rightPupil) return;

    const lx = gsap.quickTo(leftPupil, 'x', { duration: 0.2, ease: 'power2.out' });
    const ly = gsap.quickTo(leftPupil, 'y', { duration: 0.2, ease: 'power2.out' });
    const rx = gsap.quickTo(rightPupil, 'x', { duration: 0.2, ease: 'power2.out' });
    const ry = gsap.quickTo(rightPupil, 'y', { duration: 0.2, ease: 'power2.out' });

    const handlePointerMove = (event: PointerEvent) => {
      const rect = rootEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const dist = Math.hypot(dx, dy);

      const near = dist < 190;
      setIsCursorNear((prev) => (prev === near ? prev : near));

      const angle = Math.atan2(dy, dx);
      const strength = Math.min(1, dist / 240);
      const ox = Math.cos(angle) * 14 * strength;
      const oy = Math.sin(angle) * 18 * strength;

      lx(ox);
      ly(oy);
      rx(ox);
      ry(oy);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const rootEl = rootRef.current;
    return () => {
      if (dodgeTimerRef.current !== null) {
        window.clearTimeout(dodgeTimerRef.current);
      }
      if (rootEl) {
        gsap.killTweensOf(rootEl);
      }
    };
  }, []);

  // Vanish & relocate on click/tap, or stubborn shake in place when canRelocate is false
  const handleClick = useCallback(() => {
    const now = Date.now();
    if (now - dodgeCooldownRef.current < 1200) {
      return;
    }
    dodgeCooldownRef.current = now;

    setIsDodging(true);
    if (dodgeTimerRef.current !== null) {
      window.clearTimeout(dodgeTimerRef.current);
    }
    dodgeTimerRef.current = window.setTimeout(() => {
      setIsDodging(false);
    }, 1500);

    onDodge?.("NO! Don't do that!");

    if (!canRelocate) {
      const bodyEl = bodyGroupRef.current;
      if (bodyEl && !prefersReducedMotion) {
        gsap.killTweensOf(bodyEl);
        gsap
          .timeline()
          .to(bodyEl, { rotation: -6, svgOrigin: '400 760', duration: 0.08, ease: 'power2.out' })
          .to(bodyEl, { rotation: 6, svgOrigin: '400 760', duration: 0.1, ease: 'sine.inOut' })
          .to(bodyEl, { rotation: -4, svgOrigin: '400 760', duration: 0.09, ease: 'sine.inOut' })
          .to(bodyEl, { rotation: 0, svgOrigin: '400 760', duration: 0.1, ease: 'power2.out' });
      }
      return;
    }

    const rootEl = rootRef.current;
    if (!rootEl || prefersReducedMotion) {
      onRelocate?.();
      return;
    }

    gsap.killTweensOf(rootEl);
    gsap.to(rootEl, {
      scale: 0.15,
      opacity: 0,
      y: -10,
      rotation: -12,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => {
        onRelocate?.();
      },
    });
  }, [canRelocate, onDodge, onRelocate, prefersReducedMotion]);

  // Grounded hover wobble pivoted from her shoes
  const handleHoverWobble = useCallback(() => {
    const bodyEl = bodyGroupRef.current;
    if (!bodyEl || prefersReducedMotion || isDodging || poseReaction === 'peek') return;

    gsap
      .timeline()
      .to(bodyEl, { scaleY: 0.96, scaleX: 1.03, rotation: -3, svgOrigin: '400 760', duration: 0.14, ease: 'power2.out' })
      .to(bodyEl, { scaleY: 1.03, scaleX: 0.98, rotation: 3, svgOrigin: '400 760', duration: 0.16, ease: 'sine.inOut' })
      .to(bodyEl, { scaleY: 1, scaleX: 1, rotation: 0, svgOrigin: '400 760', duration: 0.22, ease: 'bounce.out' });
  }, [isDodging, poseReaction, prefersReducedMotion]);

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={handleClick}
      onMouseEnter={handleHoverWobble}
      aria-label="Miss Minutes — DePATHON Timekeeper Mascot"
      className={`group relative inline-flex cursor-pointer select-none items-center justify-center overflow-visible rounded-full bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B99A55]/75 ${className}`}
    >
      <svg
        viewBox="0 0 800 800"
        style={{
          filter:
            'brightness(0.76) contrast(1.12) sepia(0.18) saturate(1.15) drop-shadow(0 0 14px rgba(217, 95, 24, 0.55)) drop-shadow(0 0 32px rgba(180, 65, 12, 0.35))',
        }}
        className="h-28 w-28 overflow-visible opacity-[0.84] sm:h-32 sm:w-32 md:h-36 md:w-36 lg:h-40 lg:w-40"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={leftEyeClipId}>
            <ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={LEFT_EYE.rx} ry={LEFT_EYE.ry} />
          </clipPath>
          <clipPath id={rightEyeClipId}>
            <ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={RIGHT_EYE.rx} ry={RIGHT_EYE.ry} />
          </clipPath>
          <radialGradient id={shadowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(217, 119, 42, 0.34)" />
            <stop offset="55%" stopColor="rgba(180, 65, 12, 0.14)" />
            <stop offset="100%" stopColor="rgba(180, 65, 12, 0)" />
          </radialGradient>
        </defs>

        {/* Soft warm amber-orange ground contact shadow beneath her shoes */}
        <ellipse cx="400" cy="766" rx="185" ry="24" fill={`url(#${shadowGradId})`} />

        <g ref={bodyGroupRef}>
          {/* Base reference artwork with blank face */}
          <image
            href="/images/miss-minutes-face-blank.png?v=2"
            x="0"
            y="0"
            width="800"
            height="800"
            preserveAspectRatio="xMidYMid meet"
          />

          {/* Pixel-Locked Left Eye Overlay (always open with cursor-tracking pupil) */}
          <g clipPath={`url(#${leftEyeClipId})`}>
            <g ref={leftPupilRef}>
              <ellipse
                cx={LEFT_EYE.pupilCx}
                cy={LEFT_EYE.pupilCy}
                rx={isWideEyed ? 18 : LEFT_EYE.pupilRx}
                ry={isWideEyed ? 32 : LEFT_EYE.pupilRy}
                fill={COLORS.ink}
              />
              <circle cx={LEFT_EYE.pupilCx + 8} cy={LEFT_EYE.pupilCy - 18} r="7" fill="#FFFFFF" />
            </g>

            {/* Blinking Eyelid */}
            <g ref={leftEyelidRef}>
              <rect x="245" y="180" width="120" height="175" fill={COLORS.orange} />
              <path
                d="M 252 346 Q 305 360 358 346"
                fill="none"
                stroke={COLORS.ink}
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* Pixel-Locked Right Eye Overlay (always open with cursor-tracking pupil) */}
          <g clipPath={`url(#${rightEyeClipId})`}>
            <g ref={rightPupilRef}>
              <ellipse
                cx={RIGHT_EYE.pupilCx}
                cy={RIGHT_EYE.pupilCy}
                rx={isWideEyed ? 18 : RIGHT_EYE.pupilRx}
                ry={isWideEyed ? 32 : RIGHT_EYE.pupilRy}
                fill={COLORS.ink}
              />
              <circle cx={RIGHT_EYE.pupilCx + 8} cy={RIGHT_EYE.pupilCy - 18} r="7" fill="#FFFFFF" />
            </g>

            {/* Blinking Eyelid */}
            <g ref={rightEyelidRef}>
              <rect x="423" y="180" width="122" height="175" fill={COLORS.orange} />
              <path
                d="M 430 346 Q 483.5 360 537 346"
                fill="none"
                stroke={COLORS.ink}
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* Pixel-Locked Dynamic Mouth Overlay at (386, 403) */}
          {activeExpression === 'smile' && (
            <path
              d="M 326 386 Q 386 446 446 386"
              fill="none"
              stroke={COLORS.ink}
              strokeWidth="11"
              strokeLinecap="round"
            />
          )}

          {activeExpression === 'curious' && (
            <path
              d="M 338 404 Q 394 426 442 384"
              fill="none"
              stroke={COLORS.ink}
              strokeWidth="10"
              strokeLinecap="round"
            />
          )}

          {activeExpression === 'happy' && (
            <g>
              <path
                d="M 324 382 Q 386 394 448 382 Q 442 442 386 444 Q 330 442 324 382 Z"
                fill={COLORS.ink}
                stroke={COLORS.ink}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <ellipse cx="386" cy="426" rx="28" ry="11" fill={COLORS.tongue} />
            </g>
          )}

          {activeExpression === 'surprised' && (
            <ellipse
              cx="386"
              cy="404"
              rx="28"
              ry="36"
              fill={COLORS.ink}
              stroke={COLORS.ink}
              strokeWidth="4"
            />
          )}

          {activeExpression === 'talking' && (
            <ellipse
              ref={talkMouthRef}
              cx="386"
              cy="404"
              rx="36"
              ry="14"
              fill={COLORS.ink}
              stroke={COLORS.ink}
              strokeWidth="4"
            />
          )}

          {/* Subtle pointing cue toward monitor on left */}
          {isPointing && (
            <g ref={pointCueRef} opacity="0.9">
              <path
                d="M 78 360 L 34 360 M 52 342 L 32 360 L 52 378"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Forward pulse cue when pointing at visitor ('point-visitor') */}
          {poseReaction === 'point-visitor' && (
            <circle
              ref={visitorPulseRef}
              cx="400"
              cy="320"
              r="180"
              fill="none"
              stroke="#F97316"
              strokeWidth="6"
              opacity="0.7"
            />
          )}
        </g>
      </svg>
    </button>
  );
}
