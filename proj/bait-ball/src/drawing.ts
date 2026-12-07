import {clamp, Flock, generator, mix, predatorAt, smooth, type Rule, type Vector} from './flock';

type Context = CanvasRenderingContext2D;
type Point = {x: number; y: number; depth: number; scale: number};
type Project = (x: number, y: number, z: number) => Point;
export type Shot = 'opening' | 'pressure' | 'reveal' | 'ending' | Rule;

const WIDTH = 1920;
const HEIGHT = 1080;

const sky = (() => {
  const random = generator(1539);
  return Array.from({length: 350}, () => ({
    x: random() * 2010 - 45,
    y: random() * 1140 - 30,
    radius: 0.4 + random() ** 4 * 2.3,
    phase: random() * Math.PI * 2,
    alpha: 0.14 + random() * 0.42,
  }));
})();

// A few large, out-of-focus particles in the foreground give the water depth.
const motes = (() => {
  const random = generator(4211);
  return Array.from({length: 13}, () => ({
    x: random() * 2100 - 90,
    y: random() * 1240 - 80,
    radius: 7 + random() * 17,
    drift: 5 + random() * 9,
    phase: random() * Math.PI * 2,
    alpha: 0.028 + random() * 0.04,
  }));
})();

// Light shafts are pre-rendered once, then drawn additively with a slow sway.
const shafts = [
  {offset: -430, width: 190, length: 1010, phase: 0.4, alpha: 0.05},
  {offset: -120, width: 330, length: 1150, phase: 2.1, alpha: 0.066},
  {offset: 190, width: 170, length: 930, phase: 4.0, alpha: 0.046},
  {offset: 450, width: 250, length: 1070, phase: 5.3, alpha: 0.052},
];
let shaftSprites: HTMLCanvasElement[] | null = null;

const buildShaftSprites = () => shafts.map(({width, length}) => {
  const pad = 24;
  const sprite = document.createElement('canvas');
  sprite.width = Math.ceil(width + pad * 2);
  sprite.height = Math.ceil(length);
  const g = sprite.getContext('2d');
  if (!g) return sprite;
  const across = g.createLinearGradient(pad, 0, pad + width, 0);
  across.addColorStop(0, 'rgba(140,206,228,0)');
  across.addColorStop(0.5, 'rgba(140,206,228,1)');
  across.addColorStop(1, 'rgba(140,206,228,0)');
  g.fillStyle = across;
  g.fillRect(pad, 0, width, length);
  g.globalCompositeOperation = 'destination-in';
  const down = g.createLinearGradient(0, 0, 0, length);
  down.addColorStop(0, 'rgba(0,0,0,1)');
  down.addColorStop(0.5, 'rgba(0,0,0,0.42)');
  down.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = down;
  g.fillRect(0, 0, sprite.width, length);
  return sprite;
});

// Fine film grain, applied over the finished frame, keeps the dark gradients
// from banding in the encoded video.
const grainPatterns = new WeakMap<Context, CanvasPattern>();
const grain = (ctx: Context, time: number) => {
  let pattern = grainPatterns.get(ctx);
  if (!pattern) {
    const size = 160;
    const tile = document.createElement('canvas');
    tile.width = size;
    tile.height = size;
    const g = tile.getContext('2d');
    if (!g) return;
    const image = g.createImageData(size, size);
    const random = generator(7919);
    for (let i = 0; i < size * size; i++) {
      const value = random();
      image.data[i * 4] = image.data[i * 4 + 1] = image.data[i * 4 + 2] = value > 0.5 ? 255 : 0;
      image.data[i * 4 + 3] = Math.abs(value - 0.5) * 2 * 4;
    }
    g.putImageData(image, 0, 0);
    const created = ctx.createPattern(tile, 'repeat');
    if (!created) return;
    pattern = created;
    grainPatterns.set(ctx, created);
  }
  const step = Math.floor(time * 30);
  ctx.save();
  ctx.translate(-(step * 53) % 160, -(step * 97) % 160);
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, WIDTH + 160, HEIGHT + 160);
  ctx.restore();
};

export const projectCamera = (cx: number, cy: number, zoom: number, yaw: number, pitch: number): Project => {
  const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
  const cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
  return (x, y, z) => {
    const side = x * cosYaw - z * sinYaw;
    const away = z * cosYaw + x * sinYaw;
    const up = y * cosPitch - away * sinPitch;
    const depth = away * cosPitch + y * sinPitch;
    const scale = zoom * 11 / Math.max(4.5, 11 + depth);
    return {x: cx + side * scale, y: cy - up * scale, depth, scale};
  };
};

const line = (ctx: Context, a: Point, b: Point) => {
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
};

export const haze = (ctx: Context, x: number, y: number, radius: number, color: string, alpha: number) => {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(${color},${alpha})`);
  gradient.addColorStop(0.42, `rgba(${color},${alpha * 0.35})`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
};

// `unit` scales the shafts from the 1080-pixel reference height to the canvas.
export const drawLightShafts = (ctx: Context, time: number, cx: number, energy: number, unit = 1) => {
  const sprites = shaftSprites ??= buildShaftSprites();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  shafts.forEach(({offset, phase, alpha}, i) => {
    const sway = Math.sin(time * 0.17 + phase) * 46;
    ctx.globalAlpha = alpha * (0.55 + 0.45 * Math.sin(time * 0.29 + phase * 1.7)) * (0.62 + energy * 0.38);
    ctx.save();
    ctx.translate(cx + (offset + sway) * unit, -40 * unit);
    ctx.rotate(-0.2 + Math.sin(time * 0.11 + phase) * 0.03);
    ctx.scale(unit, unit);
    ctx.drawImage(sprites[i], -sprites[i].width / 2, 0);
    ctx.restore();
  });
  ctx.restore();
};

const background = (ctx: Context, time: number, cx: number, cy: number, energy: number) => {
  // Light falls from the surface: brighter water above, ink below.
  const water = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  water.addColorStop(0, '#051a27');
  water.addColorStop(0.46, '#030d17');
  water.addColorStop(1, '#010509');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  haze(ctx, cx, cy, 990, '13, 57, 77', 0.34 + energy * 0.2);
  haze(ctx, cx + 280, cy - 180, 640, '21, 72, 97', 0.09 + energy * 0.18);
  haze(ctx, cx * 0.92, -170, 980, '38, 118, 148', 0.2 + energy * 0.08);
  drawLightShafts(ctx, time, cx, energy);

  for (const speck of sky) {
    const x = (speck.x + time * (3 + 2 * speck.radius) + 2010) % 2010 - 45;
    const y = speck.y + Math.sin(time * 0.3 + speck.phase) * 14;
    const glint = 0.62 + 0.38 * Math.cos(time * 0.8 + speck.phase);
    ctx.fillStyle = `rgba(123,188,207,${speck.alpha * glint * (0.29 + energy * 0.49)})`;
    ctx.beginPath();
    ctx.arc(x, y, speck.radius * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const mote of motes) {
    const x = (mote.x + time * mote.drift + 2100) % 2100 - 90;
    const y = mote.y + Math.sin(time * 0.21 + mote.phase) * 26;
    haze(ctx, x, y, mote.radius, '150,212,230', mote.alpha * (0.7 + 0.3 * Math.sin(time * 0.5 + mote.phase)));
  }

  const vignette = ctx.createRadialGradient(WIDTH / 2, HEIGHT * 0.48, 520, WIDTH / 2, HEIGHT * 0.48, 1180);
  vignette.addColorStop(0, 'rgba(0,3,8,0)');
  vignette.addColorStop(1, 'rgba(0,3,8,0.6)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
};

const cage = (ctx: Context, project: Project, opacity: number) => {
  const vertices = [
    project(-4.3, -2.35, -2.8), project(4.3, -2.35, -2.8),
    project(4.3, 2.35, -2.8), project(-4.3, 2.35, -2.8),
    project(-4.3, -2.35, 2.8), project(4.3, -2.35, 2.8),
    project(4.3, 2.35, 2.8), project(-4.3, 2.35, 2.8),
  ];
  // Edges recede into the water: near lines are crisp, far ones fade.
  const fade = (depth: number) => clamp(0.16 + (3.2 - depth) * 0.131, 0.12, 1);
  const edge = (a: Point, b: Point, strength: number) => {
    const stroke = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    stroke.addColorStop(0, `rgba(104,158,184,${opacity * strength * fade(a.depth)})`);
    stroke.addColorStop(1, `rgba(104,158,184,${opacity * strength * fade(b.depth)})`);
    ctx.strokeStyle = stroke;
    ctx.beginPath();
    line(ctx, a, b);
    ctx.stroke();
  };
  ctx.lineWidth = 1.25;
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [7, 4]]) {
    edge(vertices[a], vertices[b], 0.34);
  }
  ctx.lineWidth = 1;
  for (let x = -3.5; x <= 4; x++) edge(project(x, -2.35, -2.8), project(x, -2.35, 2.8), 0.13);
  for (let z = -2; z <= 2; z++) edge(project(-4.3, -2.35, z), project(4.3, -2.35, z), 0.13);
};

const arrow = (ctx: Context, a: Point, b: Point, color: string, opacity: number, weight = 2) => {
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.lineWidth = weight;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.beginPath();
  line(ctx, a, b);
  ctx.moveTo(b.x - 12 * Math.cos(angle - 0.42), b.y - 12 * Math.sin(angle - 0.42));
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(b.x - 12 * Math.cos(angle + 0.42), b.y - 12 * Math.sin(angle + 0.42));
  ctx.stroke();
  ctx.restore();
};

const fish = (ctx: Context, head: Point, back: Point, size: number, color: string, alpha: number, time: number) => {
  const angle = Math.atan2(head.y - back.y, head.x - back.x);
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.quadraticCurveTo(2, -5, -5, -2);
  ctx.lineTo(-10, 0);
  ctx.quadraticCurveTo(0, 5, 10, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-15, -4 + Math.sin(time) * 1.8);
  ctx.lineTo(-13, 0);
  ctx.lineTo(-15, 4 + Math.sin(time) * 1.8);
  ctx.fill();
  ctx.restore();
};

const demoFish: {origin: Vector; heading: number}[] = [
  {origin: [-1.32, 0.47, 0.05], heading: 1.06},
  {origin: [-0.65, -0.69, 0.61], heading: -1.25},
  {origin: [0.68, 0.88, -0.31], heading: 1.36},
  {origin: [1.55, 0.04, -0.18], heading: -0.44},
  {origin: [0.6, -0.68, 0.68], heading: -0.85},
  {origin: [-0.35, 1.47, 0.15], heading: 1.7},
  {origin: [1.2, -1.28, -0.45], heading: -0.67},
];

export const drawRule = (ctx: Context, shot: Rule, time: number) => {
  const project = projectCamera(1260, 520, 140, -0.23 + time * 0.036, 0.13);
  const progress = smooth(0.95, 3.6, time);
  const arrows = smooth(0.5, 1.25, time) * (1 - 0.48 * progress);
  const accent = shot === 'separation' ? '#ff9377' : shot === 'alignment' ? '#75e1ff' : '#7cf1b9';
  background(ctx, time, 1290, 500, 0.15);
  cage(ctx, project, 0.68);

  const center = project(0, 0, 0);
  const radius = 270;
  haze(ctx, center.x, center.y, 288, '75, 151, 185', 0.21);
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(142,199,216,0.56)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([3, 9]);
  ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(142,199,216,0.17)';
  ctx.ellipse(center.x, center.y, radius, radius * 0.35, -0.23, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < demoFish.length; i++) {
    const {origin: [originX, originY, z], heading} = demoFish[i];
    const distance = Math.hypot(originX, originY);
    const separate = shot === 'separation';
    const aligned = shot === 'alignment';
    const factor = aligned ? 1 : separate ? mix(0.6, 1.18, progress) : mix(1.2, 0.53, progress);
    const x = originX * factor + (aligned ? progress * 0.7 : 0);
    const y = originY * factor + Math.sin(time * 4 + i) * 0.032;
    const angle = aligned
      ? mix(heading, 0.14, progress)
      : Math.atan2(originY, originX) + (separate ? 0 : Math.PI);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const p = project(x, y, z);
    const rear = project(x - dx * 0.24, y - dy * 0.24, z);
    const length = separate ? 0.49 : aligned ? 0.58 : Math.min(distance * 0.55, 0.52);
    const target = project(x + dx * length, y + dy * length, z);

    if (!aligned && i < 5) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(159,216,224,${arrows * 0.36})`;
      ctx.setLineDash([4, 8]);
      line(ctx, center, p);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    fish(ctx, p, rear, 1.42, '#d5eef3', 0.84, time * 15 + i);
    arrow(ctx, project(x + dx * 0.14, y + dy * 0.14, z), target, accent, arrows, 2.3);
  }

  if (shot === 'cohesion') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(center.x - 2, center.y - 2, 4, 4);
  } else {
    const angle = shot === 'alignment' ? mix(0.85, 0.14, progress) : time * 0.25;
    fish(ctx, center, project(-Math.cos(angle), -Math.sin(angle), 0), 2.05, accent, 1, time * 16);
  }

  ctx.font = '500 17px "SF Mono", "PingFang SC", monospace';
  ctx.letterSpacing = '3px';
  ctx.fillStyle = 'rgba(174,216,227,0.7)';
  ctx.fillText(shot === 'cohesion' ? '局部质心' : '感知范围', center.x + 90, center.y + 261);
  ctx.letterSpacing = '0px';
  grain(ctx, time);
};

const threat = (ctx: Context, point: Point, opacity: number, seconds: number) => {
  const radius = point.scale * 0.33;
  ctx.save();
  ctx.globalAlpha = opacity;
  haze(ctx, point.x, point.y, radius * 3.6, '245, 82, 58', 0.37);
  const gradient = ctx.createRadialGradient(
    point.x - radius * 0.28, point.y - radius * 0.48, radius * 0.05, point.x, point.y, radius,
  );
  gradient.addColorStop(0, '#ffe4c4');
  gradient.addColorStop(0.31, '#ff9d70');
  gradient.addColorStop(0.72, '#e54436');
  gradient.addColorStop(1, '#5d1424');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.45;
  for (let i = 0; i < 2; i++) {
    const pulse = (seconds * 0.78 + i * 0.5) % 1;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,126,93,${(1 - pulse) ** 2 * 0.48})`;
    ctx.arc(point.x, point.y, radius * (1.15 + pulse * 1.8), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
};

const lightPalette = ['44,135,179', '84,197,223', '166,234,242', '154,238,214'];
const bodyPalette = ['101,170,185', '150,215,230', '225,251,245', '172,243,220'];
const depthLevels = 5;
const depthLevel = (depth: number) => clamp(Math.floor(2.3 - depth * 1.08), 0, depthLevels - 1);

const appendFish = (body: Path2D, head: Point, back: Point, size: number, bend: number) => {
  const dx = head.x - back.x, dy = head.y - back.y;
  const projected = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / Math.max(projected, 0.01), uy = dy / Math.max(projected, 0.01);
  const length = size * clamp(projected / (head.scale * 0.083), 0.24, 1.1);
  const width = size * 0.21;
  if (projected < 0.01) {
    body.moveTo(head.x + width, head.y);
    body.arc(head.x, head.y, width, 0, Math.PI * 2);
    return;
  }

  const x = head.x, y = head.y;
  const nx = -uy, ny = ux;
  const rootX = x - ux * length;
  const rootY = y - uy * length;
  const tailX = rootX - ux * length * 0.31 + nx * bend * width;
  const tailY = rootY - uy * length * 0.31 + ny * bend * width;
  body.moveTo(x, y);
  body.quadraticCurveTo(x - ux * length * 0.29 + nx * width, y - uy * length * 0.29 + ny * width, rootX, rootY);
  body.lineTo(tailX + nx * width * 0.68, tailY + ny * width * 0.68);
  body.lineTo(tailX + ux * length * 0.14, tailY + uy * length * 0.14);
  body.lineTo(tailX - nx * width * 0.68, tailY - ny * width * 0.68);
  body.lineTo(rootX, rootY);
  body.quadraticCurveTo(x - ux * length * 0.32 - nx * width * 0.82, y - uy * length * 0.32 - ny * width * 0.82, x, y);
  body.closePath();
};

export const drawBall = (ctx: Context, shot: Shot, time: number, flock: Flock, trailLength: number) => {
  const opening = shot === 'opening';
  const pressure = shot === 'pressure';
  const ending = shot === 'ending';
  const simTime = opening ? 6.2 + time * 0.89 : ending ? 13 + time : pressure ? time : 6 + time;
  const acceleration = smooth(0.4, 4.3, time);
  const cx = opening ? 1257 : ending ? 1330 : pressure ? mix(955, 1060, acceleration) : 1005;
  const cy = pressure ? 506 : 505;
  const zoom = opening ? mix(162, 205, acceleration) : ending ? 160 : pressure ? mix(115, 168, acceleration) : mix(159, 200, acceleration);
  const yaw = opening ? 0.33 + time * 0.23 : ending ? 1.18 + time * 0.3 : pressure ? -0.14 - time * 0.045 : -0.41 + time * 0.228;
  const pitch = opening ? 0.25 : ending ? 0.34 : pressure ? 0.16 : 0.17 + Math.sin(time * 0.65) * 0.24;
  const project = projectCamera(cx, cy, zoom, yaw, pitch);
  const energy = pressure ? smooth(3.7, 6, time) * 0.38 : ending ? 0.62 : 0.9;

  background(ctx, time, cx, cy, energy);
  if (pressure) cage(ctx, project, 0.72 - smooth(3.9, 5.9, time) * 0.64);

  if (!pressure) {
    const pulse = 0.92 + Math.sin(time * 1.2) * 0.08;
    haze(ctx, cx + 23, cy, 620, '27,126,178', pulse * energy * 0.3);
    haze(ctx, cx + 17, cy + 20, 320, '55,163,183', pulse * energy * 0.16);
  }

  const glow = pressure ? smooth(4.25, 5.95, time) * 0.49 : opening ? 0.92 : ending ? 0.87 : mix(0.49, 1, smooth(0.1, 2.25, time));
  const predOpacity = pressure ? smooth(0.3, 1.35, time) : !opening && !ending ? 0.8 * (1 - smooth(0.5, 2.1, time)) : 0;
  drawSchool(ctx, flock, project, {
    width: 1920,
    height: 1080,
    simTime,
    trailLength,
    glow,
    solidBodies: pressure,
    predator: predatorAt(simTime),
    predOpacity,
  });
  grain(ctx, time);
};

type SchoolView = {
  width: number;
  height: number;
  simTime: number;
  trailLength: number;
  glow: number;
  solidBodies: boolean;
  predator: Vector | null;
  predOpacity: number;
  vivid?: boolean;
  depthObject?: {depth: number; draw: () => void};
};

export const drawSchool = (ctx: Context, flock: Flock, project: Project, {
  width, height, simTime, trailLength, glow, solidBodies, predator: threatPosition, predOpacity, vivid = false, depthObject,
}: SchoolView) => {
  const current = flock.sample(simTime);
  const history = glow > 0.01
    ? Array.from({length: 8}, (_, i) => flock.sample(simTime - (i + 1) * 0.056 * trailLength))
    : [];
  const predator = predOpacity > 0 && threatPosition ? project(...threatPosition) : null;
  if (predator && predator.depth > 0) threat(ctx, predator, predOpacity, simTime);

  const colors = lightPalette.length;
  const layerCount = colors * (depthLevels + Number(Boolean(depthObject)));
  // Split the object's depth bucket so fish in that bucket can pass on either side.
  const firstFrontLayer = depthObject ? (depthLevel(depthObject.depth) + 1) * colors : layerCount;
  const bodies = Array.from({length: layerCount}, () => new Path2D());
  const trails = Array.from({length: layerCount}, () => new Path2D());
  const lights = Array.from({length: layerCount}, () => new Path2D());
  const sizeScale = clamp(Math.pow(6000 / flock.count, 0.18), 0.86, 1.85);
  const trailStride = Math.max(1, Math.ceil(flock.count / 1850));

  for (let i = 0; i < flock.count; i++) {
    const at = i * 3;
    const x = mix(current.before.position[at], current.after.position[at], current.fraction);
    const y = mix(current.before.position[at + 1], current.after.position[at + 1], current.fraction);
    const z = mix(current.before.position[at + 2], current.after.position[at + 2], current.fraction);
    const p = project(x, y, z);
    if (p.x < -35 || p.x > width + 35 || p.y < -35 || p.y > height + 35) continue;
    const alert = mix(current.before.alarm[i], current.after.alarm[i], current.fraction);
    const depth = depthLevel(p.depth);
    const vx = mix(current.before.velocity[at], current.after.velocity[at], current.fraction);
    const vy = mix(current.before.velocity[at + 1], current.after.velocity[at + 1], current.fraction);
    const vz = mix(current.before.velocity[at + 2], current.after.velocity[at + 2], current.fraction);
    const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
    const headingBack = 0.086 / speed;
    const roll = Math.sin(simTime * (9.0 + (i % 11) * 0.35) + i * 2.399);
    const reflection = Math.abs(vx * 0.44 - vy * 0.62 + vz * 0.53) / speed + roll * 0.1 + alert * 0.42;
    const color = alert > 0.23 && i % 3 === 0 ? 3 : reflection > 0.87 ? 2 : reflection > 0.44 ? 1 : 0;
    const front = depthObject !== undefined && p.depth < depthObject.depth;
    const bin = (depth + Number(front)) * colors + color;
    const individualSize = (0.83 + (i % 17) * 0.022 + (i % 71 === 0 ? 0.59 : 0)) * sizeScale;

    if (solidBodies || i % 5 !== 0) {
      const back = project(x - vx * headingBack, y - vy * headingBack, z - vz * headingBack);
      appendFish(bodies[bin], p, back, p.scale * (vivid ? 0.068 : 0.052) * individualSize, roll);
    }
    if (!history.length || i % trailStride !== 0) continue;

    const radius = (0.5 + depth * 0.20) * individualSize;
    lights[bin].moveTo(p.x + radius, p.y);
    lights[bin].arc(p.x, p.y, radius, 0, Math.PI * 2);
    trails[bin].moveTo(p.x, p.y);
    const points = i % 17 === 0 ? history.length : 2 + i % 5;
    for (let j = 0; j < points; j++) {
      const old = history[j];
      const tail = project(
        mix(old.before.position[at], old.after.position[at], old.fraction),
        mix(old.before.position[at + 1], old.after.position[at + 1], old.fraction),
        mix(old.before.position[at + 2], old.after.position[at + 2], old.fraction),
      );
      trails[bin].lineTo(tail.x, tail.y);
    }
  }

  const layerDepth = (layer: number) => Math.floor(layer / colors) - Number(layer >= firstFrontLayer);

  function paintLayers(from: number, to: number) {
    for (let i = from; i < to; i++) {
      const depth = layerDepth(i);
      const color = i % colors;
      const rgb = vivid && color === 3 ? '243,191,151' : bodyPalette[color];
      const alpha = (0.37 + depth * 0.1) * (1 - glow * (vivid ? 0.27 : 0.53));
      ctx.fillStyle = `rgba(${rgb},${alpha})`;
      ctx.fill(bodies[i], 'nonzero');
    }

    if (!history.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = from; i < to; i++) {
      const depth = layerDepth(i);
      const color = i % colors;
      const rgb = vivid && color === 3 ? '235,156,112' : lightPalette[color];
      ctx.strokeStyle = `rgba(${rgb},${(0.017 + depth * 0.009) * glow})`;
      ctx.lineWidth = 3.5 + depth * 0.95;
      ctx.stroke(trails[i]);
      ctx.strokeStyle = `rgba(${rgb},${(0.085 + depth * 0.039) * glow * (vivid ? 1.45 : 1)})`;
      ctx.lineWidth = 0.62 + depth * 0.19;
      ctx.stroke(trails[i]);
      ctx.fillStyle = `rgba(${rgb},${(0.19 + depth * 0.12) * glow})`;
      ctx.fill(lights[i]);
    }
    ctx.restore();
  }

  paintLayers(0, firstFrontLayer);
  if (depthObject) {
    depthObject.draw();
    paintLayers(firstFrontLayer, layerCount);
  }

  if (predator && predator.depth <= 0) threat(ctx, predator, predOpacity, simTime);
};
