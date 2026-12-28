const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Domain-warped FBM cloud/fog shader supporting 8 atmospheric palettes:
// 0: emerald-orange (CinematicHero)
// 1: orange-blue (TimeControlRoom)
// 2: emerald-neon (Nav -> Register)
// 3: amber-gold (Nav -> Timeline)
// 4: violet-crimson (HQ -> Problem Statements)
// 5: fantastic-blue (Fantastic Four HQ -> Register)
// 6: emerald-teal (Nav -> Problem Statements: emerald green, deep teal, muted cyan, subtle radioactive green)
// 7: astral-silver (HQ -> View All Rules: dark titanium, brushed platinum silver, pearl rim)
const FRAGMENT_SHADER_SOURCE = `
  precision mediump float;

  varying vec2 v_uv;
  uniform float u_progress;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_mode;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    if (u_progress <= 0.001 || u_progress >= 0.999) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 uv = (v_uv - 0.5) * vec2(aspect, 1.0);

    // Lateral + upward cloud drift driven by progress and gentle ambient motion
    vec2 drift = vec2(u_progress * 1.15 + u_time * 0.035, -u_progress * 0.42);
    vec2 p = uv * 2.35 + drift;

    // Domain warping for organic swirling cloud edges
    vec2 q = vec2(
      fbm(p + vec2(0.0, 0.0)),
      fbm(p + vec2(5.2, 1.3))
    );
    float f = fbm(p + 2.1 * q + vec2(u_progress * 0.65, 0.0));

    // Envelope:
    // 0.0 -> 0.46: clouds surge in and coalesce across the frame
    // 0.46 -> 0.54: dense cloud bank bridges the scene handoff
    // 0.54 -> 1.0: clouds part and dissolve organically from center outward
    float surge = smoothstep(0.0, 0.46, u_progress);
    float disperse = 1.0 - smoothstep(0.52, 1.0, u_progress);

    // Center-outward radial bias during dispersion so the next scene emerges organically
    float dist = length(uv * vec2(0.85, 1.05));
    float disperseBias = mix(0.0, (1.0 - smoothstep(0.0, 0.95, dist)) * 0.38, smoothstep(0.48, 0.95, u_progress));

    float densityField = f * 0.85 + 0.15;
    float threshold = 1.0 - (surge * disperse) + disperseBias;

    // Irregular wispy alpha mask
    float cloudAlpha = smoothstep(threshold - 0.24, threshold + 0.18, densityField);

    // Boost mid-transition coverage so the swap at p=0.50 is completely veiled
    float peakVeil = smoothstep(0.32, 0.48, u_progress) * (1.0 - smoothstep(0.52, 0.72, u_progress));
    cloudAlpha = clamp(max(cloudAlpha, peakVeil * 0.98), 0.0, 1.0);

    // Fade cleanly at exact endpoints
    float edgeFade = smoothstep(0.0, 0.06, u_progress) * (1.0 - smoothstep(0.92, 1.0, u_progress));
    cloudAlpha *= edgeFade;

    float shift = smoothstep(0.36, 0.88, u_progress);
    vec3 obsidian = vec3(0.02, 0.022, 0.02);

    vec3 activeTone;
    vec3 activeRim;
    vec3 darkBase;

    if (u_mode < 1.5) {
      // Preserve Mode 0 (emerald-orange) and Mode 1 (orange-blue) identically
      float m01 = clamp(u_mode, 0.0, 1.0);
      vec3 emerald = vec3(0.05, 0.22, 0.11);
      vec3 warmOrange = vec3(0.56, 0.25, 0.07);
      vec3 amberRim = vec3(0.84, 0.44, 0.14);

      vec3 startOrange = vec3(0.72, 0.30, 0.07);
      vec3 lightBlue = vec3(0.32, 0.72, 0.96);
      vec3 skyRim = vec3(0.65, 0.88, 1.0);

      vec3 mode0Tone = mix(emerald, warmOrange, shift);
      vec3 mode1Tone = mix(startOrange, lightBlue, shift);
      activeTone = mix(mode0Tone, mode1Tone, m01);

      vec3 mode0Rim = amberRim;
      vec3 mode1Rim = mix(amberRim, skyRim, shift);
      activeRim = mix(mode0Rim, mode1Rim, m01);

      darkBase = mix(obsidian, vec3(0.04, 0.07, 0.11), m01 * shift);
    } else if (u_mode < 2.5) {
      // Mode 2: emerald-neon (Register)
      // Deep Doomsday Emerald (#152416 / #1D761C) -> Electric Green (#07C894) + Neon Emerald (#04FC9D) rim
      vec3 cloakEmerald = vec3(0.082, 0.24, 0.11);
      vec3 electricGreen = vec3(0.027, 0.784, 0.580);
      vec3 neonEmeraldRim = vec3(0.016, 0.988, 0.616);

      activeTone = mix(cloakEmerald, electricGreen, shift);
      activeRim = mix(vec3(0.114, 0.463, 0.110), neonEmeraldRim, shift);
      darkBase = mix(obsidian, vec3(0.025, 0.065, 0.042), shift);
    } else if (u_mode < 3.5) {
      // Mode 3: amber-gold (Timeline)
      // Deep Bronze (#78461B) -> TVA Amber / Torchlight Gold (#B07D37 / #F59E0B) + warm golden rim
      vec3 deepBronze = vec3(0.471, 0.275, 0.106);
      vec3 torchGold = vec3(0.84, 0.54, 0.12);
      vec3 warmGoldRim = vec3(0.961, 0.720, 0.220);

      activeTone = mix(deepBronze, torchGold, shift);
      activeRim = mix(vec3(0.690, 0.490, 0.216), warmGoldRim, shift);
      darkBase = mix(obsidian, vec3(0.055, 0.032, 0.015), shift);
    } else if (u_mode < 4.5) {
      // Mode 4: violet-crimson (Problem Statement)
      // Deep Cosmic Violet (#1E103C / #6D28D9) -> Electric Magenta/Crimson (#E11D48 / #C084FC)
      vec3 cosmicViolet = vec3(0.32, 0.13, 0.64);
      vec3 electricCrimson = vec3(0.882, 0.114, 0.282);
      vec3 roseVioletRim = vec3(0.86, 0.48, 0.96);

      activeTone = mix(cosmicViolet, electricCrimson, shift);
      activeRim = mix(vec3(0.753, 0.518, 0.988), roseVioletRim, shift);
      darkBase = mix(obsidian, vec3(0.055, 0.022, 0.085), shift);
    } else if (u_mode < 5.5) {
      // Mode 5: fantastic-blue (Fantastic Four HQ -> Register)
      // Deep Baxter Navy (#061838) -> Fantastic Four Suit Blue (#1E88E5) + Cosmic Sky Rim (#7DD3FC)
      vec3 baxterNavy = vec3(0.045, 0.165, 0.390);
      vec3 fantasticBlue = vec3(0.118, 0.533, 0.898);
      vec3 cosmicSkyRim = vec3(0.490, 0.827, 0.988);

      activeTone = mix(baxterNavy, fantasticBlue, shift);
      activeRim = mix(vec3(0.220, 0.620, 0.940), cosmicSkyRim, shift);
      darkBase = mix(obsidian, vec3(0.015, 0.045, 0.095), shift);
    } else if (u_mode < 6.5) {
      // Mode 6: emerald-teal (Nav -> Problem Statements)
      // Deep Teal (#082F2E) -> Emerald Green (#0A5C40) + Muted Cyan (#1E7F7C) with subtle radioactive green highlights (#26E88A)
      vec3 deepTeal = vec3(0.031, 0.184, 0.180);
      vec3 emeraldMutedCyan = vec3(0.055, 0.420, 0.365);
      vec3 radioactiveHighlight = vec3(0.149, 0.855, 0.520);

      activeTone = mix(deepTeal, emeraldMutedCyan, shift);
      activeRim = mix(vec3(0.082, 0.498, 0.486), radioactiveHighlight, shift * 0.72);
      darkBase = mix(obsidian, vec3(0.016, 0.048, 0.045), shift);
    } else {
      // Mode 7: astral-silver (Fantastic Four HQ -> View All Rules)
      // Dark Titanium (#181C24) -> Brushed Platinum Silver (#7E8A99) + Moonlight Pearl Rim (#E2E8F0)
      vec3 darkTitanium = vec3(0.094, 0.110, 0.141);
      vec3 platinumSilver = vec3(0.494, 0.541, 0.600);
      vec3 pearlRim = vec3(0.886, 0.910, 0.941);

      activeTone = mix(darkTitanium, platinumSilver, shift);
      activeRim = mix(vec3(0.620, 0.665, 0.725), pearlRim, shift);
      darkBase = mix(obsidian, vec3(0.030, 0.035, 0.045), shift);
    }

    vec3 color = mix(darkBase, activeTone, smoothstep(0.24, 0.74, f));
    float rimHighlight = smoothstep(0.56, 0.88, q.x) * (1.0 - cloudAlpha * 0.42);
    color = mix(color, activeRim, rimHighlight * (0.14 + shift * 0.28));

    gl_FragColor = vec4(color * cloudAlpha, cloudAlpha);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export interface CloudShaderRenderer {
  render: (progress: number, timeSeconds: number, mode?: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export function createCloudShaderRenderer(
  canvas: HTMLCanvasElement,
): CloudShaderRenderer | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });

  if (!gl) return null;

  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const posLoc = gl.getAttribLocation(program, 'a_position');
  const progressLoc = gl.getUniformLocation(program, 'u_progress');
  const timeLoc = gl.getUniformLocation(program, 'u_time');
  const resolutionLoc = gl.getUniformLocation(program, 'u_resolution');
  const modeLoc = gl.getUniformLocation(program, 'u_mode');

  gl.useProgram(program);
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const resize = (width: number, height: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const targetW = Math.max(1, Math.floor(width * dpr));
    const targetH = Math.max(1, Math.floor(height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const render = (progress: number, timeSeconds: number, mode = 0) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (progress <= 0.001 || progress >= 0.999) return;

    gl.useProgram(program);
    gl.uniform1f(progressLoc, progress);
    gl.uniform1f(timeLoc, timeSeconds);
    gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
    gl.uniform1f(modeLoc, mode);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const dispose = () => {
    gl.deleteBuffer(positionBuffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
  };

  return { render, resize, dispose };
}

export type CloudTransitionVariant =
  | 'emerald-orange'
  | 'orange-blue'
  | 'emerald-neon'
  | 'amber-gold'
  | 'violet-crimson'
  | 'fantastic-blue'
  | 'emerald-teal'
  | 'astral-silver';

export interface CloudTransitionRequest {
  variant: CloudTransitionVariant;
  onMidpoint: () => void;
}

type TransitionListener = (request: CloudTransitionRequest) => void;

let activeTransitionListener: TransitionListener | null = null;
let isTransitionLocked = false;

function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function registerCloudTransitionListener(
  listener: TransitionListener,
): () => void {
  activeTransitionListener = listener;
  return () => {
    if (activeTransitionListener === listener) {
      activeTransitionListener = null;
    }
    isTransitionLocked = false;
  };
}

export function setCloudTransitionLocked(locked: boolean): void {
  isTransitionLocked = locked;
}

export function isCloudTransitionLocked(): boolean {
  return isTransitionLocked;
}

/**
 * Triggers a smooth ~1000ms WebGL cloud dissolve transition.
 * Invokes `onMidpoint` once at progress >= 0.50 while the cloud veil is thickest.
 * Guards against overlapping triggers and respects `prefers-reduced-motion`.
 */
export function triggerCloudTransition({
  variant,
  onMidpoint,
}: CloudTransitionRequest): void {
  if (prefersReducedMotionNow() || !activeTransitionListener) {
    onMidpoint();
    return;
  }

  if (isTransitionLocked) {
    return;
  }

  activeTransitionListener({ variant, onMidpoint });
}
