
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import type { CurvedLoopBendState } from './CurvedLoop';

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
const START_X = 72;
const STOP_X = 285;
const INITIAL_DELAY_MS = 3000;
const LOOP_PAUSE_MS = 10000;
const FOOTSTEP_TIMES = [0.75, 1.45, 2.15, 2.85, 3.55, 4.25];
const POSTER_START_TIME = 10.9;
const POSTER_END_TIME = 15.5;

// [timeSec, cxPct, cyPct, widthPct, heightPct, rotateDeg, skewYDeg]
const POSTER_KEYFRAMES: ReadonlyArray<readonly [number, number, number, number, number, number, number]> = [
  [10.900, 38.59, 45.57, 2.30, 37.79, -0.85, 0.00],
  [10.967, 39.20, 44.30, 5.66, 39.35, -1.98, 2.40],
  [11.033, 40.83, 44.06, 8.60, 37.81, -2.01, 1.80],
  [11.100, 43.33, 43.13, 12.41, 38.59, -0.89, -0.25],
  [11.167, 45.19, 42.51, 14.19, 38.92, -0.17, -0.44],
  [11.233, 47.19, 42.24, 15.15, 39.13, 1.00, -2.00],
  [11.300, 50.24, 41.05, 16.19, 41.24, -0.54, -1.92],
  [11.367, 52.07, 41.31, 16.64, 41.52, -2.16, -3.20],
  [11.433, 53.72, 40.52, 18.90, 41.50, -4.30, -0.48],
  [11.500, 57.40, 40.24, 17.43, 41.59, -5.54, -1.02],
  [11.567, 59.17, 40.21, 17.57, 41.70, -6.94, -0.33],
  [11.633, 61.42, 40.62, 17.73, 41.91, -8.95, 0.62],
  [11.700, 64.21, 41.13, 17.20, 42.00, -9.52, 0.96],
  [11.767, 65.53, 41.39, 17.01, 41.99, -8.53, 0.93],
  [11.833, 67.15, 42.51, 17.07, 40.54, -5.34, 0.50],
  [11.900, 68.39, 42.71, 17.40, 41.63, -1.58, 2.00],
  [11.967, 68.76, 43.33, 16.65, 40.03, -0.13, 0.19],
  [12.033, 69.08, 43.01, 16.85, 41.46, 0.87, -0.61],
  [12.100, 69.42, 43.58, 16.19, 40.36, 0.83, -0.44],
  [12.300, 69.41, 43.45, 16.21, 40.18, 0.79, 0.06],
  [12.500, 69.33, 43.15, 16.36, 39.63, 0.59, -0.59],
  [12.700, 69.36, 42.85, 16.28, 40.11, -0.24, -0.45],
  [12.900, 69.15, 42.35, 16.70, 41.00, -0.45, 1.20],
  [13.100, 69.20, 42.49, 16.19, 40.09, -0.87, 0.24],
  [13.300, 69.31, 42.44, 16.39, 40.17, -0.93, 0.27],
  [13.500, 69.10, 42.40, 16.50, 41.10, -0.52, 1.40],
  [13.700, 69.15, 42.85, 16.10, 40.14, -0.36, -0.43],
  [13.900, 69.10, 42.75, 16.40, 41.20, 0.20, 1.10],
  [14.100, 69.33, 43.15, 16.33, 40.63, 0.68, -0.80],
  [14.300, 69.39, 43.36, 16.22, 40.13, 0.96, -0.60],
  [14.500, 69.22, 43.20, 16.41, 41.20, 0.94, 1.30],
  [14.700, 69.28, 43.25, 16.65, 41.30, 0.99, 1.40],
  [14.833, 69.09, 43.23, 16.90, 40.73, 1.01, 0.13],
  [14.900, 68.50, 42.41, 17.20, 41.79, 2.59, -0.72],
  [14.967, 67.92, 41.89, 17.10, 41.93, 4.23, -0.78],
  [15.033, 66.98, 41.29, 17.24, 42.03, 7.89, -2.50],
  [15.100, 66.15, 40.48, 16.70, 41.60, 11.52, -4.00],
  [15.167, 65.10, 40.65, 15.95, 41.10, 14.00, -6.50],
  [15.233, 63.85, 40.35, 14.85, 40.90, 15.60, -7.20],
  [15.300, 61.90, 40.45, 12.90, 40.60, 15.50, -7.50],
  [15.367, 60.55, 40.95, 11.20, 40.10, 14.90, -7.80],
  [15.433, 58.35, 42.20, 7.90, 38.40, 14.69, -7.50],
  [15.500, 55.30, 44.50, 2.40, 30.32, 15.20, -6.00],
];

function getPosterPose(t: number) {
  const first = POSTER_KEYFRAMES[0];
  if (t <= first[0]) return first;
  for (let i = 0; i < POSTER_KEYFRAMES.length - 1; i += 1) {
    const a = POSTER_KEYFRAMES[i];
    const b = POSTER_KEYFRAMES[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const u = (t - a[0]) / Math.max(0.001, b[0] - a[0]);
      return [
        t,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        a[3] + (b[3] - a[3]) * u,
        a[4] + (b[4] - a[4]) * u,
        a[5] + (b[5] - a[5]) * u,
        a[6] + (b[6] - a[6]) * u,
      ] as const;
    }
  }
  return POSTER_KEYFRAMES[POSTER_KEYFRAMES.length - 1];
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posterBtnRef = useRef<HTMLButtonElement | null>(null);
  const posterBadgeRef = useRef<HTMLSpanElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const timerRef = useRef<number | null>(null);
  const shardsRef = useRef<DebrisShard[]>([]);
  const triggeredStepsRef = useRef<Set<number>>(new Set());

  // Compute exact top edge of the lower-left text line in the 1440x240 CurvedLoop coordinate space
  const amp = Math.max(-220, Math.min(220, curveAmount * 0.38));
  const yLeft = VIEWBOX_HEIGHT * 0.5 + Math.min(72, Math.abs(amp) * 1.15);
  const baseTextTopPct = ((yLeft - fontSize * 0.72) / VIEWBOX_HEIGHT) * 100;
  const stopLeftPct = (STOP_X / VIEWBOX_WIDTH) * 100;
  const startLeftPct = (START_X / VIEWBOX_WIDTH) * 100;

  const spawnTextBreakShards = useCallback((logicalX: number, bendDepth: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const originX = (logicalX / VIEWBOX_WIDTH) * rect.width;
    const originY = ((yLeft + bendDepth) / VIEWBOX_HEIGHT) * rect.height;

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
  }, [bendStateRef, yLeft]);

  const startCycle = useCallback(() => {
    const actor = actorRef.current;
    const videoWrap = videoWrapRef.current;
    const video = videoRef.current;
    if (!actor || !videoWrap || !video || videoError) return;

    tlRef.current?.kill();
    triggeredStepsRef.current.clear();
    if (posterVisibleRef.current) {
      posterVisibleRef.current = false;
      setPosterVisible(false);
    }

    video.currentTime = 0.25;
    void video.play().catch(() => {});

    bendStateRef.current.x = START_X;
    bendStateRef.current.depth = 0;
    bendStateRef.current.joltY = 0;
    bendStateRef.current.crackEndX = 0;

    const tl = gsap.timeline();
    tl.set(actor, { left: `${startLeftPct}%`, top: `${baseTextTopPct}%`, opacity: 0 })
      .set(videoWrap, { yPercent: -76 })
      .to(actor, {
        opacity: 1,
        duration: 0.35,
        ease: 'power1.out',
      })
      .to(
        actor,
        {
          left: `${stopLeftPct}%`,
          duration: 4.4,
          ease: 'power2.out',
        },
        0,
      )
      // Bend text line gradually in lockstep with his walk, then dip deeper when he sits
      .to(
        bendStateRef.current,
        {
          x: STOP_X,
          crackEndX: STOP_X + 24,
          depth: 10,
          duration: 4.4,
          ease: 'power2.out',
        },
        0,
      )
      .to(
        bendStateRef.current,
        {
          depth: 20,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        4.0,
      )
      .to(
        videoWrap,
        {
          yPercent: -71,
          duration: 0.6,
          ease: 'power2.inOut',
        },
        4.0,
      );

    tlRef.current = tl;
  }, [baseTextTopPct, bendStateRef, startLeftPct, stopLeftPct, videoError]);

  // Wait 3 seconds after website start/refresh, then start the character walk
  useEffect(() => {
    const actor = actorRef.current;
    const videoWrap = videoWrapRef.current;
    const video = videoRef.current;
    if (!actor || !videoWrap || !video || videoError) return;

    if (prefersReducedMotion) {
      gsap.set(actor, { left: `${stopLeftPct}%`, top: `${baseTextTopPct}%`, opacity: 1 });
      gsap.set(videoWrap, { yPercent: -71 });
      bendStateRef.current.x = STOP_X;
      bendStateRef.current.depth = 16;
      video.currentTime = 5.5;
      video.pause();
      return;
    }

    gsap.set(actor, { left: `${startLeftPct}%`, top: `${baseTextTopPct}%`, opacity: 0 });
    gsap.set(videoWrap, { yPercent: -76 });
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
  }, [baseTextTopPct, bendStateRef, prefersReducedMotion, startCycle, startLeftPct, stopLeftPct, videoError]);

  // Footstep shard emitter + gravity physics + character riding the downward bend
  useEffect(() => {
    if (prefersReducedMotion || videoError) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const actor = actorRef.current;
    if (!canvas || !video || !actor) return;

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

      if (!video.paused && video.readyState >= 2) {
        FOOTSTEP_TIMES.forEach((tStep, idx) => {
          if (!triggeredStepsRef.current.has(idx) && video.currentTime >= tStep && video.currentTime < 5.0) {
            triggeredStepsRef.current.add(idx);
            spawnTextBreakShards(b.x, b.depth);
          }
        });
      }

      const tVid = video.currentTime;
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
        const [, cx, cy, wPct, hPct, rotDeg, skewYDeg] = getPosterPose(tVid);
        const btn = posterBtnRef.current;
        btn.style.left = `${cx.toFixed(2)}%`;
        btn.style.top = `${cy.toFixed(2)}%`;
        btn.style.width = `${wPct.toFixed(2)}%`;
        btn.style.height = `${hPct.toFixed(2)}%`;
        btn.style.transform = `translate(-50%, -50%) rotate(${rotDeg.toFixed(2)}deg) skewY(${skewYDeg.toFixed(2)}deg)`;

        if (posterBadgeRef.current) {
          const fadeIn = Math.min(1, Math.max(0, (tVid - 10.95) / 0.22));
          const fadeOut = Math.min(1, Math.max(0, (15.46 - tVid) / 0.2));
          posterBadgeRef.current.style.opacity = `${Math.min(fadeIn, fadeOut).toFixed(2)}`;
        }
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
  }, [baseTextTopPct, bendStateRef, prefersReducedMotion, spawnTextBreakShards, videoError]);

  const handleVideoEnded = () => {
    if (prefersReducedMotion || videoError) return;
    if (posterVisibleRef.current) {
      posterVisibleRef.current = false;
      setPosterVisible(false);
    }
    const actor = actorRef.current;

    if (actor) {
      gsap.to(actor, {
        opacity: 0,
        duration: 0.35,
        ease: 'power1.in',
      });
    }
    bendStateRef.current.crackEndX = 0;
    gsap.to(bendStateRef.current, {
      depth: 0,
      joltY: 0,
      duration: 0.35,
      ease: 'power2.out',
    });

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      startCycle();
    }, LOOP_PAUSE_MS);
  };

  useLayoutEffect(() => {
    if (!posterVisible || !posterBtnRef.current || !videoRef.current) return;
    const tVid = videoRef.current.currentTime;
    const [, cx, cy, wPct, hPct, rotDeg, skewYDeg] = getPosterPose(tVid);
    const btn = posterBtnRef.current;
    btn.style.left = `${cx.toFixed(2)}%`;
    btn.style.top = `${cy.toFixed(2)}%`;
    btn.style.width = `${wPct.toFixed(2)}%`;
    btn.style.height = `${hPct.toFixed(2)}%`;
    btn.style.transform = `translate(-50%, -50%) rotate(${rotDeg.toFixed(2)}deg) skewY(${skewYDeg.toFixed(2)}deg)`;
  }, [posterVisible]);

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
          className="relative w-24 sm:w-52 md:w-72 lg:w-80"
        >
          {/* Contact shadow centered under the character's boots on top of the text */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[73%] left-1/2 h-1.5 w-8 -translate-x-1/2 rounded-full bg-black/65 blur-[3px] sm:h-2 sm:w-14 sm:blur-[4px] md:w-16"
          />
          <video
            ref={videoRef}
            src="/videos/hero-doom-alpha.webm"
            muted
            playsInline
            preload="auto"
            onEnded={handleVideoEnded}
            onError={() => setVideoError(true)}
            className="relative z-10 h-auto w-full object-contain drop-shadow-[0_6px_14px_rgba(4,252,157,0.28)]"
          />

          {posterVisible && (
            <button
              ref={posterBtnRef}
              type="button"
              onClick={openPosterModal}
              aria-label="Open DePATHON poster full screen"
              style={{
                left: '38.59%',
                top: '45.57%',
                width: '2.30%',
                height: '37.79%',
                transform: 'translate(-50%, -50%)',
              }}
              className="pointer-events-auto group absolute z-20 cursor-pointer overflow-visible rounded-[2px] border-0 bg-transparent p-0 focus:outline-none"
            >
              <img
                src="/images/depathon-poster.jpg"
                alt="DePATHON Hackathon Poster"
                className="h-full w-full rounded-[2px] object-fill shadow-[0_0_12px_rgba(4,252,157,0.35)] transition-transform duration-200 group-hover:scale-[1.03]"
              />
              {/* Click Me popup badge */}
              <span
                ref={posterBadgeRef}
                className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#04FC9D]/75 bg-[#05140d]/95 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-[#04FC9D] uppercase shadow-[0_0_14px_rgba(4,252,157,0.45)] animate-bounce sm:-top-6 sm:px-2 sm:text-[10px]"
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
