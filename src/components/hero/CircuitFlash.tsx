import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

type CircuitFlashShape = 'rect' | 'square' | 'dot' | 'diamond';

interface CircuitFlashHandle {
  replay: () => void;
  flash: (x?: number, y?: number) => void;
}

interface CircuitFlashProps {
  colors?: [string, string];
  backgroundColor?: string;
  shape?: CircuitFlashShape;
  cellSize?: number;
  cellAspect?: number;
  coverage?: number;
  scale?: number;
  drift?: number;
  brightness?: number;
  twinkle?: number;
  signals?: number;
  traceLength?: number;
  points?: number;
  labels?: number;
  rays?: number;
  target?: [number, number];
  focus?: number;
  regions?: boolean;
  status?: boolean;
  grid?: number;
  glow?: number;
  grain?: number;
  speed?: number;
  seed?: number;
  interactive?: boolean;
  intro?: boolean;
  paused?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type { CircuitFlashHandle, CircuitFlashProps, CircuitFlashShape };

interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface ResolvedPalette {
  isTransparentBg: boolean;
  isInkMode: boolean;
  primaryCss: string;
  accentCss: string;
  coreCss: string;
  accentCoreCss: string;
  hudTextCss: string;
}

interface TrackedPoint {
  col: number;
  row: number;
  x: number;
  y: number;
  cluster: 0 | 1;
  unlockThreshold: number;
  lockProgress: number;
  focusAmount: number;
  labelText: string;
}

interface SignalRunner {
  active: boolean;
  row: number;
  col: number;
  dir: 1 | -1;
  speed: number;
  length: number;
  intensity: number;
}

interface PulseWave {
  active: boolean;
  originX: number;
  originY: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
  isIntro: boolean;
  isAccent: boolean;
}

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface FieldBuffers {
  width: number;
  height: number;
  dpr: number;
  cellW: number;
  cellH: number;
  cols: number;
  rows: number;
  offsetX: number;
  offsetY: number;
  cellPhase: Float32Array;
  cellActive: Float32Array;
  cellTwinkle: Float32Array;
  cellSignal: Float32Array;
  cellSignalHead: Uint8Array;
  points: TrackedPoint[];
  signals: SignalRunner[];
  waves: PulseWave[];
  labelRects: RectBox[];
  lastNoiseTime: number;
  lastCoverage: number;
  lastScale: number;
  baseBoxSize: number;
}

interface LiveConfig {
  palette: ResolvedPalette;
  shape: CircuitFlashShape;
  cellSize: number;
  cellAspect: number;
  coverage: number;
  scale: number;
  drift: number;
  brightness: number;
  twinkle: number;
  signals: number;
  traceLength: number;
  points: number;
  labels: number;
  rays: number;
  target: [number, number];
  focus: number;
  regions: boolean;
  status: boolean;
  grid: number;
  glow: number;
  grain: number;
  speed: number;
  seed: number;
  interactive: boolean;
  intro: boolean;
  paused: boolean;
}

const DEFAULT_COLORS: [string, string] = ['#96E4CB', '#88E7EA'];
const DEFAULT_TARGET: [number, number] = [0.62, 0.44];
const REF_FRAME_AREA = 1280 * 720;
const MAX_SIGNALS = 56;
const MAX_WAVES = 8;
const BUCKET_ALPHA_STEPS = [0.22, 0.46, 0.72, 1.0] as const;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function finiteOr(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}

function hash2D(ix: number, iy: number, seed: number): number {
  let h =
    (Math.imul(ix, 374761393) +
      Math.imul(iy, 668265263) +
      Math.imul(seed | 0, 1442695041)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function valueNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const n00 = hash2D(ix, iy, seed);
  const n10 = hash2D(ix + 1, iy, seed);
  const n01 = hash2D(ix, iy + 1, seed);
  const n11 = hash2D(ix + 1, iy + 1, seed);

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return nx0 + (nx1 - nx0) * uy;
}

function fbmNoise2D(x: number, y: number, seed: number): number {
  const n1 = valueNoise2D(x, y, seed);
  const n2 = valueNoise2D(x * 2.07 + 13.7, y * 2.07 - 7.3, seed + 101);
  return n1 * 0.68 + n2 * 0.32;
}

function parseColor(input: string, fallback: RgbColor): RgbColor {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed || trimmed === 'transparent' || trimmed === 'none') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b) && !Number.isNaN(a)) {
        return { r, g, b, a };
      }
    } else if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b) && !Number.isNaN(a)) {
        return { r, g, b, a };
      }
    }
    return fallback;
  }

  const rgbMatch = trimmed.match(/^rgba?\(([^)]+)\)$/);
  if (rgbMatch) {
    const raw = rgbMatch[1].replace(/\//g, ' ').replace(/,/g, ' ');
    const parts = raw.trim().split(/\s+/);
    if (parts.length >= 3) {
      const r = clamp(Math.round(parseFloat(parts[0])), 0, 255);
      const g = clamp(Math.round(parseFloat(parts[1])), 0, 255);
      const b = clamp(Math.round(parseFloat(parts[2])), 0, 255);
      const a = parts.length >= 4 ? clamp(parseFloat(parts[3]), 0, 1) : 1;
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b) && !Number.isNaN(a)) {
        return { r, g, b, a };
      }
    }
  }

  return fallback;
}

function mixRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  const k = clamp(t, 0, 1);
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
    a: 1,
  };
}

function toRgbCss(c: RgbColor): string {
  return `rgb(${c.r}, ${c.g}, ${c.b})`;
}

function relativeLuminance(c: RgbColor): number {
  return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
}

function resolvePalette(colors: [string, string], backgroundColor: string): ResolvedPalette {
  const fallbackPrimary: RgbColor = { r: 150, g: 228, b: 203, a: 1 };
  const fallbackAccent: RgbColor = { r: 136, g: 231, b: 234, a: 1 };
  const primaryIn = parseColor(colors[0] ?? DEFAULT_COLORS[0], fallbackPrimary);
  const accentIn = parseColor(colors[1] ?? DEFAULT_COLORS[1], fallbackAccent);
  const bgIn = parseColor(backgroundColor, { r: 10, g: 10, b: 10, a: 1 });

  const isTransparentBg = bgIn.a < 0.05;
  const isInkMode = !isTransparentBg && relativeLuminance(bgIn) > 0.55;

  if (isInkMode) {
    const darkInk: RgbColor = { r: 14, g: 20, b: 18, a: 1 };
    const deepCore: RgbColor = { r: 5, g: 8, b: 7, a: 1 };
    return {
      isTransparentBg,
      isInkMode: true,
      primaryCss: toRgbCss(mixRgb(primaryIn, darkInk, 0.62)),
      accentCss: toRgbCss(mixRgb(accentIn, darkInk, 0.58)),
      coreCss: toRgbCss(mixRgb(primaryIn, deepCore, 0.72)),
      accentCoreCss: toRgbCss(mixRgb(accentIn, deepCore, 0.68)),
      hudTextCss: 'rgb(18, 24, 22)',
    };
  }

  const white: RgbColor = { r: 248, g: 252, b: 250, a: 1 };
  const hudLight: RgbColor = { r: 234, g: 242, b: 238, a: 1 };
  return {
    isTransparentBg,
    isInkMode: false,
    primaryCss: toRgbCss(primaryIn),
    accentCss: toRgbCss(accentIn),
    coreCss: toRgbCss(mixRgb(primaryIn, white, 0.42)),
    accentCoreCss: toRgbCss(mixRgb(accentIn, white, 0.34)),
    hudTextCss: toRgbCss(mixRgb(primaryIn, hudLight, 0.42)),
  };
}

function computePointCount(requested: number, width: number, height: number): number {
  if (requested <= 0 || width <= 0 || height <= 0) return 0;
  const area = width * height;
  const areaRatio = area / REF_FRAME_AREA;
  const maxByDensity = Math.max(2, Math.floor(area / 4500));
  const floorRatio = requested <= 12 ? 0.68 : 0.22;
  const scaled = requested * Math.max(areaRatio, floorRatio);
  const minTarget = requested >= 2 ? Math.min(requested, 3) : requested;
  return Math.min(maxByDensity, Math.max(minTarget, Math.round(scaled)));
}

function evalCellMask(
  col: number,
  row: number,
  cellW: number,
  cellH: number,
  driftTime: number,
  scale: number,
  coverage: number,
  seed: number,
): number {
  if (coverage <= 0.001) return 0;
  const regionPx = 148 * Math.max(0.2, scale);
  const nx = (col * cellW) / regionPx + driftTime * 0.08;
  const ny = (row * cellH) / regionPx + driftTime * 0.055;
  const fbm = fbmNoise2D(nx, ny, seed);
  const normalized = clamp((fbm - 0.22) / 0.56, 0, 1);

  if (coverage >= 0.999) {
    return 0.45 + 0.55 * normalized;
  }

  const threshold = 1 - clamp(coverage, 0, 1);
  return clamp((normalized - threshold) / 0.22, 0, 1);
}

function updateActiveMask(
  buffers: FieldBuffers,
  driftTime: number,
  scale: number,
  coverage: number,
  seed: number,
): void {
  const { cols, rows, cellW, cellH, cellActive } = buffers;
  let idx = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      cellActive[idx] = evalCellMask(c, r, cellW, cellH, driftTime, scale, coverage, seed);
      idx += 1;
    }
  }
  buffers.lastNoiseTime = driftTime;
  buffers.lastCoverage = coverage;
  buffers.lastScale = scale;
}

function createFieldBuffers(
  width: number,
  height: number,
  dpr: number,
  config: LiveConfig,
): FieldBuffers {
  const cellW = Math.max(4, finiteOr(config.cellSize, 9));
  const cellH = cellW * Math.max(0.4, finiteOr(config.cellAspect, 1.33));
  const cols = Math.max(1, Math.floor(width / cellW));
  const rows = Math.max(1, Math.floor(height / cellH));
  const offsetX = (width - cols * cellW) * 0.5;
  const offsetY = (height - rows * cellH) * 0.5;
  const totalCells = cols * rows;

  const cellPhase = new Float32Array(totalCells);
  const cellActive = new Float32Array(totalCells);
  const cellTwinkle = new Float32Array(totalCells);
  const cellSignal = new Float32Array(totalCells);
  const cellSignalHead = new Uint8Array(totalCells);

  const seedInt = Math.round(finiteOr(config.seed, 0));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      cellPhase[idx] = hash2D(c + 31, r + 97, seedInt + 17);
    }
  }

  const baseBoxSize = clamp(cellW * 1.65, 13, 28);
  const signals: SignalRunner[] = new Array<SignalRunner>(MAX_SIGNALS);
  for (let i = 0; i < MAX_SIGNALS; i += 1) {
    signals[i] = {
      active: false,
      row: 0,
      col: 0,
      dir: 1,
      speed: 14,
      length: 7,
      intensity: 1,
    };
  }

  const waves: PulseWave[] = new Array<PulseWave>(MAX_WAVES);
  for (let i = 0; i < MAX_WAVES; i += 1) {
    waves[i] = {
      active: false,
      originX: 0,
      originY: 0,
      radius: 0,
      maxRadius: 1,
      speed: 400,
      strength: 1,
      isIntro: false,
      isAccent: false,
    };
  }

  const buffers: FieldBuffers = {
    width,
    height,
    dpr,
    cellW,
    cellH,
    cols,
    rows,
    offsetX,
    offsetY,
    cellPhase,
    cellActive,
    cellTwinkle,
    cellSignal,
    cellSignalHead,
    points: [],
    signals,
    waves,
    labelRects: [],
    lastNoiseTime: -1,
    lastCoverage: -1,
    lastScale: -1,
    baseBoxSize,
  };

  updateActiveMask(buffers, 0, config.scale, config.coverage, seedInt);

  const pointCount = computePointCount(config.points, width, height);
  const rng = mulberry32(seedInt * 313 + 7919);
  const padX = Math.max(16, baseBoxSize * 1.1);
  const padY = Math.max(18, baseBoxSize * 1.1);
  const minCol = clamp(Math.ceil((padX - offsetX) / cellW), 0, cols - 1);
  const maxCol = clamp(Math.floor((width - padX - offsetX) / cellW), minCol, cols - 1);
  const minRow = clamp(Math.ceil((padY - offsetY) / cellH), 0, rows - 1);
  const maxRow = clamp(Math.floor((height - padY - offsetY) / cellH), minRow, rows - 1);

  const narrowTall = width < height * 0.78;
  const flipClusters = (Math.abs(seedInt) & 1) === 1;
  const c0x = narrowTall
    ? 0.42 + rng() * 0.16
    : (flipClusters ? 0.64 : 0.24) + rng() * 0.12;
  const c0y = narrowTall
    ? 0.26 + rng() * 0.12
    : 0.28 + rng() * 0.14;
  const c1x = narrowTall
    ? 0.42 + rng() * 0.16
    : (flipClusters ? 0.24 : 0.64) + rng() * 0.12;
  const c1y = narrowTall
    ? 0.64 + rng() * 0.14
    : 0.56 + rng() * 0.16;

  const targetX = clamp(config.target[0], 0, 1) * width;
  const targetY = clamp(config.target[1], 0, 1) * height;
  const maxDist = Math.max(1, Math.hypot(width, height));
  const minSeparationSq = Math.pow(Math.max(22, baseBoxSize * 1.8), 2);

  const pointsList: TrackedPoint[] = [];
  const spreadX = Math.max(cellW * 3, width * (narrowTall ? 0.28 : 0.2));
  const spreadY = Math.max(cellH * 3, height * (narrowTall ? 0.18 : 0.2));

  for (let i = 0; i < pointCount; i += 1) {
    const cluster: 0 | 1 = i % 2 === 0 ? 0 : 1;
    const centerX = (cluster === 0 ? c0x : c1x) * width;
    const centerY = (cluster === 0 ? c0y : c1y) * height;

    let chosenCol = clamp(Math.round((centerX - offsetX) / cellW), minCol, maxCol);
    let chosenRow = clamp(Math.round((centerY - offsetY) / cellH), minRow, maxRow);
    let bestScore = -1e9;

    for (let attempt = 0; attempt < 16; attempt += 1) {
      const gx = centerX + (rng() - 0.5) * 2 * spreadX;
      const gy = centerY + (rng() - 0.5) * 2 * spreadY;
      const candCol = clamp(Math.round((gx - offsetX - cellW * 0.5) / cellW), minCol, maxCol);
      const candRow = clamp(Math.round((gy - offsetY - cellH * 0.5) / cellH), minRow, maxRow);
      const cx = offsetX + (candCol + 0.5) * cellW;
      const cy = offsetY + (candRow + 0.5) * cellH;

      let tooClose = false;
      for (let j = 0; j < pointsList.length; j += 1) {
        const dx = cx - pointsList[j].x;
        const dy = cy - pointsList[j].y;
        if (dx * dx + dy * dy < minSeparationSq) {
          tooClose = true;
          break;
        }
      }

      const activeVal = cellActive[candRow * cols + candCol] ?? 0;
      const score = (tooClose ? -10 : 0) + activeVal * 2 + rng() * 0.45;
      if (score > bestScore) {
        bestScore = score;
        chosenCol = candCol;
        chosenRow = candRow;
      }
    }

    const px = offsetX + (chosenCol + 0.5) * cellW;
    const py = offsetY + (chosenRow + 0.5) * cellH;
    const distNorm = clamp(Math.hypot(px - targetX, py - targetY) / maxDist, 0, 1);

    pointsList.push({
      col: chosenCol,
      row: chosenRow,
      x: px,
      y: py,
      cluster,
      unlockThreshold: distNorm * 0.85 + (i / Math.max(1, pointCount)) * 0.15,
      lockProgress: config.intro && !config.paused ? 0 : 1,
      focusAmount: 0,
      labelText: `X:${String(Math.round(px)).padStart(3, '0')} Y:${String(Math.round(py)).padStart(3, '0')}`,
    });
  }

  buffers.points = pointsList;

  // Seed a subtle baseline of twinkles and 1-2 initial signals for rich first-frame/static appearance
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      if (cellActive[idx] > 0.35 && hash2D(c, r, seedInt + 503) > 0.965) {
        cellTwinkle[idx] = 0.45 + 0.45 * hash2D(c + 5, r + 9, seedInt + 613);
      }
    }
  }

  return buffers;
}

function spawnSignal(
  buffers: FieldBuffers,
  rng: () => number,
  traceLength: number,
  forcedRow?: number,
  forcedCol?: number,
  forcedDir?: 1 | -1,
): void {
  const { signals, cols, rows, cellActive } = buffers;
  let slot: SignalRunner | null = null;
  for (let i = 0; i < MAX_SIGNALS; i += 1) {
    if (!signals[i].active) {
      slot = signals[i];
      break;
    }
  }
  if (!slot) return;

  let row = forcedRow ?? Math.floor(rng() * rows);
  let col = forcedCol ?? -1;

  if (col < 0) {
    for (let tries = 0; tries < 5; tries += 1) {
      const testRow = Math.floor(rng() * rows);
      const testCol = Math.floor(rng() * cols);
      if (cellActive[testRow * cols + testCol] > 0.15 || tries === 4) {
        row = testRow;
        col = testCol;
        break;
      }
    }
  }

  row = clamp(row, 0, rows - 1);
  col = clamp(col, 0, cols - 1);
  const dir: 1 | -1 = forcedDir ?? (rng() > 0.5 ? 1 : -1);
  const lenBase = Math.max(1, Math.round(traceLength));

  slot.active = true;
  slot.row = row;
  slot.col = col;
  slot.dir = dir;
  slot.speed = (12 + rng() * 14) * (buffers.cellW > 12 ? 0.85 : 1);
  slot.length = Math.max(2, Math.round(lenBase * (0.7 + rng() * 0.6)));
  slot.intensity = 0.72 + rng() * 0.28;
}

function spawnWave(
  buffers: FieldBuffers,
  originX: number,
  originY: number,
  isIntro: boolean,
  isAccent: boolean,
  strength: number,
): void {
  const { waves, width, height } = buffers;
  let slot: PulseWave | null = null;
  for (let i = 0; i < MAX_WAVES; i += 1) {
    if (!waves[i].active) {
      slot = waves[i];
      break;
    }
  }
  if (!slot) {
    slot = waves[0];
  }

  const maxDist = Math.max(
    Math.hypot(originX, originY),
    Math.hypot(width - originX, originY),
    Math.hypot(originX, height - originY),
    Math.hypot(width - originX, height - originY),
  );

  slot.active = true;
  slot.originX = originX;
  slot.originY = originY;
  slot.radius = 0;
  slot.maxRadius = Math.max(60, maxDist * 1.05);
  slot.speed = isIntro ? Math.max(260, slot.maxRadius / 1.15) : Math.max(240, slot.maxRadius / 0.85);
  slot.strength = strength;
  slot.isIntro = isIntro;
  slot.isAccent = isAccent;
}

function rectsOverlap(a: RectBox, b: RectBox, pad: number): boolean {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  arm: number,
): void {
  const len = Math.min(arm, w * 0.42, h * 0.42);
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);
  // Top-right
  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);
  // Bottom-right
  ctx.moveTo(x + w, y + h - len);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - len, y + h);
  // Bottom-left
  ctx.moveTo(x + len, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + h - len);
  ctx.stroke();
}

function tryCandidate(
  lx: number,
  ly: number,
  textW: number,
  textH: number,
  width: number,
  height: number,
  occupied: RectBox[],
): RectBox | null {
  const margin = 8;
  if (width < textW + margin * 2 || height < textH + margin * 2) return null;
  const cx = clamp(lx, margin, width - textW - margin);
  const cy = clamp(ly, margin, height - textH - margin);
  const candidate: RectBox = { x: cx, y: cy, w: textW, h: textH };
  for (let i = 0; i < occupied.length; i += 1) {
    if (rectsOverlap(candidate, occupied[i], 3)) {
      return null;
    }
  }
  return candidate;
}

function drawLabelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  anchorCx: number,
  anchorCy: number,
  halfW: number,
  halfH: number,
  width: number,
  height: number,
  occupied: RectBox[],
  preferLeft: boolean,
  preferAbove: boolean,
  fontPx: number,
  palette: ResolvedPalette,
): boolean {
  const textW = ctx.measureText(text).width;
  const textH = fontPx + 2;

  const gaps = [5, 14, 26, 38];
  for (let g = 0; g < gaps.length; g += 1) {
    const gap = gaps[g];
    const rightX = anchorCx + halfW + gap;
    const leftX = anchorCx - halfW - gap - textW;
    const topY = anchorCy - halfH;
    const bottomY = anchorCy + halfH - textH;
    const aboveY = anchorCy - halfH - gap - textH;
    const belowY = anchorCy + halfH + gap;
    const centerX = anchorCx - textW * 0.5;

    const primaryX = preferLeft ? leftX : rightX;
    const secondaryX = preferLeft ? rightX : leftX;
    const primaryY = preferAbove ? bottomY : topY;
    const secondaryY = preferAbove ? topY : bottomY;
    const vertPrimaryY = preferAbove ? aboveY : belowY;
    const vertSecondaryY = preferAbove ? belowY : aboveY;

    const slots: Array<[number, number]> = [
      [primaryX, primaryY],
      [primaryX, secondaryY],
      [centerX, vertPrimaryY],
      [secondaryX, primaryY],
      [secondaryX, secondaryY],
      [centerX, vertSecondaryY],
    ];

    for (let s = 0; s < slots.length; s += 1) {
      const hit = tryCandidate(slots[s][0], slots[s][1], textW, textH, width, height, occupied);
      if (hit) {
        occupied.push(hit);
        ctx.fillStyle = palette.hudTextCss;
        ctx.globalAlpha = palette.isInkMode ? 0.72 : 0.68;
        ctx.fillText(text, hit.x, hit.y);
        return true;
      }
    }
  }

  return false;
}

export const CircuitFlash = forwardRef<CircuitFlashHandle, CircuitFlashProps>(
  function CircuitFlash(
    {
      colors = DEFAULT_COLORS,
      backgroundColor = '#0A0A0A',
      shape = 'rect',
      cellSize = 9,
      cellAspect = 1.33,
      coverage = 0.66,
      scale = 1,
      drift = 1,
      brightness = 1,
      twinkle = 1,
      signals = 1,
      traceLength = 7,
      points = 24,
      labels = 6,
      rays = 1,
      target = DEFAULT_TARGET,
      focus = 1,
      regions = true,
      status = true,
      grid = 1,
      glow = 1,
      grain = 0,
      speed = 1,
      seed = 0,
      interactive = true,
      intro = true,
      paused = false,
      children,
      className,
      style,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const buffersRef = useRef<FieldBuffers | null>(null);

    const palette = resolvePalette(colors, backgroundColor);
    const safeCellSize = Math.max(4, finiteOr(cellSize, 9));
    const safeCellAspect = Math.max(0.4, finiteOr(cellAspect, 1.33));
    const safeSeed = Math.round(finiteOr(seed, 0));
    const safePoints = Math.max(0, finiteOr(points, 24));

    const configRef = useRef<LiveConfig>({
      palette,
      shape,
      cellSize: safeCellSize,
      cellAspect: safeCellAspect,
      coverage: clamp(finiteOr(coverage, 0.66), 0, 1),
      scale: Math.max(0.15, finiteOr(scale, 1)),
      drift: Math.max(0, finiteOr(drift, 1)),
      brightness: clamp(finiteOr(brightness, 1), 0, 2),
      twinkle: Math.max(0, finiteOr(twinkle, 1)),
      signals: Math.max(0, finiteOr(signals, 1)),
      traceLength: Math.max(1, finiteOr(traceLength, 7)),
      points: safePoints,
      labels: Math.max(0, Math.round(finiteOr(labels, 6))),
      rays: Math.max(0, finiteOr(rays, 1)),
      target: [
        clamp(finiteOr(target[0], DEFAULT_TARGET[0]), 0, 1),
        clamp(finiteOr(target[1], DEFAULT_TARGET[1]), 0, 1),
      ],
      focus: Math.max(0, finiteOr(focus, 1)),
      regions,
      status,
      grid: Math.max(0, finiteOr(grid, 1)),
      glow: Math.max(0, finiteOr(glow, 1)),
      grain: clamp(finiteOr(grain, 0), 0, 1),
      speed: Math.max(0, finiteOr(speed, 1)),
      seed: safeSeed,
      interactive,
      intro,
      paused,
    });

    configRef.current = {
      palette,
      shape,
      cellSize: safeCellSize,
      cellAspect: safeCellAspect,
      coverage: clamp(finiteOr(coverage, 0.66), 0, 1),
      scale: Math.max(0.15, finiteOr(scale, 1)),
      drift: Math.max(0, finiteOr(drift, 1)),
      brightness: clamp(finiteOr(brightness, 1), 0, 2),
      twinkle: Math.max(0, finiteOr(twinkle, 1)),
      signals: Math.max(0, finiteOr(signals, 1)),
      traceLength: Math.max(1, finiteOr(traceLength, 7)),
      points: safePoints,
      labels: Math.max(0, Math.round(finiteOr(labels, 6))),
      rays: Math.max(0, finiteOr(rays, 1)),
      target: [
        clamp(finiteOr(target[0], DEFAULT_TARGET[0]), 0, 1),
        clamp(finiteOr(target[1], DEFAULT_TARGET[1]), 0, 1),
      ],
      focus: Math.max(0, finiteOr(focus, 1)),
      regions,
      status,
      grid: Math.max(0, finiteOr(grid, 1)),
      glow: Math.max(0, finiteOr(glow, 1)),
      grain: clamp(finiteOr(grain, 0), 0, 1),
      speed: Math.max(0, finiteOr(speed, 1)),
      seed: safeSeed,
      interactive,
      intro,
      paused,
    };

    const simRef = useRef({
      elapsed: 0,
      driftTime: 0,
      introActive: intro,
      introProgress: intro ? 0 : 1,
      hasTriggeredIntro: false,
      focusIndex: 0,
      focusTimer: 0,
      targetX: 0,
      targetY: 0,
      targetInitialized: false,
      pointerActive: false,
      pointerX: 0,
      pointerY: 0,
      twinkleAccum: 0,
      signalAccum: 0,
      rng: mulberry32(safeSeed * 977 + 131),
      reducedMotion: false,
      isIntersecting: true,
      isDocVisible: typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true,
      drawStaticFrame: null as (() => void) | null,
      ensureRunning: null as (() => void) | null,
      stopLoop: null as (() => void) | null,
      triggerReplay: null as (() => void) | null,
      triggerFlash: null as ((nx?: number, ny?: number, focusNearest?: boolean) => void) | null,
    });

    useImperativeHandle(
      ref,
      () => ({
        replay: () => {
          simRef.current.triggerReplay?.();
        },
        flash: (x?: number, y?: number) => {
          simRef.current.triggerFlash?.(x, y, false);
        },
      }),
      [],
    );

    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sim = simRef.current;
      sim.rng = mulberry32(safeSeed * 977 + 131);
      let rafId: number | null = null;
      let lastTimestamp = 0;

      const rebuildBuffers = () => {
        const rect = container.getBoundingClientRect();
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (w < 2 || h < 2) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const cfg = configRef.current;
        const buffers = createFieldBuffers(w, h, dpr, cfg);
        buffersRef.current = buffers;

        if (!sim.targetInitialized) {
          sim.targetX = cfg.target[0] * w;
          sim.targetY = cfg.target[1] * h;
          sim.targetInitialized = true;
        } else {
          sim.targetX = clamp(sim.targetX, 0, w);
          sim.targetY = clamp(sim.targetY, 0, h);
        }

        if (sim.reducedMotion || !cfg.intro || cfg.paused || sim.introProgress >= 1) {
          for (let i = 0; i < buffers.points.length; i += 1) {
            buffers.points[i].lockProgress = 1;
          }
          sim.introActive = false;
          sim.introProgress = 1;
        }

        if (buffers.points.length > 0) {
          sim.focusIndex = sim.focusIndex % buffers.points.length;
          if (cfg.focus > 0) {
            buffers.points[sim.focusIndex].focusAmount = 1;
          }
        }
      };

      const stepSimulation = (dt: number) => {
        const buffers = buffersRef.current;
        const cfg = configRef.current;
        if (!buffers) return;

        const effDt = dt * cfg.speed;
        sim.elapsed += effDt;
        sim.driftTime += effDt * cfg.drift;

        if (
          cfg.drift > 0 ||
          buffers.lastCoverage !== cfg.coverage ||
          buffers.lastScale !== cfg.scale
        ) {
          // Throttle noise field recomputation gently when drift is active without frame drops
          if (
            buffers.lastCoverage !== cfg.coverage ||
            buffers.lastScale !== cfg.scale ||
            Math.abs(sim.driftTime - buffers.lastNoiseTime) >= 0.032
          ) {
            updateActiveMask(buffers, sim.driftTime, cfg.scale, cfg.coverage, cfg.seed);
          }
        }

        const { width, height, cols, rows, cellW, cellH, offsetX, offsetY } = buffers;
        const restTargetX = cfg.target[0] * width;
        const restTargetY = cfg.target[1] * height;

        // Smooth target tracking or organic idle glide
        let goalX = restTargetX;
        let goalY = restTargetY;
        if (cfg.interactive && sim.pointerActive) {
          goalX = sim.pointerX;
          goalY = sim.pointerY;
        } else if (cfg.speed > 0) {
          const idleAmp = Math.min(width, height) * 0.024;
          goalX = clamp(restTargetX + Math.sin(sim.elapsed * 0.52) * idleAmp, 12, width - 12);
          goalY = clamp(
            restTargetY + Math.cos(sim.elapsed * 0.39 + 0.7) * idleAmp * 0.85,
            12,
            height - 12,
          );
        }

        const followRate = cfg.interactive && sim.pointerActive ? 10 : 3.2;
        const targetLerp = 1 - Math.exp(-followRate * Math.max(dt, 0.001));
        sim.targetX += (goalX - sim.targetX) * targetLerp;
        sim.targetY += (goalY - sim.targetY) * targetLerp;

        // Intro scan progress and sequential point lock-on
        if (sim.introActive) {
          sim.introProgress = clamp(sim.introProgress + effDt * 0.85, 0, 1);
          if (sim.introProgress >= 1) {
            sim.introActive = false;
          }
        }

        const pts = buffers.points;
        if (pts.length > 0 && cfg.focus > 0) {
          sim.focusTimer += effDt * cfg.focus;
          if (sim.focusTimer >= 2.4) {
            sim.focusTimer = 0;
            sim.focusIndex = (sim.focusIndex + 1) % pts.length;
          }
        }

        for (let i = 0; i < pts.length; i += 1) {
          const pt = pts[i];
          if (sim.introProgress >= pt.unlockThreshold) {
            pt.lockProgress = clamp(pt.lockProgress + Math.max(effDt, dt * 0.6) * 4.5, 0, 1);
          }
          const targetFocus = cfg.focus > 0 && pt.lockProgress > 0.75 && i === sim.focusIndex ? 1 : 0;
          const focusBlend = 1 - Math.exp(-8 * effDt);
          pt.focusAmount += (targetFocus - pt.focusAmount) * focusBlend;
        }

        // Decay twinkle & clear transient signal grid
        const totalCells = cols * rows;
        const twinkleDecay = Math.exp(-effDt * 4.2);
        const { cellTwinkle, cellSignal, cellSignalHead, cellActive } = buffers;

        for (let i = 0; i < totalCells; i += 1) {
          if (cellTwinkle[i] > 0.005) {
            cellTwinkle[i] *= twinkleDecay;
          } else {
            cellTwinkle[i] = 0;
          }
          cellSignal[i] = 0;
          cellSignalHead[i] = 0;
        }

        // Spawn organic twinkle flashes
        if (cfg.twinkle > 0 && effDt > 0) {
          const rate = cfg.twinkle * Math.max(2.5, totalCells * 0.0045);
          sim.twinkleAccum += rate * effDt;
          const maxSpawns = Math.min(18, Math.floor(sim.twinkleAccum));
          sim.twinkleAccum -= maxSpawns;
          for (let s = 0; s < maxSpawns; s += 1) {
            const idx = Math.floor(sim.rng() * totalCells);
            if (cellActive[idx] > 0.12 || sim.rng() > 0.75) {
              cellTwinkle[idx] = Math.max(cellTwinkle[idx], 0.6 + sim.rng() * 0.4);
            }
          }
        }

        // Spawn horizontal row circuit signals
        if (cfg.signals > 0 && effDt > 0) {
          const signalRate = cfg.signals * Math.max(0.7, rows * 0.065);
          sim.signalAccum += signalRate * effDt;
          const spawns = Math.min(4, Math.floor(sim.signalAccum));
          sim.signalAccum -= spawns;
          for (let s = 0; s < spawns; s += 1) {
            spawnSignal(buffers, sim.rng, cfg.traceLength);
          }
        }

        // Advance active signal runners
        const sigs = buffers.signals;
        for (let i = 0; i < MAX_SIGNALS; i += 1) {
          const sig = sigs[i];
          if (!sig.active) continue;
          sig.col += sig.dir * sig.speed * effDt;
          const headCol = Math.round(sig.col);

          let anyInBounds = false;
          for (let k = 0; k < sig.length; k += 1) {
            const c = headCol - sig.dir * k;
            if (c >= 0 && c < cols) {
              anyInBounds = true;
              const idx = sig.row * cols + c;
              const trail = (1 - k / sig.length) * sig.intensity;
              if (trail > cellSignal[idx]) {
                cellSignal[idx] = trail;
              }
              if (k === 0) {
                cellSignalHead[idx] = 1;
              }
            }
          }

          if (!anyInBounds && ((sig.dir > 0 && sig.col > cols + sig.length) || (sig.dir < 0 && sig.col < -sig.length))) {
            sig.active = false;
          }
        }

        // Advance expanding scan / flash pulse waves
        const waves = buffers.waves;
        for (let i = 0; i < MAX_WAVES; i += 1) {
          const wave = waves[i];
          if (!wave.active) continue;
          const prevR = wave.radius;
          wave.radius += wave.speed * Math.max(effDt, dt * 0.4);
          const ringWidth = Math.max(cellW * 1.8, 22);

          const minColW = clamp(Math.floor((wave.originX - wave.radius - ringWidth - offsetX) / cellW), 0, cols - 1);
          const maxColW = clamp(Math.ceil((wave.originX + wave.radius + ringWidth - offsetX) / cellW), 0, cols - 1);
          const minRowW = clamp(Math.floor((wave.originY - wave.radius - ringWidth - offsetY) / cellH), 0, rows - 1);
          const maxRowW = clamp(Math.ceil((wave.originY + wave.radius + ringWidth - offsetY) / cellH), 0, rows - 1);

          for (let r = minRowW; r <= maxRowW; r += 1) {
            const cy = offsetY + (r + 0.5) * cellH;
            for (let c = minColW; c <= maxColW; c += 1) {
              const cx = offsetX + (c + 0.5) * cellW;
              const dist = Math.hypot(cx - wave.originX, cy - wave.originY);
              if (dist >= prevR - ringWidth * 0.4 && dist <= wave.radius + ringWidth * 0.4) {
                const idx = r * cols + c;
                if (cellActive[idx] > 0.08 || !wave.isIntro) {
                  const falloff = 1 - wave.radius / wave.maxRadius;
                  const pulse = clamp(wave.strength * (0.45 + 0.55 * falloff), 0, 1);
                  if (pulse > cellTwinkle[idx]) {
                    cellTwinkle[idx] = pulse;
                  }
                }
              }
            }
          }

          if (wave.radius >= wave.maxRadius) {
            wave.active = false;
          }
        }
      };

      const renderFrame = () => {
        const buffers = buffersRef.current;
        if (!buffers) return;

        const cfg = configRef.current;
        const { palette: pal, shape: cellShape } = cfg;
        const {
          width,
          height,
          cols,
          rows,
          cellW,
          cellH,
          offsetX,
          offsetY,
          cellPhase,
          cellActive,
          cellTwinkle,
          cellSignal,
          cellSignalHead,
          points: pts,
          baseBoxSize,
          labelRects,
        } = buffers;

        ctx.clearRect(0, 0, width, height);

        // 1. Subtle background grid
        if (cfg.grid > 0) {
          ctx.strokeStyle = pal.primaryCss;
          ctx.lineWidth = 1;
          ctx.globalAlpha = clamp(0.032 * cfg.grid, 0, 0.16);
          ctx.beginPath();
          for (let c = 0; c <= cols; c += 1) {
            const gx = Math.floor(offsetX + c * cellW) + 0.5;
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, height);
          }
          for (let r = 0; r <= rows; r += 1) {
            const gy = Math.floor(offsetY + r * cellH) + 0.5;
            ctx.moveTo(0, gy);
            ctx.lineTo(width, gy);
          }
          ctx.stroke();

          // Subtle major alignment lines every 4 cells
          if (cols >= 8 && rows >= 8) {
            ctx.globalAlpha = clamp(0.052 * cfg.grid, 0, 0.22);
            ctx.beginPath();
            for (let c = 0; c <= cols; c += 4) {
              const gx = Math.floor(offsetX + c * cellW) + 0.5;
              ctx.moveTo(gx, 0);
              ctx.lineTo(gx, height);
            }
            for (let r = 0; r <= rows; r += 4) {
              const gy = Math.floor(offsetY + r * cellH) + 0.5;
              ctx.moveTo(0, gy);
              ctx.lineTo(width, gy);
            }
            ctx.stroke();
          }
        }

        // 2. Resting dot-matrix field (alpha-bucketed for zero per-cell stroke/string churn)
        const restW =
          cellShape === 'rect'
            ? Math.max(1.5, cellW * 0.28)
            : Math.max(2, Math.min(cellW, cellH) * 0.44);
        const restH =
          cellShape === 'rect'
            ? Math.max(3, cellH * 0.62)
            : restW;
        const dotR = Math.max(1, Math.min(cellW, cellH) * 0.19);
        const diamondR = Math.max(1.5, Math.min(cellW, cellH) * 0.24);
        const maxRestAlpha = clamp(0.24 * cfg.brightness, 0, 0.55);

        if (maxRestAlpha > 0.006) {
          ctx.fillStyle = pal.primaryCss;
          for (let bucket = 0; bucket < BUCKET_ALPHA_STEPS.length; bucket += 1) {
            const minFrac = bucket === 0 ? 0.05 : BUCKET_ALPHA_STEPS[bucket - 1];
            const maxFrac = BUCKET_ALPHA_STEPS[bucket];
            const bucketAlpha = maxRestAlpha * maxFrac;
            ctx.globalAlpha = bucketAlpha;
            ctx.beginPath();
            let hasPath = false;

            for (let r = 0; r < rows; r += 1) {
              const cy = offsetY + (r + 0.5) * cellH;
              for (let c = 0; c < cols; c += 1) {
                const idx = r * cols + c;
                const mask = cellActive[idx];
                if (mask <= 0.02) continue;

                const frac = mask * (0.34 + 0.66 * cellPhase[idx]);
                if (frac <= minFrac || frac > maxFrac) continue;

                const cx = offsetX + (c + 0.5) * cellW;
                hasPath = true;

                if (cellShape === 'dot') {
                  ctx.moveTo(cx + dotR, cy);
                  ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
                } else if (cellShape === 'diamond') {
                  ctx.moveTo(cx, cy - diamondR);
                  ctx.lineTo(cx + diamondR, cy);
                  ctx.lineTo(cx, cy + diamondR);
                  ctx.lineTo(cx - diamondR, cy);
                  ctx.closePath();
                } else {
                  ctx.rect(cx - restW * 0.5, cy - restH * 0.5, restW, restH);
                }
              }
            }

            if (hasPath) {
              ctx.fill();
            }
          }
        }

        // 3. Flashing cells (twinkle, horizontal row signals, and focused inner cells)
        // Flashing cells always light up as narrow vertical bars
        const flashW = Math.max(1.8, cellW * 0.3);
        const flashH = Math.max(3.4, cellH * 0.66);
        const grainBucket = Math.floor(sim.elapsed * 24);
        const focusedPt =
          cfg.focus > 0 && pts.length > 0 && sim.focusIndex < pts.length
            ? pts[sim.focusIndex]
            : null;
        const focusRadiusX = focusedPt && focusedPt.focusAmount > 0.1 ? baseBoxSize * focusedPt.focusAmount : 0;
        const focusRadiusY = focusRadiusX;

        for (let r = 0; r < rows; r += 1) {
          const cy = offsetY + (r + 0.5) * cellH;
          for (let c = 0; c < cols; c += 1) {
            const idx = r * cols + c;
            const tw = cellTwinkle[idx];
            const sg = cellSignal[idx];
            const cx = offsetX + (c + 0.5) * cellW;

            let inFocusBox = false;
            let focusCellStrength = 0;
            if (focusedPt && focusRadiusX > 1) {
              if (
                Math.abs(cx - focusedPt.x) <= focusRadiusX &&
                Math.abs(cy - focusedPt.y) <= focusRadiusY
              ) {
                inFocusBox = true;
                focusCellStrength = focusedPt.focusAmount * 0.85;
              }
            }

            let lit = Math.max(tw, sg, focusCellStrength);
            if (lit <= 0.03) continue;

            if (cfg.grain > 0) {
              const gNoise = hash2D(c + grainBucket * 7, r - grainBucket * 5, cfg.seed + 911);
              lit *= 1 - cfg.grain * 0.38 * gNoise;
              if (lit <= 0.03) continue;
            }

            const isHead = cellSignalHead[idx] === 1;
            const useAccent = inFocusBox || isHead;

            // Fast layered halo glow (avoids expensive ctx.shadowBlur)
            if (cfg.glow > 0 && lit > 0.16) {
              const glowMult = clamp(cfg.glow, 0, 2);
              ctx.fillStyle = useAccent ? pal.accentCss : pal.primaryCss;
              ctx.globalAlpha = clamp(lit * 0.13 * glowMult, 0, 0.36);
              ctx.fillRect(cx - flashW * 1.35, cy - flashH * 0.74, flashW * 2.7, flashH * 1.48);

              ctx.globalAlpha = clamp(lit * 0.24 * glowMult, 0, 0.48);
              ctx.fillRect(cx - flashW * 0.8, cy - flashH * 0.58, flashW * 1.6, flashH * 1.16);
            }

            // Core narrow vertical bar
            ctx.fillStyle =
              lit > 0.65 || isHead
                ? useAccent
                  ? pal.accentCoreCss
                  : pal.coreCss
                : useAccent
                  ? pal.accentCss
                  : pal.primaryCss;
            ctx.globalAlpha = clamp(0.25 + lit * 0.72, 0, 0.96);
            ctx.fillRect(cx - flashW * 0.5, cy - flashH * 0.5, flashW, flashH);

            if (cfg.grain > 0 && lit > 0.35) {
              ctx.fillStyle = pal.isInkMode ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)';
              ctx.globalAlpha = clamp(cfg.grain * 0.24, 0, 0.3);
              const speckY =
                cy + (hash2D(c * 3 + grainBucket, r * 5, cfg.seed + 37) - 0.5) * flashH * 0.7;
              ctx.fillRect(cx - flashW * 0.25, speckY, Math.max(1, flashW * 0.5), 1);
            }
          }
        }

        // 4. Active scan / flash rings
        for (let i = 0; i < MAX_WAVES; i += 1) {
          const wave = buffers.waves[i];
          if (!wave.active) continue;
          const progress = clamp(wave.radius / wave.maxRadius, 0, 1);
          const alpha = (1 - progress) * (wave.isIntro ? 0.28 : 0.38);
          if (alpha <= 0.01) continue;
          ctx.strokeStyle = wave.isAccent ? pal.accentCss : pal.primaryCss;
          ctx.lineWidth = 1;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(wave.originX, wave.originY, wave.radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 5. Rays connecting tracked points to target anchor
        const tx = sim.targetX;
        const ty = sim.targetY;
        if (cfg.rays > 0 && pts.length > 0) {
          ctx.lineWidth = 0.85;
          const rayScale = clamp(cfg.rays, 0, 2);

          // Non-focused rays batched cleanly
          ctx.strokeStyle = pal.primaryCss;
          ctx.globalAlpha = clamp(0.11 * rayScale, 0, 0.4);
          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 1) {
            const pt = pts[i];
            if (pt.lockProgress < 0.2 || pt.focusAmount > 0.5) continue;
            const dx = tx - pt.x;
            const dy = ty - pt.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 10) continue;
            const stopRatio = (dist - 7) / dist;
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(pt.x + dx * stopRatio, pt.y + dy * stopRatio);
          }
          ctx.stroke();

          // Focused ray(s) subtle accent line
          for (let i = 0; i < pts.length; i += 1) {
            const pt = pts[i];
            if (pt.lockProgress < 0.2 || pt.focusAmount <= 0.5) continue;
            const dx = tx - pt.x;
            const dy = ty - pt.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 10) continue;
            const stopRatio = (dist - 7) / dist;
            ctx.strokeStyle = pal.accentCss;
            ctx.globalAlpha = clamp(0.24 * rayScale * pt.focusAmount, 0, 0.6);
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(pt.x + dx * stopRatio, pt.y + dy * stopRatio);
            ctx.stroke();
          }
        }

        // 6. Optional region sector boxes around the two clusters
        const sectorBoxes: Array<{ label: string; x: number; y: number; w: number; h: number }> = [];
        if (cfg.regions && pts.length >= 2) {
          for (let cluster = 0; cluster < 2; cluster += 1) {
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            let lockedInCluster = 0;

            for (let i = 0; i < pts.length; i += 1) {
              const pt = pts[i];
              if (pt.cluster !== cluster || pt.lockProgress < 0.35) continue;
              lockedInCluster += 1;
              if (pt.x < minX) minX = pt.x;
              if (pt.y < minY) minY = pt.y;
              if (pt.x > maxX) maxX = pt.x;
              if (pt.y > maxY) maxY = pt.y;
            }

            if (lockedInCluster >= 2) {
              const pad = baseBoxSize * 0.95;
              const bx = clamp(minX - pad, 6, width - 30);
              const by = clamp(minY - pad, 6, height - 30);
              const bw = clamp(maxX + pad - bx, 24, width - bx - 6);
              const bh = clamp(maxY + pad - by, 24, height - by - 6);

              ctx.strokeStyle = pal.primaryCss;
              ctx.lineWidth = 0.75;
              ctx.globalAlpha = 0.16;
              ctx.setLineDash([3, 4]);
              ctx.strokeRect(Math.floor(bx) + 0.5, Math.floor(by) + 0.5, Math.round(bw), Math.round(bh));
              ctx.setLineDash([]);

              ctx.globalAlpha = 0.34;
              drawCornerBrackets(ctx, Math.floor(bx) + 0.5, Math.floor(by) + 0.5, Math.round(bw), Math.round(bh), 7);

              sectorBoxes.push({
                label: cluster === 0 ? 'SEC-01' : 'SEC-02',
                x: bx,
                y: by,
                w: bw,
                h: bh,
              });
            }
          }
        }

        // 7. Target reticle & tracking boxes
        ctx.strokeStyle = pal.primaryCss;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.52;
        const rtx = Math.round(tx) + 0.5;
        const rty = Math.round(ty) + 0.5;
        ctx.beginPath();
        ctx.moveTo(rtx - 9, rty);
        ctx.lineTo(rtx - 3, rty);
        ctx.moveTo(rtx + 3, rty);
        ctx.lineTo(rtx + 9, rty);
        ctx.moveTo(rtx, rty - 9);
        ctx.lineTo(rtx, rty - 3);
        ctx.moveTo(rtx, rty + 3);
        ctx.lineTo(rtx, rty + 9);
        ctx.stroke();

        ctx.fillStyle = pal.accentCss;
        ctx.globalAlpha = 0.78;
        ctx.fillRect(tx - 1, ty - 1, 2, 2);

        let lockedCount = 0;
        for (let i = 0; i < pts.length; i += 1) {
          const pt = pts[i];
          if (pt.lockProgress <= 0.05) continue;
          if (pt.lockProgress >= 0.75) lockedCount += 1;

          const introExpand = 1 + (1 - pt.lockProgress) * 0.65;
          const boxScale = (1 + pt.focusAmount) * introExpand;
          const size = baseBoxSize * boxScale;
          const half = size * 0.5;
          const bx = Math.floor(pt.x - half) + 0.5;
          const by = Math.floor(pt.y - half) + 0.5;
          const bSize = Math.round(size);

          const isFocused = pt.focusAmount > 0.25;
          ctx.strokeStyle = isFocused ? pal.accentCss : pal.primaryCss;
          ctx.lineWidth = 1;
          ctx.globalAlpha = clamp((0.28 + 0.32 * pt.focusAmount) * pt.lockProgress, 0, 0.78);
          ctx.strokeRect(bx, by, bSize, bSize);

          ctx.globalAlpha = clamp((0.48 + 0.42 * pt.focusAmount) * pt.lockProgress, 0, 0.94);
          drawCornerBrackets(ctx, bx, by, bSize, bSize, isFocused ? 6 : 4);

          ctx.fillStyle = isFocused ? pal.accentCss : pal.primaryCss;
          ctx.globalAlpha = clamp((0.45 + 0.45 * pt.focusAmount) * pt.lockProgress, 0, 0.92);
          ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
        }

        // 8. HUD labels & status (all hidden when labels === 0)
        if (cfg.labels > 0) {
          const fontPx = Math.round(clamp(cellW * 0.85, 9, 11));
          ctx.font = `500 ${fontPx}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textBaseline = 'top';
          labelRects.length = 0;

          if (cfg.status) {
            const statusText = `TRK ${String(lockedCount).padStart(2, '0')}/${String(pts.length).padStart(2, '0')}`;
            const statusW = ctx.measureText(statusText).width;
            const statusRect: RectBox = { x: 10, y: 10, w: statusW, h: fontPx + 2 };
            labelRects.push(statusRect);
            ctx.fillStyle = pal.hudTextCss;
            ctx.globalAlpha = pal.isInkMode ? 0.76 : 0.72;
            ctx.fillText(statusText, statusRect.x, statusRect.y);
          }

          // Reserve target reticle and all locked point boxes (including expanded focus inner cells)
          labelRects.push({ x: tx - 10, y: ty - 10, w: 20, h: 20 });
          for (let i = 0; i < pts.length; i += 1) {
            const pt = pts[i];
            if (pt.lockProgress <= 0.05) continue;
            const introExpand = 1 + (1 - pt.lockProgress) * 0.65;
            const boxHalf = baseBoxSize * (1 + pt.focusAmount) * introExpand * 0.5;
            const focusCellHalf =
              pt.focusAmount > 0.1 ? baseBoxSize * pt.focusAmount + flashW * 0.8 : 0;
            const clearHalf = Math.max(boxHalf, focusCellHalf) + 3;
            labelRects.push({
              x: pt.x - clearHalf,
              y: pt.y - clearHalf,
              w: clearHalf * 2,
              h: clearHalf * 2,
            });
          }

          for (let i = 0; i < sectorBoxes.length; i += 1) {
            const sb = sectorBoxes[i];
            drawLabelText(
              ctx,
              sb.label,
              sb.x + 2,
              sb.y + 2,
              0,
              0,
              width,
              height,
              labelRects,
              false,
              false,
              fontPx,
              pal,
            );
          }

          const tgtText = `TGT ${(tx / Math.max(1, width)).toFixed(2)} ${(ty / Math.max(1, height)).toFixed(2)}`;
          drawLabelText(
            ctx,
            tgtText,
            tx,
            ty,
            10,
            10,
            width,
            height,
            labelRects,
            tx > width * 0.65,
            ty > height * 0.75,
            fontPx,
            pal,
          );

          // Show up to cfg.labels coordinate readouts, prioritizing focused point first
          const maxLabels = Math.min(cfg.labels, pts.length);
          let drawnLabels = 0;

          if (focusedPt && focusedPt.lockProgress > 0.75 && drawnLabels < maxLabels) {
            const focusHalf =
              Math.max(
                baseBoxSize * (1 + focusedPt.focusAmount) * 0.5,
                focusedPt.focusAmount > 0.1
                  ? baseBoxSize * focusedPt.focusAmount + flashW * 0.8
                  : 0,
              ) + 3;
            if (
              drawLabelText(
                ctx,
                focusedPt.labelText,
                focusedPt.x,
                focusedPt.y,
                focusHalf,
                focusHalf,
                width,
                height,
                labelRects,
                focusedPt.x > width * 0.62,
                focusedPt.y > height * 0.78,
                fontPx,
                pal,
              )
            ) {
              drawnLabels += 1;
            }
          }

          const stride = Math.max(1, Math.floor(pts.length / Math.max(1, maxLabels)));
          for (let pass = 0; pass < 2 && drawnLabels < maxLabels; pass += 1) {
            for (let i = 0; i < pts.length && drawnLabels < maxLabels; i += 1) {
              if (pass === 0 && i % stride !== 0) continue;
              if (pass === 1 && i % stride === 0) continue;
              if (focusedPt && pts[i] === focusedPt) continue;
              const pt = pts[i];
              if (pt.lockProgress < 0.75) continue;

              const boxHalf = baseBoxSize * (1 + pt.focusAmount) * 0.5 + 3;
              if (
                drawLabelText(
                  ctx,
                  pt.labelText,
                  pt.x,
                  pt.y,
                  boxHalf,
                  boxHalf,
                  width,
                  height,
                  labelRects,
                  pt.x > width * 0.62,
                  pt.y > height * 0.78,
                  fontPx,
                  pal,
                )
              ) {
                drawnLabels += 1;
              }
            }
          }
        }

        ctx.globalAlpha = 1;
      };

      const canAnimate = (): boolean => {
        const cfg = configRef.current;
        return !cfg.paused && !sim.reducedMotion && sim.isIntersecting && sim.isDocVisible;
      };

      const stopLoop = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      const tick = (now: number) => {
        rafId = null;
        if (!canAnimate()) {
          renderFrame();
          return;
        }

        const dt = lastTimestamp > 0 ? Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000)) : 0.016;
        lastTimestamp = now;

        stepSimulation(dt);
        renderFrame();

        if (canAnimate()) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      const startLoop = () => {
        if (rafId !== null || !canAnimate()) return;
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tick);
      };

      sim.drawStaticFrame = () => {
        if (!buffersRef.current) rebuildBuffers();
        renderFrame();
      };

      sim.ensureRunning = () => {
        const wasStopped = rafId === null;
        startLoop();
        if (wasStopped) {
          renderFrame();
        }
      };

      sim.stopLoop = () => {
        stopLoop();
      };

      sim.triggerReplay = () => {
        const buffers = buffersRef.current;
        const cfg = configRef.current;
        if (!buffers) return;

        if (sim.reducedMotion) {
          for (let i = 0; i < buffers.points.length; i += 1) {
            buffers.points[i].lockProgress = 1;
          }
          renderFrame();
          return;
        }

        sim.introActive = true;
        sim.introProgress = 0;
        sim.hasTriggeredIntro = true;
        for (let i = 0; i < buffers.points.length; i += 1) {
          buffers.points[i].lockProgress = 0;
          buffers.points[i].focusAmount = 0;
        }

        const originX = clamp(cfg.target[0], 0, 1) * buffers.width;
        const originY = clamp(cfg.target[1], 0, 1) * buffers.height;
        spawnWave(buffers, originX, originY, true, false, 0.88);
        renderFrame();
        startLoop();
      };

      sim.triggerFlash = (nx?: number, ny?: number, focusNearest = false) => {
        const buffers = buffersRef.current;
        const cfg = configRef.current;
        if (!buffers) return;

        const fx = nx !== undefined && Number.isFinite(nx) ? clamp(nx, 0, 1) : cfg.target[0];
        const fy = ny !== undefined && Number.isFinite(ny) ? clamp(ny, 0, 1) : cfg.target[1];
        const px = fx * buffers.width;
        const py = fy * buffers.height;

        if (focusNearest && buffers.points.length > 0) {
          let bestIdx = 0;
          let bestDist = Infinity;
          for (let i = 0; i < buffers.points.length; i += 1) {
            const pt = buffers.points[i];
            const d = Math.hypot(pt.x - px, pt.y - py);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = i;
            }
          }
          sim.focusIndex = bestIdx;
          sim.focusTimer = 0;
          buffers.points[bestIdx].lockProgress = 1;
          buffers.points[bestIdx].focusAmount = 1;
        }

        if (sim.reducedMotion) {
          renderFrame();
          return;
        }

        spawnWave(buffers, px, py, false, true, 0.95);
        const col = clamp(Math.floor((px - buffers.offsetX) / buffers.cellW), 0, buffers.cols - 1);
        const row = clamp(Math.floor((py - buffers.offsetY) / buffers.cellH), 0, buffers.rows - 1);

        spawnSignal(buffers, sim.rng, cfg.traceLength, row, col, 1);
        spawnSignal(buffers, sim.rng, cfg.traceLength, row, col, -1);
        if (buffers.rows > 2) {
          spawnSignal(buffers, sim.rng, cfg.traceLength, Math.max(0, row - 1), col, 1);
          spawnSignal(buffers, sim.rng, cfg.traceLength, Math.min(buffers.rows - 1, row + 1), col, -1);
        }

        renderFrame();
        startLoop();
      };

      // Motion preference listener
      const motionQuery =
        typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;
      sim.reducedMotion = motionQuery?.matches ?? false;

      const handleMotionChange = (event: MediaQueryListEvent) => {
        sim.reducedMotion = event.matches;
        if (sim.reducedMotion) {
          stopLoop();
          const buffers = buffersRef.current;
          if (buffers) {
            for (let i = 0; i < buffers.points.length; i += 1) {
              buffers.points[i].lockProgress = 1;
            }
          }
          renderFrame();
        } else {
          startLoop();
        }
      };
      motionQuery?.addEventListener('change', handleMotionChange);

      // Page visibility listener
      const handleVisibilityChange = () => {
        sim.isDocVisible = document.visibilityState !== 'hidden';
        if (!sim.isDocVisible) {
          stopLoop();
        } else {
          lastTimestamp = 0;
          startLoop();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      // ResizeObserver for crisp DPR-capped sizing
      let resizeObserver: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          rebuildBuffers();
          renderFrame();
          startLoop();
        });
        resizeObserver.observe(container);
      }

      // Initial visibility check so offscreen instances wait for first view to play intro
      const initRect = container.getBoundingClientRect();
      const initiallyVisible =
        initRect.width > 0 &&
        initRect.height > 0 &&
        initRect.bottom > 0 &&
        initRect.right > 0 &&
        initRect.top < (window.innerHeight || 900) &&
        initRect.left < (window.innerWidth || 1440);
      sim.isIntersecting = typeof IntersectionObserver === 'undefined' ? true : initiallyVisible;

      // IntersectionObserver for offscreen pause & first-view intro scan
      let intersectionObserver: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== 'undefined') {
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            const visible = entries[0]?.isIntersecting ?? true;
            sim.isIntersecting = visible;
            if (visible) {
              if (!sim.hasTriggeredIntro && configRef.current.intro && !configRef.current.paused && !sim.reducedMotion) {
                sim.hasTriggeredIntro = true;
                sim.triggerReplay?.();
              } else {
                startLoop();
              }
            } else {
              stopLoop();
            }
          },
          { threshold: 0.02 },
        );
        intersectionObserver.observe(container);
      }

      // Initial setup & first paint
      rebuildBuffers();
      if (
        configRef.current.intro &&
        !configRef.current.paused &&
        !sim.reducedMotion &&
        sim.isIntersecting &&
        !sim.hasTriggeredIntro
      ) {
        sim.hasTriggeredIntro = true;
        const buffers = buffersRef.current;
        if (buffers) {
          const ox = configRef.current.target[0] * buffers.width;
          const oy = configRef.current.target[1] * buffers.height;
          spawnWave(buffers, ox, oy, true, false, 0.88);
        }
      }
      renderFrame();
      startLoop();

      return () => {
        stopLoop();
        sim.drawStaticFrame = null;
        sim.ensureRunning = null;
        sim.stopLoop = null;
        sim.triggerReplay = null;
        sim.triggerFlash = null;
        motionQuery?.removeEventListener('change', handleMotionChange);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
      };
    }, [safeCellSize, safeCellAspect, safeSeed, safePoints]);

    const colorPrimary = colors[0] ?? DEFAULT_COLORS[0];
    const colorAccent = colors[1] ?? DEFAULT_COLORS[1];
    const targetNormX = target[0] ?? DEFAULT_TARGET[0];
    const targetNormY = target[1] ?? DEFAULT_TARGET[1];

    // Sync paused/dynamic visual prop updates cleanly without tearing down observers
    useEffect(() => {
      const sim = simRef.current;
      const buffers = buffersRef.current;
      const cfg = configRef.current;
      if (buffers) {
        if (buffers.lastCoverage !== cfg.coverage || buffers.lastScale !== cfg.scale) {
          updateActiveMask(buffers, sim.driftTime, cfg.scale, cfg.coverage, cfg.seed);
        }
        if ((cfg.paused || sim.reducedMotion) && !sim.pointerActive) {
          sim.targetX = cfg.target[0] * buffers.width;
          sim.targetY = cfg.target[1] * buffers.height;
        }
      }

      if (cfg.paused || sim.reducedMotion || !sim.isIntersecting || !sim.isDocVisible) {
        sim.stopLoop?.();
        sim.drawStaticFrame?.();
      } else {
        sim.ensureRunning?.();
      }
    }, [
      paused,
      coverage,
      scale,
      brightness,
      grid,
      glow,
      grain,
      rays,
      labels,
      regions,
      status,
      shape,
      focus,
      colorPrimary,
      colorAccent,
      backgroundColor,
      targetNormX,
      targetNormY,
      speed,
      drift,
      twinkle,
      signals,
      traceLength,
      interactive,
      intro,
    ]);

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!configRef.current.interactive) return;
      const rect = event.currentTarget.getBoundingClientRect();
      simRef.current.pointerActive = true;
      simRef.current.pointerX = event.clientX - rect.left;
      simRef.current.pointerY = event.clientY - rect.top;
    };

    const handlePointerLeave = () => {
      simRef.current.pointerActive = false;
    };

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!configRef.current.interactive) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      simRef.current.triggerFlash?.(nx, ny, true);
    };

    const containerClasses = className
      ? `relative overflow-hidden ${className}`
      : 'relative overflow-hidden';

    const containerStyle: CSSProperties = palette.isTransparentBg
      ? { backgroundColor: 'transparent', ...style }
      : { backgroundColor, ...style };

    return (
      <div
        ref={containerRef}
        className={containerClasses}
        style={containerStyle}
        onPointerMove={interactive ? handlePointerMove : undefined}
        onPointerLeave={interactive ? handlePointerLeave : undefined}
        onPointerDown={interactive ? handlePointerDown : undefined}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />
        {children !== undefined && children !== null && children !== false ? (
          <div className="relative z-10 h-full w-full">{children}</div>
        ) : null}
      </div>
    );
  },
);
