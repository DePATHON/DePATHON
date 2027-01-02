
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import type { CurvedLoopBendState } from './CurvedLoop';
import {
  POSTER_END_TIME,
  POSTER_START_TIME,
  getPosterPose,
  type PosterPose,
} from './posterKeyframes';

interface MarqueeWalkerCharacterProps {
  curveAmount: number;
  fontSize: number;
  bendStateRef: MutableRefObject<CurvedLoopBendState>;
}

interface DebrisShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  alpha: number;
  color: string;
}

const VIEWBOX_WIDTH = 1440;
const VIEWBOX_HEIGHT = 240;
// Measured Alfa Slab One (400) upper cap-height ratio in Chromium Canvas (0.7813 flat / 0.7969 round)
const CAP_HEIGHT_RATIO = 0.785;
const START_X = 72;
const STOP_X = 294;
const MOBILE_BREAKPOINT_PX = 640;
const MOBILE_STOP_X = 200;
const MOBILE_PEAK_POSTER_SCALE = 1.22;
// Boot sole Y position inside 960x540 hero-doom-alpha.webm eases from ~74% at entry to ~79.5% when planted
const WALK_START_Y_PERCENT = -72.5;
const HOLD_Y_PERCENT = -78.2;
const WALK_BEND_DEPTH = 10;
const HOLD_BEND_DEPTH = 20;
const SHADOW_START_LEFT_PCT = 33;
const SHADOW_END_LEFT_PCT = 51.5;
const SHADOW_MAX_OPACITY = 0.4;
const INITIAL_DELAY_MS = 3000;
const LOOP_PAUSE_MS = 10000;
const FOOTSTEP_TIMES = [0.75, 1.45, 2.15, 2.85, 3.55, 4.25];
const FADE_IN_START_TIME = 0.25;
const FADE_IN_END_TIME = 0.8;
const SMOKE_FADE_START_TIME = 16.8;
const SMOKE_FADE_END_TIME = 18.05;
const BEND_RELAX_TIME = 17.5;

function getStopX(viewportWidth: number): number {
  return viewportWidth < MOBILE_BREAKPOINT_PX ? MOBILE_STOP_X : STOP_X;
}

function getPosterPoseOptions(viewportWidth: number) {
  return viewportWidth < MOBILE_BREAKPOINT_PX
    ? { maxSteadyScale: MOBILE_PEAK_POSTER_SCALE }
    : undefined;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const span = Math.max(1e-6, edge1 - edge0);
  const u = Math.min(1, Math.max(0, (value - edge0) / span));
  return u * u * (3 - 2 * u);
}

function applyPosterPose(
  btn: HTMLButtonElement,
  badge: HTMLSpanElement | null,
  pose: PosterPose,
) {
  btn.style.left = `${pose.cxPct.toFixed(2)}%`;
  btn.style.top = `${pose.cyPct.toFixed(2)}%`;
  btn.style.width = `${pose.widthPct.toFixed(2)}%`;
  btn.style.height = `${pose.heightPct.toFixed(2)}%`;
  btn.style.transform = `translate(-50%, -50%) rotate(${pose.rotateDeg.toFixed(2)}deg) skewY(${pose.skewYDeg.toFixed(2)}deg) scale(${pose.scale.toFixed(4)})`;
  btn.style.opacity = pose.opacity.toFixed(3);
  const glowAlpha = (0.24 + 0.34 * pose.glowIntensity).toFixed(2);
  btn.style.boxShadow = `0 10px 26px rgba(2, 8, 5, 0.84), 0 0 18px rgba(4, 252, 157, ${glowAlpha})`;

  if (badge) {
    badge.style.opacity = pose.badgeOpacity.toFixed(3);
  }
}

export function MarqueeWalkerCharacter({
  curveAmount,
  fontSize,
  bendStateRef,
}: MarqueeWalkerCharacterProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [videoError, setVideoError] = useState(false);
  const [posterVisible, setPosterVisible] = useState(false);
  const [isPosterOpen, setIsPosterOpen] = useState(false);
  const posterVisibleRef = useRef(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const actorRef = useRef<HTMLDivElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shadowRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posterBtnRef = useRef<HTMLButtonElement | null>(null);
  const posterBadgeRef = useRef<HTMLSpanElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const timerRef = useRef<number | null>(null);
  const shardsRef = useRef<DebrisShard[]>([]);
  const triggeredStepsRef = useRef<Set<number>>(new Set());
  const hasRelaxedBendRef = useRef(false);

  // Compute exact top edge of the lower-left slab text line in the 1440x240 CurvedLoop coordinate space
  const amp = Math.max(-220, Math.min(220, curveAmount * 0.38));
  const yLeft = VIEWBOX_HEIGHT * 0.5 + Math.min(72, Math.abs(amp) * 1.15);
  const baseTextTopPct = ((yLeft - fontSize * CAP_HEIGHT_RATIO) / VIEWBOX_HEIGHT) * 100;
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );
  const stopX = getStopX(viewportWidth);
  const stopLeftPct = (stopX / VIEWBOX_WIDTH) * 100;
  const startLeftPct = (START_X / VIEWBOX_WIDTH) * 100;

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const spawnTextBreakShards = useCallback((logicalX: number, bendDepth: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const originX = (logicalX / VIEWBOX_WIDTH) * rect.width;
    const textTopY = yLeft - fontSize * CAP_HEIGHT_RATIO * 0.8;
    const originY = ((textTopY + bendDepth) / VIEWBOX_HEIGHT) * rect.height;

    const colors = ['#DBD8CC', '#E5E3D8', '#04FC9D', '#07C894'];
    for (let i = 0; i < 11; i += 1) {
      const spreadAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.7;
      const speed = 45 + Math.random() * 125;
      shardsRef.current.push({
        x: originX + (Math.random() - 0.5) * 18,
        y: originY + (Math.random() - 0.5) * 8,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed * 0.55 - 15,
        w: 2.5 + Math.random() * 4.5,
        h: 1.8 + Math.random() * 3.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        alpha: 0.95,
        color: colors[i % colors.length],
      });
    }

    // Brief jolt on the text line
    gsap.fromTo(
      bendStateRef.current,
      { joltY: 5.5 },
      { joltY: 0, duration: 0.24, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' },
    );
  }, [bendStateRef, fontSize, yLeft]);

  const startCycle = useCallback(() => {
    const actor = actorRef.current;
    const videoWrap = videoWrapRef.current;
    const video = videoRef.current;
    if (!actor || !videoWrap || !video || videoError) return;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    tlRef.current?.kill();
    triggeredStepsRef.current.clear();
    hasRelaxedBendRef.current = false;
    if (posterVisibleRef.current) {
      posterVisibleRef.current = false;
      setPosterVisible(false);
    }

    video.currentTime = FADE_IN_START_TIME;
    void video.play().catch(() => {});

    bendStateRef.current.x = START_X;
    bendStateRef.current.depth = 0;
    bendStateRef.current.joltY = 0;
    bendStateRef.current.crackEndX = 0;

    const tl = gsap.timeline();
    tl.set(actor, { left: `${startLeftPct}%`, top: `${baseTextTopPct}%`, opacity: 0 })
      .set(videoWrap, { yPercent: WALK_START_Y_PERCENT })
      .to(
        actor,
        {
          left: `${stopLeftPct}%`,
          duration: 4.4,
          ease: 'power2.out',
        },
        0,
      )
      .to(
        videoWrap,
        {
          yPercent: HOLD_Y_PERCENT,
          duration: 4.4,
          ease: 'none',
        },
        0,
      )
      // Bend text line gradually in lockstep with his walk, then dip deeper when he settles
      .to(
        bendStateRef.current,
        {
          x: stopX,
          crackEndX: stopX + 24,
          depth: WALK_BEND_DEPTH,
          duration: 4.4,
          ease: 'power2.out',
        },
        0,
      )
      .to(
        bendStateRef.current,
        {
          depth: HOLD_BEND_DEPTH,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        4.0,
      );

    tlRef.current = tl;
  }, [baseTextTopPct, bendStateRef, startLeftPct, stopLeftPct, stopX, videoError]);

  // Wait 3 seconds after website start/refresh, then start the character walk
  useEffect(() => {
    const actor = actorRef.current;
    const videoWrap = videoWrapRef.current;
    const video = videoRef.current;
    if (!actor || !videoWrap || !video || videoError) return;

    if (prefersReducedMotion) {
      gsap.set(actor, { left: `${stopLeftPct}%`, top: `${baseTextTopPct}%`, opacity: 1 });
      gsap.set(videoWrap, { yPercent: HOLD_Y_PERCENT });
      if (shadowRef.current) {
        shadowRef.current.style.left = `${SHADOW_END_LEFT_PCT}%`;
        shadowRef.current.style.opacity = `${SHADOW_MAX_OPACITY}`;
      }
      bendStateRef.current.x = stopX;
      bendStateRef.current.depth = 16;
      bendStateRef.current.crackEndX = stopX + 24;
      video.currentTime = 5.5;
      video.pause();
      return;
    }

    gsap.set(actor, { left: `${startLeftPct}%`, top: `${baseTextTopPct}%`, opacity: 0 });
    gsap.set(videoWrap, { yPercent: WALK_START_Y_PERCENT });
    if (shadowRef.current) {
      shadowRef.current.style.left = `${SHADOW_START_LEFT_PCT}%`;
      shadowRef.current.style.opacity = '0';
    }
    video.pause();

    timerRef.current = window.setTimeout(() => {
      startCycle();
    }, INITIAL_DELAY_MS);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      tlRef.current?.kill();
    };
  }, [baseTextTopPct, bendStateRef, prefersReducedMotion, startCycle, startLeftPct, stopLeftPct, stopX, videoError]);

  // Footstep shard emitter + gravity physics + character riding the downward bend
  useEffect(() => {
    if (prefersReducedMotion || videoError) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const actor = actorRef.current;
    const videoWrap = videoWrapRef.current;
    if (!canvas || !video || !actor || !videoWrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const b = bendStateRef.current;
      // Keep character grounded to the bending text path
      const dynamicTopPct = baseTextTopPct + ((b.depth + b.joltY) / VIEWBOX_HEIGHT) * 100;
      actor.style.top = `${dynamicTopPct}%`;

      const tVid = video.currentTime;
      if (video.readyState >= 2) {
        const isStaleRestart = video.seeking && tVid > SMOKE_FADE_END_TIME;
        const fadeIn = smoothstep(FADE_IN_START_TIME, FADE_IN_END_TIME, tVid);
        const fadeOut = 1 - smoothstep(SMOKE_FADE_START_TIME, SMOKE_FADE_END_TIME, tVid);
        const actorOpacity = video.ended || isStaleRestart ? 0 : fadeIn * fadeOut;
        actor.style.opacity = actorOpacity.toFixed(3);

        if (shadowRef.current) {
          const walkProgress = smoothstep(0.5, 2.8, tVid);
          const shadowLeftPct =
            SHADOW_START_LEFT_PCT + (SHADOW_END_LEFT_PCT - SHADOW_START_LEFT_PCT) * walkProgress;
          const shadowIn = smoothstep(1.0, 2.2, tVid);
          const shadowOut = 1 - smoothstep(16.4, 16.85, tVid);
          const shadowOpacity =
            video.ended || isStaleRestart ? 0 : shadowIn * shadowOut * SHADOW_MAX_OPACITY;
          shadowRef.current.style.left = `${shadowLeftPct.toFixed(2)}%`;
          shadowRef.current.style.opacity = shadowOpacity.toFixed(3);
        }

        // Keep character + text bend synced if video is scrubbed manually while paused/idle
        if (video.paused && tVid >= 0.3 && tVid < 5.0 && !tlRef.current?.isActive()) {
          const walkU = Math.min(1, Math.max(0, (tVid - FADE_IN_START_TIME) / 4.4));
          const walkEased = 1 - Math.pow(1 - walkU, 2);
          const curLeftPct = startLeftPct + (stopLeftPct - startLeftPct) * walkEased;
          const curYPercent =
            WALK_START_Y_PERCENT + (HOLD_Y_PERCENT - WALK_START_Y_PERCENT) * walkU;
          const curX = START_X + (stopX - START_X) * walkEased;
          const sitU = Math.min(1, Math.max(0, (tVid - 4.0) / 0.65));
          const curDepth =
            WALK_BEND_DEPTH * walkEased + (HOLD_BEND_DEPTH - WALK_BEND_DEPTH) * sitU;
          gsap.set(actor, { left: `${curLeftPct.toFixed(2)}%` });
          gsap.set(videoWrap, { yPercent: curYPercent });
          b.x = curX;
          b.depth = curDepth;
          b.crackEndX = curX + 24;
        } else if (
          tVid >= 5.0 &&
          tVid < BEND_RELAX_TIME &&
          (Math.abs(b.x - stopX) > 1 || (video.paused && (Math.abs(b.depth - HOLD_BEND_DEPTH) > 0.5 || b.crackEndX === 0)))
        ) {
          if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
          }
          tlRef.current?.kill();
          gsap.set(actor, { left: `${stopLeftPct}%` });
          gsap.set(videoWrap, { yPercent: HOLD_Y_PERCENT });
          b.x = stopX;
          b.depth = HOLD_BEND_DEPTH;
          b.crackEndX = stopX + 24;
        } else if (video.paused && tVid >= BEND_RELAX_TIME && (b.depth !== 0 || b.crackEndX !== 0)) {
          b.x = stopX;
          b.depth = 0;
          b.joltY = 0;
          b.crackEndX = 0;
        }

        if (!video.paused && !hasRelaxedBendRef.current && tVid >= BEND_RELAX_TIME) {
          hasRelaxedBendRef.current = true;
          b.crackEndX = 0;
          gsap.to(b, {
            depth: 0,
            joltY: 0,
            duration: 0.45,
            ease: 'power2.out',
          });
        }
      }

      if (!video.paused && video.readyState >= 2) {
        FOOTSTEP_TIMES.forEach((tStep, idx) => {
          if (!triggeredStepsRef.current.has(idx) && tVid >= tStep && tVid < 5.0) {
            triggeredStepsRef.current.add(idx);
            spawnTextBreakShards(b.x, b.depth);
          }
        });
      }

      const shouldShowPoster =
        !video.ended &&
        video.readyState >= 2 &&
        tVid >= POSTER_START_TIME &&
        tVid <= POSTER_END_TIME;
      if (shouldShowPoster !== posterVisibleRef.current) {
        posterVisibleRef.current = shouldShowPoster;
        setPosterVisible(shouldShowPoster);
      }

      if (shouldShowPoster && posterBtnRef.current) {
        applyPosterPose(
          posterBtnRef.current,
          posterBadgeRef.current,
          getPosterPose(tVid, getPosterPoseOptions(viewportWidth)),
        );
      }

      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      const alive: DebrisShard[] = [];
      for (const s of shardsRef.current) {
        s.vy += 540 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vRot * dt;
        s.alpha -= 0.78 * dt;
        if (s.alpha > 0.02 && s.y < rect.height + 24) {
          alive.push(s);
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.globalAlpha = Math.max(0, s.alpha);
          ctx.fillStyle = s.color;
          ctx.shadowColor = '#04FC9D';
          ctx.shadowBlur = 5;
          ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
          ctx.restore();
        }
      }
      shardsRef.current = alive;

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [baseTextTopPct, bendStateRef, prefersReducedMotion, spawnTextBreakShards, startLeftPct, stopLeftPct, stopX, videoError, viewportWidth]);

  const handleVideoEnded = () => {
    if (prefersReducedMotion || videoError) return;
    if (posterVisibleRef.current) {
      posterVisibleRef.current = false;
      setPosterVisible(false);
    }
    const actor = actorRef.current;

    if (actor) {
      actor.style.opacity = '0';
    }
    if (shadowRef.current) {
      shadowRef.current.style.opacity = '0';
    }
    if (!hasRelaxedBendRef.current) {
      hasRelaxedBendRef.current = true;
      bendStateRef.current.crackEndX = 0;
      gsap.to(bendStateRef.current, {
        depth: 0,
        joltY: 0,
        duration: 0.35,
        ease: 'power2.out',
      });
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      startCycle();
    }, LOOP_PAUSE_MS);
  };

  useLayoutEffect(() => {
    if (!posterVisible || !posterBtnRef.current || !videoRef.current) return;
    applyPosterPose(
      posterBtnRef.current,
      posterBadgeRef.current,
      getPosterPose(videoRef.current.currentTime, getPosterPoseOptions(viewportWidth)),
    );
  }, [posterVisible, viewportWidth]);

  const closePosterModal = useCallback(() => {
    setIsPosterOpen(false);
    const video = videoRef.current;
    if (video && !video.ended) {
      void video.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!isPosterOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePosterModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePosterModal, isPosterOpen]);

  const openPosterModal = () => {
    videoRef.current?.pause();
    setIsPosterOpen(true);
  };

  if (videoError) return null;

  return (
    <div
      ref={stageRef}
      className="pointer-events-none absolute inset-0 z-20"
    >
      {/* Falling text-break shards canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />

      <div
        ref={actorRef}
        style={{
          left: `${prefersReducedMotion ? stopLeftPct : startLeftPct}%`,
          top: `${baseTextTopPct}%`,
          opacity: prefersReducedMotion ? 1 : 0,
        }}
        className="absolute -translate-x-1/2"
      >
        <div
          ref={videoWrapRef}
          className="relative w-36 sm:w-56 md:w-72 lg:w-[21rem] xl:w-[22.5rem]"
        >
          {/* Subtle boot contact shadow grounded right at the boot-to-letter-top seam */}
          <span
            ref={shadowRef}
            aria-hidden="true"
            style={{
              left: prefersReducedMotion ? `${SHADOW_END_LEFT_PCT}%` : `${SHADOW_START_LEFT_PCT}%`,
              opacity: prefersReducedMotion ? SHADOW_MAX_OPACITY : 0,
            }}
            className="pointer-events-none absolute top-[78.2%] h-1 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#020805]/30 blur-[2px] sm:w-10 md:w-11"
          />
          <video
            ref={videoRef}
            src="/videos/hero-doom-alpha.webm"
            muted
            playsInline
            preload="auto"
            onEnded={handleVideoEnded}
            onError={() => setVideoError(true)}
            className="relative z-10 h-auto w-full object-contain drop-shadow-[0_4px_12px_rgba(4,252,157,0.22)]"
          />

          {posterVisible && (
            <button
              ref={posterBtnRef}
              type="button"
              onClick={openPosterModal}
              aria-label="Open DePATHON poster full screen"
              style={{
                left: '38.65%',
                top: '45.90%',
                width: '1.60%',
                height: '37.80%',
                opacity: 0,
                transform: 'translate(-50%, -50%)',
              }}
              className="pointer-events-auto group absolute z-20 cursor-pointer overflow-visible rounded-[3px] border border-[#04FC9D]/75 bg-[#04100a] p-0 ring-1 ring-[#B99A55]/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#04FC9D]"
            >
              <img
                src="/images/depathon-poster.jpg"
                alt="DePATHON Hackathon Poster"
                className="h-full w-full rounded-[2px] object-fill brightness-[1.06] contrast-[1.06] saturate-[1.05] transition-transform duration-200 group-hover:scale-[1.02]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[2px] ring-1 ring-inset ring-white/15"
              />
              {/* Crisp Click Me popup badge positioned cleanly above poster */}
              <span
                ref={posterBadgeRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute bottom-full left-[44%] mb-1 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#04FC9D]/85 bg-[#03120b]/95 px-1.5 py-[1px] text-[6px] font-extrabold tracking-[0.08em] text-[#76FF9B] uppercase shadow-[0_2px_10px_rgba(2,8,5,0.9),0_0_12px_rgba(4,252,157,0.5)] sm:left-1/2 sm:mb-1.5 sm:px-2 sm:py-[2px] sm:text-[8.5px] sm:tracking-[0.14em]"
              >
                Click Me
              </span>
            </button>
          )}
        </div>
      </div>

      {isPosterOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="DePATHON Poster Full Screen"
            onClick={closePosterModal}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={closePosterModal}
              aria-label="Close poster"
              className="absolute top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#04FC9D]/50 bg-[#07150d]/90 text-lg font-bold text-[#DBD8CC] transition hover:border-[#04FC9D] hover:text-[#04FC9D]"
            >
              ✕
            </button>
            <img
              src="/images/depathon-poster.jpg"
              alt="DePATHON 8-Hour Hackathon Poster"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[92vw] rounded-xl border border-[#04FC9D]/40 object-contain shadow-[0_0_50px_rgba(4,252,157,0.25)]"
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
