export type Brush = CanvasRenderingContext2D;
export type Paint = string | CanvasGradient | CanvasPattern;
export type Ramp =
  | string
  | [number, number, number, number, string, string]
  | [number, number, number, number, number[]];
export type Patch = [Ramp, string];
export type Cel = [Patch[], string];

export function linear(c: Brush, x: number, y: number, u: number, v: number, ...inks: string[]) {
  const paint = c.createLinearGradient(x, y, u, v);
  inks.forEach((ink, i) => paint.addColorStop(i / (inks.length - 1), ink));
  return paint;
}

export function radial(c: Brush, x: number, y: number, radius: number, ...inks: string[]) {
  const paint = c.createRadialGradient(x, y, 0, x, y, radius);
  inks.forEach((ink, i) => paint.addColorStop(i / (inks.length - 1), ink));
  return paint;
}

export function draw(
  c: Brush,
  path: Path2D | string,
  paint?: Paint,
  width = 0,
  stroke: Paint = '#111012',
) {
  const shape = typeof path === 'string' ? new Path2D(path) : path;
  if (paint) {
    c.fillStyle = paint;
    c.fill(shape, 'evenodd');
  }
  if (width) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(shape);
  }
}

export function oval(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  paint?: Paint,
  width = 0,
  stroke?: Paint,
  angle = 0,
) {
  const d = new Path2D();
  d.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  draw(c, d, paint, width, stroke);
}

export function box(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  paint?: Paint,
  width = 0,
  r = 0,
  stroke?: Paint,
) {
  const d = new Path2D();
  d.roundRect(x, y, w, h, r);
  draw(c, d, paint, width, stroke);
}

export function scope(c: Brush, body: () => void) {
  c.save();
  body();
  c.restore();
}

// Airbrushed colours on the same cel may vary along both axes. Evaluate the
// polynomial on a small grid and let the canvas interpolate inside the contour.
function pigment(c: Brush, fill: Ramp): Paint {
  if (typeof fill === 'string') return fill;
  const [x, y, w, h, b] = fill;
  if (typeof b === 'string') return linear(c, x, y, w, h, b, fill[5]!);
  const tile = document.createElement('canvas');
  const nx = (tile.width = 48),
    ny = (tile.height = 48);
  const mx = 8 + w / 16,
    my = 8 + h / 16;
  const g = tile.getContext('2d')!;
  const pixels = g.createImageData(nx, ny);
  let i = 0;
  for (let row = 0; row < ny; row++) {
    const v = (((row + 0.5) * 2) / ny - 1) * (1 + (2 * my) / h);
    for (let col = 0; col < nx; col++) {
      const u = (((col + 0.5) * 2) / nx - 1) * (1 + (2 * mx) / w);
      for (let k = 0; k < 3; k++) {
        let value = b[k] + u * b[k + 3] + v * b[k + 6];
        if (b.length >= 18) value += u * u * b[k + 9] + u * v * b[k + 12] + v * v * b[k + 15];
        if (b.length >= 30)
          value +=
            u * u * u * b[k + 18] +
            u * u * v * b[k + 21] +
            u * v * v * b[k + 24] +
            v * v * v * b[k + 27];
        pixels.data[i++] = value;
      }
      pixels.data[i++] = 255;
    }
  }
  g.putImageData(pixels, 0, 0);
  const p = c.createPattern(tile, 'repeat')!;
  p.setTransform(new DOMMatrix([(w + 2 * mx) / nx, 0, 0, (h + 2 * my) / ny, x - mx, y - my]));
  return p;
}

export function paintCel(c: Brush, [patches, ink]: Cel) {
  scope(c, () => {
    c.lineJoin = 'round';
    c.translate(0.5, 0.5);
    for (const [fill, path] of patches) {
      const color = pigment(c, fill);
      draw(c, path, color, 2.1, color);
    }
    if (ink) draw(c, ink, '#090511ac', 0.65, '#09051199');
  });
}

// Draw at half the design dimensions; ink widths are in illustration units.
export function stage(c: Brush, background: Paint) {
  c.fillStyle = background;
  c.fillRect(0, 0, 960, 540);
}

export function place(
  c: Brush,
  x: number,
  y: number,
  angle: number,
  sx: number,
  sy: number,
  body: () => void,
) {
  scope(c, () => {
    c.translate(x, y);
    c.rotate((angle * Math.PI) / 180);
    c.scale(sx, sy);
    body();
  });
}

export function hold<T>(f: number, keys: Record<number, T>): T {
  const times = Object.keys(keys).map(Number);
  for (let i = times.length - 1; i >= 0; i--) if (f >= times[i]) return keys[times[i]];
  return keys[times[0]];
}

export const clamp = (t: number) => Math.min(1, Math.max(0, t));
export const mix = (a: number, b: number, t: number) => a + (b - a) * clamp(t);

export function curve(f: number, keys: Record<number, number>) {
  const times = Object.keys(keys).map(Number);
  for (let i = 1; i < times.length; i++) {
    const a = times[i - 1],
      b = times[i];
    if (f <= b) return mix(keys[a], keys[b], (f - a) / (b - a));
  }
  return keys[times[times.length - 1]];
}

let texture: HTMLCanvasElement | undefined;
export function grain(c: Brush, amount: number, shape?: string) {
  if (!texture) {
    texture = document.createElement('canvas');
    texture.width = texture.height = 389;
    const brush = texture.getContext('2d')!;
    const img = brush.createImageData(389, 389);
    let seed = 354;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = seed >>> 24;
      img.data[i + 3] = 255;
    }
    brush.putImageData(img, 0, 0);
  }
  scope(c, () => {
    if (shape) c.clip(new Path2D(shape));
    c.globalAlpha = amount;
    c.globalCompositeOperation = 'overlay';
    c.fillStyle = c.createPattern(texture!, 'repeat')!;
    c.fillRect(0, 0, 1920, 1080);
  });
}
