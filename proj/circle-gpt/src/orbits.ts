import {
  TAU, bloom, comet, disk, ease, ellipsePoint, filament, flicker, keys,
  mix, ring, ringHalo, sample, star, trackPoint, type Point,
} from './optics';

const center: Point = [0, 0];

const openingRadius = [
  [0, 47], [4.45, 47], [5.45, 82], [6.12, 158], [6.78, 216], [9.18, 216],
  [9.78, 155], [10.34, 136], [11.34, 102], [12.02, 100], [13.73, 100],
] as const;
const openingAngle = [
  [0, -2.16], [4.55, -2.16], [5.5, -2.33], [6.11, -2.19], [6.52, -2.07],
  [6.78, -1.77], [7.2, -1.3], [7.6, -0.36], [7.81, 0.48], [8.3, 3.03],
  [8.64, 3.2], [8.93, 3.52], [9.26, 3.88], [9.76, 4.1], [10.27, 4.20],
  [10.8, 4.39], [11.2, 4.78], [11.67, 5.65], [12.05, 5.9],
  [12.83, 8.22], [13.36, 9.66], [13.75, 10.72],
] as const;

export const drawOpening = (ctx: CanvasRenderingContext2D, time: number) => {
  const first = ease(time, 1.67, 2.06);
  const second = ease(time, 2.5, 2.9);
  const tail = keys(time, [[4.54, 0], [5.2, 0.17], [6.62, 0.37], [7.68, 0.71],
    [8.35, 0.59], [9.35, 0.32], [10.25, 0.19], [11.2, 0.11], [12.15, 0.34], [13.25, 0.14]]);
  const cometFade = 1 - ease(time, 13.28, 13.74);
  for (const [index, reveal] of [first, second].entries()) {
    const position = (t: number) => ellipsePoint(keys(t, openingAngle) + index * Math.PI, keys(t, openingRadius));
    comet(ctx, time, position, tail, 2.8, reveal * cometFade * flicker(time, index), 12, 0.91);
  }

  const circleReveal = ease(time, 11.72, 12.20);
  const split = ease(time, 13.72, 14.28);
  const rotate = keys(time, [[14.57, 0], [15.24, 0.32], [15.88, 1.9],
    [16.54, 3.15], [17.54, 4.74], [18.56, 6.18], [18.94, 7.11]]);
  const duplicate = ease(time, 15.54, 16.23);
  const collapse = ease(time, 18.70, 19.18);
  const flash = keys(time, [[13.42, 0], [14.01, 1], [14.55, 0.04], [15.55, 0.04],
    [15.87, 0.26], [16.37, 0.03], [18.39, 0.03], [18.93, 0.52], [19.19, 0.23]], ease);
  const radius = mix(100, 43, collapse);
  for (let index = 0; index < 4; index++) {
    const isCopy = index >= 2;
    const extraAngle = isCopy ? duplicate * Math.PI / 2 : 0;
    const orbit = (split * 66 - duplicate * 8) * (1 - collapse);
    const ringCenter = ellipsePoint((index % 2) * Math.PI + rotate + extraAngle, orbit);
    const alpha = circleReveal * (isCopy ? duplicate * 0.65 : 0.86)
      * (index === 0 ? 1 : split) * (1 - ease(time, 19.03, 19.2));
    ringHalo(ctx, ringCenter, radius, radius, 116, alpha * flash * 0.69);
    ring(ctx, ringCenter, radius, radius, {
      width: 1.55 + flash * 2.75,
      opacity: alpha * (1.15 - duplicate * 0.12),
      glow: flash * 2.1,
      grain: 0.94,
      fade: (fraction) => 0.55 + 0.45 * Math.sin(TAU * fraction + index + time * 2) ** 2,
    });
  }
  const seed = ease(time, 18.96, 19.2);
  bloom(ctx, center, 109, seed * 0.77);
  disk(ctx, center, 50 * seed, seed);
};

const spiralPose = (time: number) => {
  const radius = keys(time, [[20.52, 290], [20.86, 279], [21.19, 264], [21.5, 220],
  [21.88, 103], [22.26, 22], [22.56, 0]]);
  const angle = keys(time, [[20.52, Math.PI / 2], [20.76, 1.93], [21, 3.65],
    [21.27, 5.68], [21.5, 6.66], [21.78, 7.61], [22.13, 8.59], [22.56, 9.68]]);
  return {
    point: ellipsePoint(angle, radius),
    size: keys(time, [[20.52, 41], [21, 83], [21.48, 160], [22, 171],
      [22.52, 177], [22.85, 149], [23.13, 31]], ease),
  };
};

export const drawSpiral = (ctx: CanvasRenderingContext2D, elapsed: number) => {
  const time = elapsed + 19.2;
  if (time <= 20.52) {
    const drop = keys(time, [[19.2, 0], [19.65, 0], [19.91, 158], [20.11, 289],
      [20.19, 282], [20.26, 290], [20.52, 290]], ease);
    const radius = keys(time, [[19.2, 50], [19.81, 50], [20.11, 41], [20.52, 41]]);
    const leftover = 1 - ease(time, 19.2, 19.46);
    bloom(ctx, [0, drop], 109, leftover * 0.77);
    ring(ctx, [0, drop], radius + 1.5 + leftover * 4, radius + 2, {
      opacity: 0.54 * (1 - ease(time, 20, 20.14)), grain: 0.9,
    });
    disk(ctx, [0, drop], radius, 1);
    return;
  }

  const head = spiralPose(time);
  // Freeze the earlier samples as the leading disk reaches the centre.
  const latest = mix(time, 22.56, ease(time, 22.28, 22.56));
  const count = 31;
  for (let index = 0; index < count; index++) {
    const fraction = index / count;
    const at = mix(20.52, latest, fraction);
    if (latest - at < 0.018) continue;
    const echo = spiralPose(at);
    const fill = 1 - ease(time, 22.65 + fraction * 0.33, 22.89 + fraction * 0.22);
    const outline = 1 - ease(time, 22.88 + fraction * 0.11, 23.12);
    disk(ctx, echo.point, echo.size, fill, Math.round(mix(40, 245, fraction ** 1.03)));
    ring(ctx, echo.point, echo.size, echo.size, {opacity: outline * (0.20 + fraction * 0.28), grain: 0.54});
  }
  const solar = ease(time, 22.91, 23.13);
  bloom(ctx, center, 128, solar * 0.48);
  disk(ctx, head.point, head.size, 1 - solar * 0.36);
};

const systemRadii = [130, 198, 266, 333];
const projectedRadii = [[285, 102], [500, 163], [659, 218], [824, 257]] as const;
const projectedCenters: readonly Point[] = [[156, 3], [196, 33], [214, 51], [224, 69]];

const projectedOrbit = (angle: number, index: number) => {
  const [x, y] = projectedCenters[index];
  const [rx, ry] = projectedRadii[index];
  return ellipsePoint(angle, rx, ry, x, y, 0.185);
};

const projectedWeight = (angle: number) => {
  const horizontal = (1 - Math.cos(angle)) / 2;
  const lowerArc = ease(horizontal, 0.06, 0.55) * 0.21;
  const upperArc = lowerArc * ease(horizontal, 0.22, 0.70);
  return ease(horizontal, 0.22, 0.99) * 0.79 + (Math.sin(angle) < 0 ? upperArc : lowerArc);
};

const meridians = [
  [[0, 168, -220], [0.15, 27, -220], [0.35, -97, -128], [0.55, -117, 5],
    [0.8, -72, 141], [1, 42, 247]],
  [[0, 172, -209], [0.19, 96, -128], [0.39, 44, -14], [0.61, 12, 105],
    [0.84, 13, 189], [1, 38, 252]],
] as const;

const tiltedPlanet = (ctx: CanvasRenderingContext2D, point: Point, size: number, alpha: number, phase: number) => {
  bloom(ctx, point, 115 * size, 0.2 * alpha);
  star(ctx, point, 5.2 * size, alpha, 0, 1.15);
  for (const scale of [0.54, 1]) {
    ring(ctx, point, size * 50 * scale, size * 18 * scale, {
      width: 1.18, opacity: alpha * 0.66, glow: 0.72, grain: 0.22,
      fade: (p) => 0.21 + 0.79 * Math.sin(p * TAU + phase + scale * 0.5) ** 2,
    }, 0.28);
  }
};

export const drawSystem = (ctx: CanvasRenderingContext2D, elapsed: number) => {
  const time = elapsed + 694 / 30;
  const deployment = keys(time, [[23.13, 0.32], [23.28, 0.58], [23.46, 1.035], [23.7, 1]], ease);
  const tilt = ease(time, 27.97, 28.32);
  const exit = 1 - ease(time, 31.91, 32.067);
  const angleTime = time - 23.13;
  bloom(ctx, [-445, -42], 278, tilt * exit * 0.19);
  bloom(ctx, [20, 0], 322, tilt * exit * 0.13);

  const golden = [
    {angle: 5.37, speed: 1.08, size: 3.4},
    {angle: 2.74, speed: 0.65, size: 2.6},
    {angle: 4.23, speed: -0.48, size: 7.3},
  ];
  for (const [index, radius] of systemRadii.entries()) {
    const orbitRadius = radius * deployment;
    const orbit = (angle: number): Point => {
      const [x0, y0] = ellipsePoint(angle, orbitRadius);
      const [x1, y1] = projectedOrbit(angle, index);
      return [mix(x0, x1, tilt), mix(y0, y1, tilt)];
    };
    ringHalo(ctx, center, orbitRadius, orbitRadius, 51, (1 - tilt) * exit * (0.085 - index * 0.012));
    filament(ctx, sample(orbit, 0, TAU, 172), {
      width: mix(1.44, index === 3 || index === 0 ? 2.5 : 1.6, tilt),
      opacity: mix(0.76 - index * 0.127, index === 3 || index === 0 ? 0.97 : 0.49, tilt) * exit,
      glow: mix(0.64, 1.48, tilt), grain: mix(0.72, 0.31, tilt),
      fade: (p) => mix(0.57 + 0.43 * Math.sin(p * TAU + index) ** 2, projectedWeight(p * TAU), tilt),
    });
    const planet = golden[index];
    if (planet) {
      const angle = planet.angle + angleTime * planet.speed;
      const point = orbit(angle);
      disk(ctx, point, planet.size, (1 - tilt) * exit * deployment);
    }
  }
  const projectedTime = time - 29.9;
  const largePlanet = ellipsePoint(1.18 + projectedTime * 1.72, 489, 170, 230, 36, 0.04);
  const smallPlanet = projectedOrbit(3.54 + projectedTime * 2.17, 2);
  tiltedPlanet(ctx, largePlanet, 1.56, tilt * exit, time);
  tiltedPlanet(ctx, smallPlanet, 0.81, tilt * exit * 0.85, time);

  const sun: Point = [mix(0, 119, tilt), mix(0, 14, tilt)];
  bloom(ctx, sun, 196, 0.39 * (1 - tilt) * exit);
  ring(ctx, sun, 60 * deployment, 60 * deployment, {
    width: 1.8, opacity: (1 - tilt) * exit * 0.74, glow: 0.9, grain: 0.38,
  });
  star(ctx, sun, mix(20, 2.2, tilt), exit * (1 - tilt * 0.48), 0, 1);

  // The edge-on great circles and the small atom turn with the orbital plane.
  for (const [index, path] of meridians.entries()) {
    filament(ctx, sample((p) => trackPoint(p, path), 0, 1, 104), {
      width: 2.4, opacity: tilt * exit * (index === 0 ? 0.85 : 0.93), glow: 1.6, grain: 0.37,
      fade: (p) => Math.sin(p * Math.PI) ** 1.6,
    });
  }
  for (let index = 0; index < 3; index++) {
    ring(ctx, sun, 42, 9, {
      width: 1.2, opacity: tilt * exit * 0.83, glow: 0.54, grain: 0.31,
      fade: (p) => 0.3 + 0.7 * Math.sin(p * TAU + time * 3 + index) ** 2,
    }, index * Math.PI / 3 + 0.23);
  }
};

const cometPositions = [
  [31.88, -528, -196], [32.10, -520, -80], [32.31, -135, -283],
  [32.53, 270, -277], [32.89, 509, -90], [33.18, 508, 110],
  [33.42, 358, 240], [33.68, 209, 172], [33.93, 0, 0], [34.02, -81, -96],
  [34.24, -106, -118], [34.47, -275, -172], [34.68, -413, -35],
  [34.83, -344, 148], [35.03, -29, 33], [35.23, 254, -162],
  [35.45, 393, -78], [35.76, 411, 50], [36.00, 192, 159],
  [36.14, 66, 47], [36.25, 0, 0],
] as const;

export const drawBinary = (ctx: CanvasRenderingContext2D, elapsed: number) => {
  const time = elapsed + 962 / 30;
  const opacity = ease(time, 32.04, 32.11) * (1 - ease(time, 36.09, 36.26));
  const tail = keys(time, [[32.05, 0.135], [32.43, 0.29], [33.4, 0.37], [33.93, 0.55], [34.1, 0.46],
    [35.12, 0.36], [35.8, 0.22], [36.1, 0.24]]);
  for (const direction of [1, -1]) {
    comet(ctx, time, (at) => {
      const [x, y] = trackPoint(at, cometPositions);
      return [x * direction, y * direction];
    }, tail, 4.7, opacity, 0, 1.8);
  }
  const flare = keys(time, [[33.78, 0], [34.02, 0.76], [34.2, 0], [34.86, 0],
    [35.04, 0.36], [35.31, 0], [36.14, 0], [36.24, 0.46], [36.47, 0]], ease);
  bloom(ctx, center, 286, flare);
  star(ctx, center, 2.1, flare * ease(time, 36.1, 36.27), 0, 1.3);
};
