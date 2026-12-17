// Tiny shared state between the HTML book (which owns the page turns) and the
// WebGL scene (which draws the boards, page blocks and the sea). Plain mutable
// objects: both sides read them every animation frame, so no React state needed.

const closedAtLoad = typeof document !== "undefined" && document.documentElement.dataset.intro === "closed";

export const bookState = {
  /** Front board angle in radians: π = closed, 0 = open flat. */
  cover: closedAtLoad ? Math.PI : 0,
};

/** The tide clock, advanced by the wave shader. The wave sound follows it. */
export const tide = {
  time: 0,
  updatedAt: 0,
};

// One wave every 8s: a quick run up the sand, then a slow slide back. The
// shader in components/beach/Beach.tsx uses the same timing.
export const WAVE_PERIOD = 8;

const fract = (x: number) => x - Math.floor(x);
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

export function waveAt(time: number) {
  const t = time / WAVE_PERIOD;
  const ph = fract(t);
  const cyc = Math.floor(t);
  const reach = smoothstep(0, 0.3, ph) * (1 - smoothstep(0.36, 1, ph));
  // Same per-wave strength as the shader's hash(vec2(cyc, 3.1)).
  const strength = 0.7 + 0.3 * fract(Math.sin(cyc * 127.1 + 3.1 * 311.7) * 43758.5453);
  return { ph, reach, strength, smoothstep };
}
