export type PosterKeyframeTuple = readonly [
  timeSec: number,
  cxPct: number,
  cyPct: number,
  widthPct: number,
  heightPct: number,
  rotateDeg: number,
  skewYDeg: number,
];

export interface PosterPoseOptions {
  readonly maxSteadyScale?: number;
}

export interface PosterPose {
  readonly time: number;
  readonly cxPct: number;
  readonly cyPct: number;
  readonly widthPct: number;
  readonly heightPct: number;
  readonly rotateDeg: number;
  readonly skewYDeg: number;
  readonly scale: number;
  readonly opacity: number;
  readonly glowIntensity: number;
  readonly badgeOpacity: number;
  readonly isSteadyHold: boolean;
}

export const POSTER_START_TIME = 10.9;
export const POSTER_END_TIME = 15.53;
export const POSTER_STEADY_START_TIME = 11.98;
export const POSTER_STEADY_END_TIME = 14.85;

const DEFAULT_PEAK_STEADY_SCALE = 1.42;
const STEADY_CX_SHIFT_PCT = 2.95;
const STEADY_CY_SHIFT_PCT = -1.15;
const STEADY_HEIGHT_ASPECT_ADJUST_PCT = 2.4;

/**
 * Pixel-measured poster tracking keyframes calibrated against the cleaned
 * 960x540@60fps `public/videos/hero-doom-alpha.webm` matte (`10.90s..15.53s`).
 * Tuple: [timeSec, cxPct, cyPct, widthPct, heightPct, rotateDeg, skewYDeg]
 */
export const POSTER_KEYFRAMES: readonly PosterKeyframeTuple[] = [
  // Reveal from Doom's right hand across his chest to his left hand
  [10.900, 38.65, 45.90, 1.60, 37.80, -0.80, 0.00],
  [10.933, 38.68, 45.75, 2.35, 38.40, -1.00, 0.40],
  [10.967, 39.00, 44.50, 4.90, 38.30, -1.40, 1.00],
  [11.033, 40.35, 44.25, 7.75, 37.60, -1.40, 0.50],
  [11.100, 42.20, 43.55, 10.95, 38.00, -0.80, -0.40],
  [11.200, 45.95, 42.45, 14.75, 38.95, -0.30, -0.90],
  [11.300, 49.05, 41.75, 16.00, 39.90, -0.40, -1.10],
  [11.400, 52.85, 40.60, 17.10, 41.90, -2.60, -0.60],
  [11.500, 57.30, 40.65, 17.90, 43.00, -5.80, 0.80],
  [11.600, 60.85, 40.80, 17.85, 42.90, -7.10, 1.30],
  [11.700, 63.70, 41.25, 17.45, 42.30, -7.80, 1.20],
  [11.800, 66.15, 41.95, 17.15, 41.60, -6.00, 0.90],
  [11.900, 68.10, 42.55, 16.90, 41.20, -2.90, 0.60],
  [11.980, 69.25, 43.05, 16.70, 41.00, -0.40, 0.10],
  // Steady grasp hold (smooth breathing sway, zero skew jitter)
  [12.200, 69.28, 43.30, 16.70, 41.30, 0.35, 0.00],
  [12.600, 69.20, 42.95, 16.70, 41.30, -0.15, 0.00],
  [13.000, 69.12, 42.60, 16.70, 41.30, -0.75, 0.15],
  [13.500, 69.12, 42.65, 16.70, 41.30, -0.75, 0.15],
  [14.000, 69.24, 42.95, 16.70, 41.30, -0.15, 0.00],
  [14.500, 69.28, 43.30, 16.70, 41.30, 0.35, 0.00],
  [14.850, 69.15, 43.20, 16.75, 41.20, 0.30, 0.30],
  // Retraction & fold back into Doom's hand
  [14.967, 68.15, 42.55, 17.25, 41.60, 3.20, -0.30],
  [15.033, 67.20, 41.70, 17.25, 41.60, 6.20, -1.60],
  [15.100, 66.15, 40.85, 16.60, 41.20, 9.40, -3.20],
  [15.200, 63.95, 40.00, 14.90, 40.60, 13.90, -4.60],
  [15.300, 61.75, 39.80, 12.40, 39.90, 14.80, -4.00],
  [15.367, 60.15, 40.20, 10.20, 39.30, 14.50, -3.20],
  [15.433, 58.30, 41.05, 7.20, 38.40, 14.50, -2.00],
  [15.500, 56.15, 43.75, 2.80, 34.70, 13.40, -0.80],
  [15.533, 55.10, 45.00, 1.00, 31.00, 13.50, 0.00],
];

function smoothstep(edge0: number, edge1: number, value: number): number {
  const span = Math.max(1e-6, edge1 - edge0);
  const u = Math.min(1, Math.max(0, (value - edge0) / span));
  return u * u * (3 - 2 * u);
}

function interpolateKeyframe(timeSec: number): PosterKeyframeTuple {
  const first = POSTER_KEYFRAMES[0];
  if (timeSec <= first[0]) return first;

  const last = POSTER_KEYFRAMES[POSTER_KEYFRAMES.length - 1];
  if (timeSec >= last[0]) return last;

  for (let i = 0; i < POSTER_KEYFRAMES.length - 1; i += 1) {
    const a = POSTER_KEYFRAMES[i];
    const b = POSTER_KEYFRAMES[i + 1];
    if (timeSec >= a[0] && timeSec <= b[0]) {
      const u = (timeSec - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return [
        timeSec,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        a[3] + (b[3] - a[3]) * u,
        a[4] + (b[4] - a[4]) * u,
        a[5] + (b[5] - a[5]) * u,
        a[6] + (b[6] - a[6]) * u,
      ];
    }
  }

  return last;
}

/**
 * Compute the interpolated poster pose, pop-forward display enhancement,
 * opacity, glow, and badge visibility at a given video timestamp (seconds).
 */
export function getPosterPose(
  timeSec: number,
  options?: PosterPoseOptions,
): PosterPose {
  const [, baseCx, baseCy, widthPct, baseHeight, rotateDeg, skewYDeg] =
    interpolateKeyframe(timeSec);

  const revealOpacity = smoothstep(10.89, 11.01, timeSec);
  const retractOpacity = 1 - smoothstep(15.41, POSTER_END_TIME, timeSec);
  const opacity =
    timeSec < POSTER_START_TIME || timeSec > POSTER_END_TIME
      ? 0
      : Math.min(revealOpacity, retractOpacity);

  const popIn = smoothstep(11.94, 12.24, timeSec);
  const popOut = 1 - smoothstep(14.56, 14.86, timeSec);
  const holdEase = Math.min(popIn, popOut);

  const peakScale = Math.max(1, options?.maxSteadyScale ?? DEFAULT_PEAK_STEADY_SCALE);
  const shiftRatio =
    (peakScale - 1) / Math.max(1e-6, DEFAULT_PEAK_STEADY_SCALE - 1);

  const scale = 1 + (peakScale - 1) * holdEase;
  const cxPct = baseCx + STEADY_CX_SHIFT_PCT * shiftRatio * holdEase;
  const cyPct = baseCy + STEADY_CY_SHIFT_PCT * shiftRatio * holdEase;
  const heightPct = baseHeight + STEADY_HEIGHT_ASPECT_ADJUST_PCT * holdEase;

  const glowIntensity = opacity * (0.25 + 0.75 * holdEase);
  const badgeOpacity =
    opacity *
    Math.min(
      smoothstep(11.86, 12.06, timeSec),
      1 - smoothstep(14.68, 14.9, timeSec),
    );

  const isSteadyHold =
    timeSec >= POSTER_STEADY_START_TIME && timeSec <= POSTER_STEADY_END_TIME;

  return {
    time: timeSec,
    cxPct,
    cyPct,
    widthPct,
    heightPct,
    rotateDeg,
    skewYDeg,
    scale,
    opacity,
    glowIntensity,
    badgeOpacity,
    isSteadyHold,
  };
}
