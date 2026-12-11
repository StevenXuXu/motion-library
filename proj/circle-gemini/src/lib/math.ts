export const WIDTH = 1920;
export const HEIGHT = 1080;
export const CX = WIDTH / 2;
export const CY = HEIGHT / 2;
export const FPS = 24;
export const TOTAL_FRAMES = 1368; // 57.00s @ 24fps

export const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const invLerp = (a: number, b: number, v: number): number =>
  a === b ? 0 : clamp((v - a) / (b - a), 0, 1);

export const remap = (
  v: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  easing?: (t: number) => number,
): number => {
  const t = invLerp(inMin, inMax, v);
  return lerp(outMin, outMax, easing ? easing(t) : t);
};

export const smoothstep = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

export const smootherstep = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
};

export const easeInQuad = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c;
};

export const easeOutQuad = (t: number): number => {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c);
};

export const easeInOutQuad = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
};

export const easeInCubic = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * c;
};

export const easeOutCubic = (t: number): number => {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
};

export const easeInOutCubic = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const easeInQuart = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * c * c;
};

export const easeOutQuart = (t: number): number => {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 4);
};

export const easeInOutQuart = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
};

export const easeInExpo = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c === 0 ? 0 : Math.pow(2, 10 * c - 10);
};

export const easeOutExpo = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
};

export const easeInOutSine = (t: number): number => {
  const c = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * c) - 1) / 2;
};

export const easeOutBack = (t: number, s = 1.70158): number => {
  const c = clamp(t, 0, 1) - 1;
  return 1 + (s + 1) * c * c * c + s * c * c;
};

// Deterministic hash & 1D value noise for shimmering stardust/rings
export const hash1D = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export const valueNoise1D = (x: number): number => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash1D(i), hash1D(i + 1), u);
};

export const fbm1D = (x: number, octaves = 3): number => {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise1D(x * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return value / norm;
};

export interface TimedPoint {
  t: number;
  x: number;
  y: number;
}

/**
 * Evaluates a smooth Catmull-Rom spline over timed 2D control points.
 * Uses non-uniform chord parameterization in t so timing matches exact frames.
 */
export const evalTimedSpline = (
  pts: readonly TimedPoint[],
  t: number,
): {x: number; y: number} => {
  if (pts.length === 0) return {x: CX, y: CY};
  if (t <= pts[0].t) return {x: pts[0].x, y: pts[0].y};
  const last = pts[pts.length - 1];
  if (t >= last.t) return {x: last.x, y: last.y};

  let idx = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    if (t >= pts[i].t && t <= pts[i + 1].t) {
      idx = i;
      break;
    }
  }

  const p0 = pts[Math.max(0, idx - 1)];
  const p1 = pts[idx];
  const p2 = pts[idx + 1];
  const p3 = pts[Math.min(pts.length - 1, idx + 2)];

  const dt = p2.t - p1.t || 1;
  const u = (t - p1.t) / dt;
  const u2 = u * u;
  const u3 = u2 * u;

  // Catmull-Rom tangents scaled for segment dt
  const m1x =
    idx === 0
      ? p2.x - p1.x
      : ((p2.x - p0.x) / Math.max(0.001, p2.t - p0.t)) * dt;
  const m1y =
    idx === 0
      ? p2.y - p1.y
      : ((p2.y - p0.y) / Math.max(0.001, p2.t - p0.t)) * dt;

  const m2x =
    idx + 1 === pts.length - 1
      ? p2.x - p1.x
      : ((p3.x - p1.x) / Math.max(0.001, p3.t - p1.t)) * dt;
  const m2y =
    idx + 1 === pts.length - 1
      ? p2.y - p1.y
      : ((p3.y - p1.y) / Math.max(0.001, p3.t - p1.t)) * dt;

  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;

  return {
    x: h00 * p1.x + h10 * m1x + h01 * p2.x + h11 * m2x,
    y: h00 * p1.y + h10 * m1y + h01 * p2.y + h11 * m2y,
  };
};

export interface TimedScalar {
  t: number;
  v: number;
}

export const evalTimedScalar = (
  pts: readonly TimedScalar[],
  t: number,
): number => {
  if (pts.length === 0) return 0;
  if (t <= pts[0].t) return pts[0].v;
  const last = pts[pts.length - 1];
  if (t >= last.t) return last.v;

  let idx = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    if (t >= pts[i].t && t <= pts[i + 1].t) {
      idx = i;
      break;
    }
  }
  const p0 = pts[Math.max(0, idx - 1)];
  const p1 = pts[idx];
  const p2 = pts[idx + 1];
  const p3 = pts[Math.min(pts.length - 1, idx + 2)];
  const dt = p2.t - p1.t || 1;
  const u = (t - p1.t) / dt;
  const u2 = u * u;
  const u3 = u2 * u;

  const m1 =
    idx === 0
      ? p2.v - p1.v
      : ((p2.v - p0.v) / Math.max(0.001, p2.t - p0.t)) * dt;
  const m2 =
    idx + 1 === pts.length - 1
      ? p2.v - p1.v
      : ((p3.v - p1.v) / Math.max(0.001, p3.t - p1.t)) * dt;

  return (
    (2 * u3 - 3 * u2 + 1) * p1.v +
    (u3 - 2 * u2 + u) * m1 +
    (-2 * u3 + 3 * u2) * p2.v +
    (u3 - u2) * m2
  );
};
