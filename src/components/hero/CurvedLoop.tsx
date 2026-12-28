import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import './CurvedLoop.css';

export type CurvedLoopShape = 'wave' | 'arc' | 'smile' | 'left-drop';
export type CurvedLoopDirection = 'left' | 'right';

export interface CurvedLoopBendState {
  x: number;
  depth: number;
  joltY: number;
  crackEndX: number;
}

export interface CurvedLoopProps {
  marqueeText: string;
  shape?: CurvedLoopShape;
  speed?: number;
  curveAmount?: number;
  direction?: CurvedLoopDirection;
  fontSize?: number;
  fontWeight?: number | string;
  letterSpacing?: number;
  separator?: string;
  separatorColor?: string;
  outline?: boolean;
  scrollBoost?: number;
  edgeFade?: number;
  interactive?: boolean;
  pauseOnHover?: boolean;
  color?: string;
  className?: string;
  bendStateRef?: MutableRefObject<CurvedLoopBendState>;
}

const VIEWBOX_WIDTH = 1440;
const VIEWBOX_HEIGHT = 240;

function easeInOutExpoSoft(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const raw =
    t < 0.5
      ? Math.pow(2, 12 * t - 6) / 2
      : (2 - Math.pow(2, -12 * t + 6)) / 2;
  const minVal = Math.pow(2, -6) / 2;
  return (raw - minVal) / (1 - 2 * minVal);
}

function buildPathD(
  shape: CurvedLoopShape,
  curveAmount: number,
  bendX = 285,
  bendDepth = 0,
  bendJoltY = 0,
): string {
  const midY = VIEWBOX_HEIGHT * 0.5;
  const amp = Math.max(-220, Math.min(220, curveAmount * 0.38));

  if (shape === 'arc') {
    return `M -120 ${midY + amp * 0.45} Q ${VIEWBOX_WIDTH * 0.5} ${midY - amp * 1.15} ${VIEWBOX_WIDTH + 120} ${midY + amp * 0.45}`;
  }

  if (shape === 'smile') {
    return `M -120 ${midY - amp * 0.45} Q ${VIEWBOX_WIDTH * 0.5} ${midY + amp * 1.15} ${VIEWBOX_WIDTH + 120} ${midY - amp * 0.45}`;
  }

  if (shape === 'left-drop') {
    const yTop = midY - Math.min(34, Math.abs(amp) * 0.45);
    const yLeft = midY + Math.min(72, Math.abs(amp) * 1.15);
    const xStart = 200;
    const xEnd = 560;
    const hasBend = Math.abs(bendDepth) > 0.05 || Math.abs(bendJoltY) > 0.05;

    if (!hasBend) {
      const steps = 28;
      const parts: string[] = [`M -140 ${yLeft}`, `L ${xStart} ${yLeft}`];
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        const x = xStart + (xEnd - xStart) * t;
        const y = yLeft + (yTop - yLeft) * easeInOutExpoSoft(t);
        parts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      parts.push(`L ${VIEWBOX_WIDTH + 140} ${yTop}`);
      return parts.join(' ');
    }

    // Sample left + curve + settle zone with localized downward bend under character
    const parts: string[] = [];
    const sampleMin = -140;
    const sampleMax = 740;
    const stepPx = 16;
    for (let x = sampleMin; x <= sampleMax; x += stepPx) {
      let baseY = yTop;
      if (x <= xStart) {
        baseY = yLeft;
      } else if (x < xEnd) {
        const t = (x - xStart) / (xEnd - xStart);
        baseY = yLeft + (yTop - yLeft) * easeInOutExpoSoft(t);
      }
      const dx = x - bendX;
      const sag = bendDepth * Math.exp(-(dx * dx) / (92 * 92));
      const jolt = bendJoltY * Math.exp(-(dx * dx) / (72 * 72));
      const y = baseY + sag + jolt;
      parts.push(`${x === sampleMin ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    parts.push(`L ${VIEWBOX_WIDTH + 140} ${yTop}`);
    return parts.join(' ');
  }

  // Smooth continuous S-wave
  return `M -140 ${midY} C ${VIEWBOX_WIDTH * 0.22} ${midY - amp}, ${VIEWBOX_WIDTH * 0.42} ${midY - amp}, ${VIEWBOX_WIDTH * 0.5} ${midY} C ${VIEWBOX_WIDTH * 0.58} ${midY + amp}, ${VIEWBOX_WIDTH * 0.78} ${midY + amp}, ${VIEWBOX_WIDTH + 140} ${midY}`;
}

export function CurvedLoop({
  marqueeText,
  shape = 'wave',
  speed = 1.3,
  curveAmount = 260,
  direction = 'left',
  fontSize = 64,
  fontWeight = 700,
  letterSpacing = 2,
  separator = '✦',
  separatorColor = '#04FC9D',
  outline = false,
  scrollBoost = 0,
  edgeFade = 0.3,
  interactive = false,
  pauseOnHover = false,
  color = '#DBD8CC',
  className = '',
  bendStateRef,
}: CurvedLoopProps) {
  const uid = useId().replace(/:/g, '');
  const pathId = `dp-curved-path-${uid}`;
  const maskId = `dp-curved-mask-${uid}`;
  const crackMaskId = `dp-crack-mask-${uid}`;
  const crackPatternId = `dp-crack-pattern-${uid}`;
  const crackRimPatternId = `dp-crack-rim-pattern-${uid}`;
  const crackRimClipId = `dp-crack-rim-clip-${uid}`;
  const gradId = `dp-curved-grad-${uid}`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const crackZoneRef = useRef<SVGRectElement | null>(null);
  const crackRimZoneRef = useRef<SVGRectElement | null>(null);
  const measureRef = useRef<SVGTextElement | null>(null);
  const textPathRef = useRef<SVGTextPathElement | null>(null);
  const bgTextPathRef = useRef<SVGTextPathElement | null>(null);
  const rimTextPathRef = useRef<SVGTextPathElement | null>(null);
  const lastBendKeyRef = useRef<string>('');

  const [segmentWidth, setSegmentWidth] = useState<number>(600);
  const isVisibleRef = useRef<boolean>(true);
  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const lastPointerXRef = useRef<number>(0);
  const offsetRef = useRef<number>(0);
  const scrollBoostVelRef = useRef<number>(0);
  const lastScrollYRef = useRef<number>(
    typeof window !== 'undefined' ? window.scrollY : 0,
  );

  const cleanUnit = useMemo(() => {
    const trimmed = marqueeText.trim();
    if (!trimmed) return '';
    return separator ? `${trimmed} ${separator} ` : `${trimmed} `;
  }, [marqueeText, separator]);

  const pathD = useMemo(
    () => buildPathD(shape, curveAmount),
    [shape, curveAmount],
  );

  const repeatCount = useMemo(() => {
    const minSpan = VIEWBOX_WIDTH + 600;
    return Math.max(4, Math.ceil(minSpan / Math.max(120, segmentWidth)) + 2);
  }, [segmentWidth]);

  const unitParts = useMemo(() => {
    if (!separator || !cleanUnit.includes(separator)) {
      return [cleanUnit];
    }
    const tokens = cleanUnit.split(separator);
    const out: string[] = [];
    tokens.forEach((tok, idx) => {
      if (tok) out.push(tok);
      if (idx < tokens.length - 1) out.push(separator);
    });
    return out;
  }, [cleanUnit, separator]);

  // Measure single unit length once text/font props change
  useEffect(() => {
    const measureEl = measureRef.current;
    if (!measureEl) return;
    const width = measureEl.getComputedTextLength();
    if (width > 10) {
      setSegmentWidth(width);
    }
  }, [cleanUnit, fontSize, fontWeight, letterSpacing]);

  // Track visibility so rAF pauses when offscreen
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Optional scroll velocity boost
  useEffect(() => {
    if (!scrollBoost) return;
    const onScroll = () => {
      const nextY = window.scrollY;
      const delta = Math.abs(nextY - lastScrollYRef.current);
      lastScrollYRef.current = nextY;
      scrollBoostVelRef.current = Math.min(8, delta * 0.04 * scrollBoost);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollBoost]);

  // Direct DOM rAF loop updating startOffset with zero React re-renders
  useEffect(() => {
    const textPath = textPathRef.current;
    if (!textPath || segmentWidth <= 0) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      textPath.setAttribute('startOffset', '0px');
      bgTextPathRef.current?.setAttribute('startOffset', '0px');
      rimTextPathRef.current?.setAttribute('startOffset', '0px');
      return;
    }

    let rafId = 0;
    const dirSign = direction === 'right' ? 1 : -1;

    const tick = () => {
      if (isVisibleRef.current && !(pauseOnHover && isHoveredRef.current) && !isDraggingRef.current) {
        const boost = scrollBoostVelRef.current;
        scrollBoostVelRef.current *= 0.92;
        const step = (speed + boost) * dirSign;
        let next = offsetRef.current + step;

        if (next <= -segmentWidth) {
          next += segmentWidth;
        } else if (next >= 0) {
          next -= segmentWidth;
        }

        offsetRef.current = next;
        const offsetPx = `${next.toFixed(2)}px`;
        textPath.setAttribute('startOffset', offsetPx);
        bgTextPathRef.current?.setAttribute('startOffset', offsetPx);
        rimTextPathRef.current?.setAttribute('startOffset', offsetPx);
      }

      if (bendStateRef?.current && pathRef.current) {
        const b = bendStateRef.current;
        const key = `${b.x.toFixed(1)}:${b.depth.toFixed(2)}:${b.joltY.toFixed(2)}:${b.crackEndX.toFixed(1)}`;
        if (key !== lastBendKeyRef.current) {
          lastBendKeyRef.current = key;
          pathRef.current.setAttribute(
            'd',
            buildPathD(shape, curveAmount, b.x, b.depth, b.joltY),
          );
          const zoneW = b.crackEndX > 0 ? 110 : 0;
          const zoneX = Math.max(-20, b.x - zoneW / 2);
          if (crackZoneRef.current) {
            crackZoneRef.current.setAttribute('x', `${zoneX.toFixed(1)}`);
            crackZoneRef.current.setAttribute('width', `${zoneW.toFixed(1)}`);
          }
          if (crackRimZoneRef.current) {
            crackRimZoneRef.current.setAttribute('x', `${zoneX.toFixed(1)}`);
            crackRimZoneRef.current.setAttribute('width', `${zoneW.toFixed(1)}`);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [direction, pauseOnHover, segmentWidth, speed, shape, curveAmount, bendStateRef]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    isDraggingRef.current = true;
    lastPointerXRef.current = e.clientX;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || !isDraggingRef.current || !textPathRef.current) return;
    const dx = e.clientX - lastPointerXRef.current;
    lastPointerXRef.current = e.clientX;
    let next = offsetRef.current + dx;
    if (next <= -segmentWidth) next += segmentWidth;
    if (next >= 0) next -= segmentWidth;
    offsetRef.current = next;
    const offsetPx = `${next.toFixed(2)}px`;
    textPathRef.current.setAttribute('startOffset', offsetPx);
    bgTextPathRef.current?.setAttribute('startOffset', offsetPx);
    rimTextPathRef.current?.setAttribute('startOffset', offsetPx);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const fadeStop = Math.max(0.01, Math.min(0.45, edgeFade));

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        isDraggingRef.current = false;
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`depathon-curved-loop ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        className="depathon-curved-loop__svg"
        aria-hidden="true"
      >
        <defs>
          <path ref={pathRef} id={pathId} d={pathD} fill="none" />
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="black" />
            <stop offset={`${fadeStop * 100}%`} stopColor="white" />
            <stop offset={`${(1 - fadeStop) * 100}%`} stopColor="white" />
            <stop offset="100%" stopColor="black" />
          </linearGradient>
          <mask id={maskId}>
            <rect width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill={`url(#${gradId})`} />
          </mask>
          {/* Exact CRACK reference: wide black shatter chasms + spiderweb fractures */}
          <pattern
            id={crackPatternId}
            width="64"
            height="52"
            patternUnits="userSpaceOnUse"
          >
            <rect width="64" height="52" fill="white" />
            <g fill="black">
              {/* Chunky V-shaped shatter chasms */}
              <polygon points="10,0 18,0 13,15 6,24 11,11" />
              <polygon points="34,0 44,0 38,14 48,22 33,18 24,25 31,12" />
              <polygon points="54,28 64,22 64,31 53,36 44,46 49,33" />
              <polygon points="0,34 11,30 19,40 14,52 8,52 12,41 0,39" />
            </g>
            <g
              fill="none"
              stroke="black"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M 13 15 L 24 25 L 18 39 L 25 52" strokeWidth="2.4" />
              <path d="M 38 14 L 54 11 L 64 16" strokeWidth="2.1" />
              <path d="M 33 18 L 28 33 L 38 44 L 34 52" strokeWidth="2.0" />
              <path d="M 19 40 L 31 37 L 44 46" strokeWidth="1.8" />
              <path d="M 48 22 L 56 29" strokeWidth="1.9" />
            </g>
          </pattern>

          {/* Bright white inner fracture rim + fine spiderweb hairlines on the stone letter face */}
          <pattern
            id={crackRimPatternId}
            width="64"
            height="52"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="#FFFFFF"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Crisp white rims outlining the shatter chasms */}
              <path d="M 9 0 L 10 11 L 5 24 L 14 15 L 19 0" strokeOpacity="0.92" strokeWidth="1.2" />
              <path d="M 33 0 L 30 12 L 23 25 L 33 19 L 49 23 L 39 14 L 45 0" strokeOpacity="0.92" strokeWidth="1.2" />
              <path d="M 64 21 L 53 27 L 48 33 L 43 46 L 54 36 L 64 32" strokeOpacity="0.9" strokeWidth="1.2" />
              <path d="M 0 33 L 12 29 L 20 40 L 15 52" strokeOpacity="0.9" strokeWidth="1.2" />
              {/* Fine spiderweb stone hairlines */}
              <path d="M 4 8 L 22 14 L 32 6 L 50 18 L 60 8" strokeOpacity="0.45" strokeWidth="0.7" />
              <path d="M 20 26 L 42 30 L 58 44" strokeOpacity="0.42" strokeWidth="0.65" />
              <path d="M 26 4 L 20 18 L 6 28 L 26 46" strokeOpacity="0.38" strokeWidth="0.6" />
              <path d="M 46 2 L 42 28 L 26 48" strokeOpacity="0.38" strokeWidth="0.6" />
            </g>
          </pattern>

          <clipPath id={crackRimClipId}>
            <rect
              ref={crackRimZoneRef}
              x="0"
              y="0"
              width="0"
              height={VIEWBOX_HEIGHT}
            />
          </clipPath>

          <mask id={crackMaskId}>
            <rect width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill="white" />
            <rect
              ref={crackZoneRef}
              x="0"
              y="0"
              width="0"
              height={VIEWBOX_HEIGHT}
              fill={`url(#${crackPatternId})`}
            />
          </mask>
        </defs>

        {/* Hidden single-unit measurement text */}
        <text
          ref={measureRef}
          x="-9999"
          y="-9999"
          opacity="0"
          style={{
            fontSize: `${fontSize}px`,
            fontWeight,
            letterSpacing: `${letterSpacing}px`,
          }}
        >
          {cleanUnit}
        </text>

        <g mask={edgeFade > 0 ? `url(#${maskId})` : undefined}>
          {/* Solid black backing layer so every carved crack fissure & pit fills with black */}
          {bendStateRef && (
            <text
              aria-hidden="true"
              className="depathon-curved-loop__text"
              fill="#050606"
              style={{
                fontSize: `${fontSize}px`,
                fontWeight,
                letterSpacing: `${letterSpacing}px`,
              }}
            >
              <textPath ref={bgTextPathRef} href={`#${pathId}`} startOffset="0px">
                {Array.from({ length: repeatCount }).map((_, repIdx) => (
                  <Fragment key={repIdx}>
                    {unitParts.map((part, partIdx) => (
                      <tspan key={`${repIdx}-${partIdx}`}>{part}</tspan>
                    ))}
                  </Fragment>
                ))}
              </textPath>
            </text>
          )}
          <g mask={bendStateRef ? `url(#${crackMaskId})` : undefined}>
            <text
              className="depathon-curved-loop__text"
              fill={outline ? 'none' : color}
              stroke={outline ? color : 'none'}
              strokeWidth={outline ? 1.5 : 0}
              style={{
                fontSize: `${fontSize}px`,
                fontWeight,
                letterSpacing: `${letterSpacing}px`,
              }}
            >
            <textPath ref={textPathRef} href={`#${pathId}`} startOffset="0px">
              {Array.from({ length: repeatCount }).map((_, repIdx) => (
                <Fragment key={repIdx}>
                  {unitParts.map((part, partIdx) =>
                    part === separator ? (
                      <tspan
                        key={`${repIdx}-${partIdx}`}
                        fill={separatorColor}
                        className="depathon-curved-loop__separator"
                      >
                        {part}
                      </tspan>
                    ) : (
                      <tspan key={`${repIdx}-${partIdx}`}>{part}</tspan>
                    ),
                  )}
                </Fragment>
              ))}
            </textPath>
          </text>
          </g>
          {/* White fracture rim + spiderweb hairlines strictly inside the 110px cracked text zone */}
          {bendStateRef && (
            <g clipPath={`url(#${crackRimClipId})`}>
              <text
                aria-hidden="true"
                className="depathon-curved-loop__text"
                fill={`url(#${crackRimPatternId})`}
                style={{
                  fontSize: `${fontSize}px`,
                  fontWeight,
                  letterSpacing: `${letterSpacing}px`,
                }}
              >
                <textPath ref={rimTextPathRef} href={`#${pathId}`} startOffset="0px">
                  {Array.from({ length: repeatCount }).map((_, repIdx) => (
                    <Fragment key={repIdx}>
                      {unitParts.map((part, partIdx) => (
                        <tspan key={`${repIdx}-${partIdx}`}>{part}</tspan>
                      ))}
                    </Fragment>
                  ))}
                </textPath>
              </text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
