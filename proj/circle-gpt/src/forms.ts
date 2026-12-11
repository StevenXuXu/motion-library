import {
  TAU, bloom, comet, disk, ease, ellipsePoint, filament, flicker, keys,
  mix, ramp, ring, ringHalo, sample, star, stroke, trackPoint, type Point,
} from './optics';

const center: Point = [0, 0];
const rings = [52, 105, 165, 224, 284];

const crossing = [
  [40.65, -786, 105], [40.90, -651, 109], [41.08, 83, -20], [41.22, 452, 73],
  [41.49, 353, -140], [41.73, 333, -140], [41.99, 350, -140], [42.15, 399, -137],
  [42.43, 276, -111], [42.72, 180, -98], [43.09, 237, 37], [43.37, 406, -4],
  [43.7, 373, 2], [44.03, 251, 71], [44.35, 170, 79], [44.63, 141, 67],
  [44.98, 64, 90], [45.23, 54, 119], [45.51, 58, 144], [45.78, 86, 193],
  [45.88, 69, 140], [46.01, 9, 19],
] as const;

export const drawResonance = (ctx: CanvasRenderingContext2D, elapsed: number) => {
  const time = elapsed + 1112 / 30;
  const emergence = ease(time, 37.12, 37.34);
  const breadth = keys(time, [[37.07, 0], [37.15, 1], [37.24, 0.61], [37.4, 0.18], [37.91, 0]], ease);
  bloom(ctx, center, 842, breadth * 0.97);
  bloom(ctx, center, 480, breadth * 0.75);
  bloom(ctx, center, 224, breadth * 0.92);

  const foreshorten = keys(time, [[39.59, 1], [39.98, 0.69], [40.47, 0.43],
    [40.75, 0.33], [41.96, 0.33], [42.5, 0.32], [43.65, 0.42],
    [44.36, 0.65], [44.91, 0.94], [45.55, 1]], ease);
  const separation = keys(time, [[41.99, 0], [42.39, 0.85], [42.78, 1], [43.79, 1],
    [44.38, 0.72], [44.87, 0.24], [45.59, 0]], ease);
  const zoom = keys(time, [[37.07, 0.64], [37.27, 0.82], [37.57, 1.02],
    [38.12, 1], [44.3, 1], [44.99, 1.17], [45.43, 2.08], [45.78, 4.77], [46.01, 8.2]], ease);
  const pan = keys(time, [[44.07, 0], [44.92, -198], [45.23, -94], [45.72, 0]], ease) - 165 * separation;
  const cut = 1 - ease(time, 45.84, 46.04);
  const intensity = emergence * cut;
  const spread = 115 * separation;
  const coreCenter: Point = [pan - spread * 2.5, 0];

  for (const [index, radius] of rings.entries()) {
    const ringScale = zoom * (1 - separation * (4 - index) * 0.034);
    const x = pan + (index - 2.5) * spread;
    const rx = radius * ringScale * foreshorten;
    const ry = radius * ringScale * mix(1, 1.07, separation);
    const gain = index === 1 ? 0.96 : 0.98;
    // Alternating blind spots exchange horizontal and vertical as the plane turns.
    const fade = (p: number) => {
      const angle = p * TAU + (index === 1 ? Math.PI / 2 : 0);
      const wave = Math.abs(Math.sin(angle));
      return mix(0.027 + 0.973 * ease(wave, 0.18, 0.79), 0.88, separation * 0.62);
    };
    ringHalo(ctx, [x, 0], rx, ry, 71, intensity * mix(0.12, 0.16, separation));
    ring(ctx, [x, 0], rx, ry, {
      width: gain * Math.min(5, 2.78 * zoom), opacity: intensity * gain,
      glow: 1.57, grain: 0.69, fade,
    });
  }

  bloom(ctx, coreCenter, 149 * Math.sqrt(zoom), 0.38 * intensity);
  star(ctx, coreCenter, 8.6 * zoom, intensity, 0, 1.1);

  const shock = keys(time, [[37.18, 0], [37.34, 1], [37.65, 0.72], [38.04, 0.03], [38.28, 0]], ease);
  const bar = keys(time, [[37.18, 107], [37.46, 356], [38.15, 530]], ease);
  const gap = 185 * ease(time, 37.49, 37.9);
  for (const direction of [1, -1]) {
    filament(ctx, sample((p) => [mix(gap, bar, p) * direction, 0], 0, 1, 36), {
      width: 2.4, opacity: shock * 0.83, glow: 1.5,
      fade: (p) => 0.62 + 0.38 * Math.sin(Math.PI * p) ** 2,
    });
    star(ctx, [bar * direction, 0], 1.8, shock, 13, 1.1);
    for (const offset of [0.64, 0.86]) {
      const x = bar * offset * direction;
      filament(ctx, sample((p) => [x, mix(-58, 58, p)], 0, 1, 16), {
        width: 1.2, opacity: shock * 0.71, glow: 0.62, fade: (p) => Math.sin(Math.PI * p) ** 3,
      });
    }
  }
  const streak = ease(time, 40.65, 40.96) * (1 - ease(time, 45.88, 46.02));
  const trail = keys(time, [[40.9, 0.18], [41.28, 0.28], [41.85, 0.11], [43.4, 0.1],
    [45.15, 0.18], [45.78, 0.22]]);
  comet(ctx, time, (at) => trackPoint(at, crossing), trail,
    keys(time, [[40.9, 2.5], [44.8, 3.9], [45.5, 7], [45.8, 17]]), streak, 0, 0.84);
};

const lens = (
  ctx: CanvasRenderingContext2D, point: Point, radius: number, separation: number, angle: number,
  opacity: number, weight = 0.8, glow = 0,
) => {
  ctx.save();
  ctx.translate(...point);
  ctx.rotate(angle);
  const left: Point = [-separation, 0];
  const right: Point = [separation, 0];
  ctx.save();
  ctx.beginPath();
  ctx.arc(...left, radius, 0, TAU);
  ctx.clip();
  disk(ctx, right, radius, opacity);
  ctx.restore();
  for (const side of [left, right]) {
    ring(ctx, side, radius, radius, {width: weight, opacity: opacity * 0.87, grain: 0.85, glow});
  }
  ctx.restore();
};

const petalPath = (ctx: CanvasRenderingContext2D, length: number, width: number) => {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.22, -width * 0.78, length * 0.70, -width * 0.85, length, 0);
  ctx.bezierCurveTo(length * 0.70, width * 0.85, length * 0.22, width * 0.78, 0, 0);
  ctx.closePath();
};

const petals = (
  ctx: CanvasRenderingContext2D, radius: number, width: number, count: number, angle: number,
  light: readonly [number, number], alpha: number, start: number,
) => {
  for (let index = 0; index < count; index++) {
    const reveal = ease(start, index * 0.034, index * 0.034 + 0.36);
    if (reveal === 0) continue;
    ctx.save();
    ctx.globalAlpha *= alpha * reveal;
    ctx.rotate(angle + index * TAU / count);
    petalPath(ctx, radius * mix(0.71, 1, reveal), width);
    const gradient = ctx.createLinearGradient(0, 0, radius, 0);
    gradient.addColorStop(0, 'rgb(' + light[0] + ',' + light[0] + ',' + light[0] + ')');
    gradient.addColorStop(1, 'rgb(' + light[1] + ',' + light[1] + ',' + light[1] + ')');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();
  }
};

const flower = (ctx: CanvasRenderingContext2D, time: number) => {
  const burst = ease(time, 49.04, 49.53);
  const angle = -1.3 + (time - 49.5) * 0.15;
  const zoom = keys(time, [[49.04, 0.49], [49.27, 1.04], [49.63, 1], [52.94, 1], [53.10, 0.88]], ease);
  const shrink = 1 - ease(time, 53.03, 53.13);
  const pulse = 0.96 + (0.04 * Math.cos((time - 49.5) * TAU * 2 / 3));
  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.globalAlpha = burst * shrink;
  bloom(ctx, center, 461, 0.27);
  for (let index = 0; index < 12; index++) {
    const travel = index * TAU / 12 + angle;
    const petalLength = 737 + 38 * Math.sin(index * Math.PI / 3);
    const petalWidth = 372 + 56 * Math.cos(index * Math.PI / 6);
    ctx.save();
    ctx.rotate(travel);
    petalPath(ctx, petalLength, petalWidth);
    ctx.lineWidth = 11;
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.stroke();
    ctx.lineWidth = 4.8;
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.stroke();
    ctx.lineWidth = 1.75;
    ctx.strokeStyle = 'rgba(255,255,255,0.86)';
    ctx.stroke();
    ctx.restore();
  }
  petals(ctx, 303 * pulse, 106, 12, angle, [171, 231], 1, (time - 49.02) * 2.5);
  petals(ctx, 179, 68, 12, angle + Math.PI / 12, [198, 255], 1, (time - 49.04) * 2.5);
  for (let index = 0; index < 12; index++) {
    const theta = angle + index * TAU / 12;
    const offset = ellipsePoint(theta, 131);
    ring(ctx, offset, 133, 133, {
      width: 1.88, opacity: 0.90 * flicker(time, index), grain: 0.5,
      fade: (p) => 0.57 + 0.43 * Math.sin(p * TAU + theta) ** 2,
    });
    ring(ctx, ellipsePoint(theta, 107), 108, 108, {
      width: 1.27, opacity: 0.70, grain: 0.48,
    });
  }
  ctx.restore();
};

export const drawRosette = (ctx: CanvasRenderingContext2D, elapsed: number) => {
  const time = elapsed + 1382 / 30;
  if (time >= 49.03) flower(ctx, time);
  const reveal = ease(time, 46.96, 47.21);
  const expand = ease(time, 47.87, 48.39);
  const disappear = 1 - ease(time, 49.21, 49.56);
  const twist = keys(time, [[48.69, 0], [48.86, 0.14], [49.03, 1.19], [49.31, 3.7]], ease);
  const visibility = reveal * disappear;
  if (visibility <= 0) return;

  const radius = keys(time, [[46.96, 1], [47.14, 47], [47.38, 66], [47.88, 67],
    [48.11, 104], [48.39, 133]], ease);
  const y = keys(time, [[46.96, 4], [47.11, 25], [47.43, 0], [47.91, 0], [48.08, 28],
    [48.32, 0]], ease);
  const split = mix(0, 100, expand);
  const build = ease(time, 48.76, 49.13);
  const drafts = Math.ceil(23 * build);
  for (let index = drafts; index > 0; index--) {
    const offset = index * 0.015;
    const angle = keys(time - offset, [[48.69, 0], [48.86, 0.14], [49.03, 1.19], [49.31, 3.7]], ease);
    const shift = ellipsePoint(angle - Math.PI / 2, 26 * build);
    const opacity = visibility * (0.47 - index / 65) * build;
    for (const direction of [-1, 1]) {
      ring(ctx, ellipsePoint(angle, (split - index * 1.1) * direction, undefined, ...shift),
        radius, radius, {width: 0.82, opacity, grain: 0.9});
    }
  }
  if (split < 0.1) {
    disk(ctx, [0, y], radius, visibility * 0.96);
    return;
  }
  lens(ctx, [0, y], radius, split, twist, visibility * 0.96,
    0.76 + 8.5 * (ease(time, 48.73, 48.83) - ease(time, 48.9, 49.01)), build * 0.4);
};

const lettering: readonly (readonly Point[])[] = [
  [[-45, -23], [-58, -29], [-72, -17], [-79, 1], [-77, 18], [-65, 23], [-51, 15]],
  [[-46, 4], [-49, 14], [-45, 19], [-37, 12], [-32, 4], [-34, 16], [-30, 18], [-22, 6], [-17, 3], [-14, 6]],
  [[-45, -8], [-43, -10]],
  [[5, 4], [-1, 2], [-10, 11], [-10, 16], [-4, 19], [8, 12], [18, -9], [22, -24],
    [18, -24], [10, -9], [8, 6], [9, 17], [15, 18], [23, 8], [32, 3], [35, 7],
    [30, 11], [22, 11], [23, 18], [32, 21], [42, 16], [53, 9], [62, 9]],
  [[71, 18], [73, 17]],
];

export const drawEnd = (ctx: CanvasRenderingContext2D, elapsed: number) => {
  const time = elapsed + 53.1;
  const ink = ease(time, 53.12, 54.39);
  const fade = 1 - ease(time, 56.72, 56.94) * 0.27;
  const settle = ease(time, 53.14, 53.58);
  const tilt = 0.15 * (1 - ease(time, 53.8, 54.8));
  for (const direction of [-1, 1]) {
    const point = ellipsePoint(tilt, direction * mix(149, 207, settle));
    const radius = mix(278, 266, settle);
    ring(ctx, point, radius, radius, {
      width: 0.94, opacity: fade * mix(0.24, 0.20, settle), grain: 0.65,
      fade: (p) => 0.2 + 0.8 * Math.sin(TAU * p + direction) ** 2,
    });
    const ping = 1 - ease(time, 53.26, 53.57);
    ring(ctx, ellipsePoint(tilt, direction * 158 * ping), 33 * ping, 33 * ping, {
      width: 0.94, opacity: ping * 0.67, grain: 0.75,
    });
  }
  const timings = [[0, 0.27], [0.22, 0.46], [0.46, 0.50], [0.49, 0.93], [0.95, 1]];
  ctx.save();
  ctx.translate(3, -1);
  ctx.rotate(0.045);
  ctx.scale(1, 1.26);
  for (const [index, points] of lettering.entries()) {
    const writing = ramp(ink, timings[index][0], timings[index][1]);
    if (writing === 0) continue;
    const positions = points.map(([x, y], step) => [step / (points.length - 1), x, y] as const);
    const path = sample((p) => trackPoint(p, positions), 0, writing, Math.max(3, Math.ceil(points.length * 8 * writing)));
    stroke(ctx, path, 4.1, 0.16 * fade);
    stroke(ctx, path, index === 2 || index === 4 ? 3.8 : 2.7, 0.95 * fade);
  }
  ctx.restore();
};
