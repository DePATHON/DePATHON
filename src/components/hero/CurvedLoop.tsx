import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import './CurvedLoop.css';

export type CurvedLoopShape = 'wave' | 'arc' | 'smile' | 'left-drop';
export type CurvedLoopDirection = 'left' | 'right';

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
}

const VIEWBOX_WIDTH = 1440;
const VIEWBOX_HEIGHT = 240;

function buildPathD(shape: CurvedLoopShape, curveAmount: number): string {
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
    return `M -140 ${yLeft} C ${VIEWBOX_WIDTH * 0.14} ${yLeft}, ${VIEWBOX_WIDTH * 0.28} ${yTop}, ${VIEWBOX_WIDTH * 0.44} ${yTop} L ${VIEWBOX_WIDTH + 140} ${yTop}`;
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
}: CurvedLoopProps) {
  const uid = useId().replace(/:/g, '');
  const pathId = `dp-curved-path-${uid}`;
  const maskId = `dp-curved-mask-${uid}`;
  const gradId = `dp-curved-grad-${uid}`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<SVGTextElement | null>(null);
  const textPathRef = useRef<SVGTextPathElement | null>(null);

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
        textPath.setAttribute('startOffset', `${next.toFixed(2)}px`);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [direction, pauseOnHover, segmentWidth, speed]);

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
    textPathRef.current.setAttribute('startOffset', `${next.toFixed(2)}px`);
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
          <path id={pathId} d={pathD} fill="none" />
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="black" />
            <stop offset={`${fadeStop * 100}%`} stopColor="white" />
            <stop offset={`${(1 - fadeStop) * 100}%`} stopColor="white" />
            <stop offset="100%" stopColor="black" />
          </linearGradient>
          <mask id={maskId}>
            <rect width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill={`url(#${gradId})`} />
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
      </svg>
    </div>
  );
}
