export const WIDTH = 1280;
export const HEIGHT = 720;
export const TAU = 2 * Math.PI;

export type Point = readonly [x: number, y: number];
type Keyframe = readonly [time: number, value: number];
type PointKeyframe = readonly [time: number, x: number, y: number];

const clamp = (value: number) => Math.max(0, Math.min(value, 1));
export const mix = (a: number, b: number, amount: number) => a + (b - a) * amount;
export const ramp = (time: number, from: number, to: number) => clamp((time - from) / (to - from));
export const ease = (time: number, from: number, to: number) => {
  const progress = ramp(time, from, to);
  return progress * progress * (3 - 2 * progress);
};

export const keys = (time: number, values: readonly Keyframe[], curve = ramp): number => {
  const index = values.findIndex(([at]) => time < at);
  if (index === 0) return values[0][1];
  if (index === -1) return values[values.length - 1][1];
  const [start, from] = values[index - 1];
  const [end, to] = values[index];
  return mix(from, to, curve(time, start, end));
};

// Hermite interpolation with time-weighted tangents keeps unevenly spaced
// position keys continuous in both position and velocity.
export const trackPoint = (time: number, points: readonly PointKeyframe[]): Point => {
  const index = points.findIndex(([at]) => time < at);
  if (index === 0) return [points[0][1], points[0][2]];
  if (index === -1) return [points[points.length - 1][1], points[points.length - 1][2]];
  const previous = points[Math.max(0, index - 2)];
  const from = points[index - 1];
  const to = points[index];
  const next = points[Math.min(points.length - 1, index + 1)];
  const t = ramp(time, from[0], to[0]);
  const duration = to[0] - from[0];
  const coordinate = (axis: 1 | 2) => {
    const a = (to[axis] - previous[axis]) * duration / (to[0] - previous[0]);
    const b = (next[axis] - from[axis]) * duration / (next[0] - from[0]);
    return mix(from[axis], to[axis], t * t * (3 - 2 * t)) + t * (1 - t) * ((1 - t) * a - t * b);
  };
  return [coordinate(1), coordinate(2)];
};

export const ellipsePoint = (
  angle: number, rx: number, ry = rx, x = 0, y = 0, tilt = 0,
): Point => {
  const u = Math.cos(angle) * rx;
  const v = Math.sin(angle) * ry;
  return [
    x + u * Math.cos(tilt) - v * Math.sin(tilt),
    y + u * Math.sin(tilt) + v * Math.cos(tilt),
  ];
};

export const sample = (position: (t: number) => Point, from: number, to: number, count: number): Point[] =>
  Array.from({length: count + 1}, (_, index) => position(mix(from, to, index / count)));

const white = (opacity: number) => 'rgba(255,255,255,' + clamp(opacity) + ')';

export const disk = (ctx: CanvasRenderingContext2D, [x, y]: Point, radius: number, opacity = 1, shade = 255) => {
  if (radius <= 0 || opacity <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fillStyle = shade === 255
    ? white(opacity)
    : 'rgba(' + shade + ',' + shade + ',' + shade + ',' + clamp(opacity) + ')';
  ctx.fill();
};

export const bloom = (
  ctx: CanvasRenderingContext2D, [x, y]: Point, radius: number, opacity: number,
) => {
  if (radius <= 0 || opacity <= 0) return;
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, white(opacity));
  light.addColorStop(0.16, white(opacity * 0.65));
  light.addColorStop(0.38, white(opacity * 0.23));
  light.addColorStop(0.7, white(opacity * 0.045));
  light.addColorStop(1, white(0));
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
};

export const stroke = (
  ctx: CanvasRenderingContext2D, points: readonly Point[], width: number, opacity: number,
) => {
  if (points.length < 2 || width <= 0 || opacity <= 0) return;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.lineWidth = width;
  ctx.strokeStyle = white(opacity);
  ctx.stroke();
};

const softStroke = (
  ctx: CanvasRenderingContext2D, points: readonly Point[], width: number, opacity: number, glow: number,
) => {
  if (glow > 0) {
    stroke(ctx, points, width + 36 * glow, opacity * 0.022);
    stroke(ctx, points, width + 19 * glow, opacity * 0.04);
    stroke(ctx, points, width + 9 * glow, opacity * 0.08);
    stroke(ctx, points, width + 4 * glow, opacity * 0.18);
  }
  stroke(ctx, points, width, opacity);
};

const hash = (seed: number) => {
  const mixed = Math.imul(seed ^ 0x9e3779b9, 0x21f0aaad);
  return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296;
};

export const flicker = (time: number, seed: number) =>
  0.92 + 0.055 * Math.sin(time * 13.3 + seed) + 0.025 * Math.sin(time * 34.7 + seed * 8);

type LineOptions = {
  width?: number;
  opacity?: number;
  glow?: number;
  grain?: number;
  fade?: (position: number) => number;
};

// The continuous core and the grain share the same sampled path. The taper is
// applied in short sections so the fine line keeps its detail under the glow.
export const filament = (ctx: CanvasRenderingContext2D, points: readonly Point[], {
  width = 1, opacity = 1, glow = 0, grain = 0, fade,
}: LineOptions = {}) => {
  if (opacity <= 0 || points.length < 2) return;
  if (fade) {
    const span = points.length - 1;
    const step = Math.max(2, Math.floor(span / 16));
    for (let i = 0; i < span; i += step) {
      const end = Math.min(i + step, span);
      softStroke(ctx, points.slice(i, end + 1), width, opacity * fade((i + end) / (2 * span)), glow);
    }
  } else {
    softStroke(ctx, points, width, opacity, glow);
  }

  if (grain === 0) return;
  const span = points.length - 1;
  for (let i = 0; i < span; i++) {
    const amount = hash(i * 151 + 17);
    if (amount > 0.53) continue;
    const [x, y] = points[i];
    const [nextX, nextY] = points[i + 1];
    const along = hash(i + 817);
    const glint = amount < 0.075;
    disk(ctx, [mix(x, nextX, along), mix(y, nextY, along)],
      glint ? 1.28 : 0.38 + amount,
      opacity * grain * (fade ? fade(i / span) : 1) * (glint ? 0.96 : 0.27 + amount));
  }
};

export const ring = (
  ctx: CanvasRenderingContext2D, center: Point, rx: number, ry: number, options: LineOptions, tilt = 0,
) => {
  if (rx <= 0 || ry <= 0) return;
  const points = sample((angle) => ellipsePoint(angle, rx, ry, ...center, tilt), 0, TAU, 144);
  filament(ctx, points, options);
};

export const ringHalo = (
  ctx: CanvasRenderingContext2D, [x, y]: Point, rx: number, ry: number, spread: number, opacity: number,
) => {
  if (rx <= 0 || ry <= 0 || opacity <= 0) return;
  const depth = Math.min(spread, rx);
  const outer = rx + depth;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const glow = ctx.createRadialGradient(0, 0, rx - depth, 0, 0, outer);
  glow.addColorStop(0, white(0));
  glow.addColorStop(0.25, white(opacity * 0.17));
  glow.addColorStop(0.5, white(opacity));
  glow.addColorStop(0.75, white(opacity * 0.17));
  glow.addColorStop(1, white(0));
  ctx.fillStyle = glow;
  ctx.fillRect(-outer, -outer, outer * 2, outer * 2);
  ctx.restore();
};

export const star = (
  ctx: CanvasRenderingContext2D, point: Point, core: number, opacity: number, spikes = 0, glow = 1,
) => {
  if (opacity <= 0) return;
  const [x, y] = point;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  bloom(ctx, point, (10 + core * 9) * glow, opacity * 0.53);
  bloom(ctx, point, (3 + core * 2.7) * glow, opacity * 0.81);
  disk(ctx, point, core, opacity);
  if (spikes > 0) {
    filament(ctx, [[x - spikes, y], [x - spikes / 2, y], point, [x + spikes / 2, y], [x + spikes, y]], {
      width: 0.72, opacity: opacity * 0.76,
      fade: (t) => Math.sin(Math.PI * t) ** 2,
    });
    filament(ctx, [[x, y - spikes * 0.89], [x, y - spikes * 0.44], point, [x, y + spikes * 0.44], [x, y + spikes * 0.89]], {
      width: 0.72, opacity: opacity * 0.69,
      fade: (t) => Math.sin(Math.PI * t) ** 2,
    });
  }
  ctx.restore();
};

export const comet = (
  ctx: CanvasRenderingContext2D, time: number, position: (t: number) => Point,
  tailSeconds: number, core: number, opacity: number, spikes = 0, glow = 1,
) => {
  if (opacity <= 0) return;
  filament(ctx, sample(position, time - tailSeconds, time, 72), {
    width: core * 0.47, glow: 0.23 * glow, grain: 0.92, opacity: opacity * 0.87,
    fade: (t) => t ** 1.5,
  });
  star(ctx, position(time), core, opacity, spikes, glow);
};

export const drawSpace = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = '#020202';
  ctx.fillRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT);
  ctx.save();
  ctx.scale(1.12, 0.96);
  const shade = ctx.createRadialGradient(0, 0, 40, 0, 0, 530);
  shade.addColorStop(0, '#101010');
  shade.addColorStop(0.35, '#0d0d0d');
  shade.addColorStop(0.76, '#080808');
  shade.addColorStop(1, '#020202');
  ctx.fillStyle = shade;
  ctx.fillRect(-WIDTH / 2, -HEIGHT / 2 / 0.96, WIDTH, HEIGHT / 0.96);
  ctx.restore();
  for (let index = 0; index < 5700; index++) {
    const x = (hash(index * 17 + 516) - 0.5) * WIDTH;
    const y = (hash(index * 31 + 611) - 0.5) * HEIGHT;
    const size = hash(index * 11 + 103) ** 9;
    const dim = 0.65 + 0.35 * (1 - clamp(Math.hypot(x, y) / 580));
    disk(ctx, [x, y], 0.23 + size * 0.84, dim * (0.022 + size * 0.5));
  }
};
