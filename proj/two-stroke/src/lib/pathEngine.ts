export type Point2D = {
  x: number;
  y: number;
};

type Segment =
  | {type: 'L'; p0: Point2D; p1: Point2D}
  | {type: 'Q'; p0: Point2D; p1: Point2D; p2: Point2D}
  | {type: 'C'; p0: Point2D; p1: Point2D; p2: Point2D; p3: Point2D};

export type BoundingBox = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
};

const TOKEN_RE = /[MmLlHhVvCcQqZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;

export function parseSvgPathSegments(d: string): Segment[] {
  const tokens = d.match(TOKEN_RE);
  if (!tokens || tokens.length === 0) return [];

  const segments: Segment[] = [];
  let idx = 0;
  let cmd = '';
  let cur: Point2D = {x: 0, y: 0};
  let start: Point2D = {x: 0, y: 0};

  const isCommand = (tok: string) => /^[A-Za-z]$/.test(tok);
  const nextNum = (): number => {
    const val = Number(tokens[idx++]);
    if (Number.isNaN(val)) {
      throw new Error(`Invalid SVG path number near token index ${idx - 1} in "${d}"`);
    }
    return val;
  };

  while (idx < tokens.length) {
    if (isCommand(tokens[idx])) {
      cmd = tokens[idx++];
    } else if (!cmd) {
      throw new Error(`SVG path must start with a command: "${d}"`);
    }

    switch (cmd) {
      case 'M': {
        const x = nextNum();
        const y = nextNum();
        cur = {x, y};
        start = {x, y};
        cmd = 'L';
        break;
      }
      case 'm': {
        const x = cur.x + nextNum();
        const y = cur.y + nextNum();
        cur = {x, y};
        start = {x, y};
        cmd = 'l';
        break;
      }
      case 'L': {
        const p1 = {x: nextNum(), y: nextNum()};
        segments.push({type: 'L', p0: cur, p1});
        cur = p1;
        break;
      }
      case 'l': {
        const p1 = {x: cur.x + nextNum(), y: cur.y + nextNum()};
        segments.push({type: 'L', p0: cur, p1});
        cur = p1;
        break;
      }
      case 'H': {
        const p1 = {x: nextNum(), y: cur.y};
        segments.push({type: 'L', p0: cur, p1});
        cur = p1;
        break;
      }
      case 'h': {
        const p1 = {x: cur.x + nextNum(), y: cur.y};
        segments.push({type: 'L', p0: cur, p1});
        cur = p1;
        break;
      }
      case 'V': {
        const p1 = {x: cur.x, y: nextNum()};
        segments.push({type: 'L', p0: cur, p1});
        cur = p1;
        break;
      }
      case 'v': {
        const p1 = {x: cur.x, y: cur.y + nextNum()};
        segments.push({type: 'L', p0: cur, p1});
        cur = p1;
        break;
      }
      case 'Q': {
        const p1 = {x: nextNum(), y: nextNum()};
        const p2 = {x: nextNum(), y: nextNum()};
        segments.push({type: 'Q', p0: cur, p1, p2});
        cur = p2;
        break;
      }
      case 'q': {
        const p1 = {x: cur.x + nextNum(), y: cur.y + nextNum()};
        const p2 = {x: cur.x + nextNum(), y: cur.y + nextNum()};
        segments.push({type: 'Q', p0: cur, p1, p2});
        cur = p2;
        break;
      }
      case 'C': {
        const p1 = {x: nextNum(), y: nextNum()};
        const p2 = {x: nextNum(), y: nextNum()};
        const p3 = {x: nextNum(), y: nextNum()};
        segments.push({type: 'C', p0: cur, p1, p2, p3});
        cur = p3;
        break;
      }
      case 'c': {
        const p1 = {x: cur.x + nextNum(), y: cur.y + nextNum()};
        const p2 = {x: cur.x + nextNum(), y: cur.y + nextNum()};
        const p3 = {x: cur.x + nextNum(), y: cur.y + nextNum()};
        segments.push({type: 'C', p0: cur, p1, p2, p3});
        cur = p3;
        break;
      }
      case 'Z':
      case 'z': {
        if (Math.hypot(cur.x - start.x, cur.y - start.y) > 1e-4) {
          segments.push({type: 'L', p0: cur, p1: start});
        }
        cur = start;
        cmd = '';
        break;
      }
      default:
        throw new Error(`Unsupported SVG command "${cmd}" in pathEngine`);
    }
  }

  return segments;
}

function evalSegment(seg: Segment, t: number): Point2D {
  const mt = 1 - t;
  if (seg.type === 'L') {
    return {
      x: seg.p0.x + (seg.p1.x - seg.p0.x) * t,
      y: seg.p0.y + (seg.p1.y - seg.p0.y) * t,
    };
  }
  if (seg.type === 'Q') {
    return {
      x: mt * mt * seg.p0.x + 2 * mt * t * seg.p1.x + t * t * seg.p2.x,
      y: mt * mt * seg.p0.y + 2 * mt * t * seg.p1.y + t * t * seg.p2.y,
    };
  }
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x:
      mt2 * mt * seg.p0.x +
      3 * mt2 * t * seg.p1.x +
      3 * mt * t2 * seg.p2.x +
      t2 * t * seg.p3.x,
    y:
      mt2 * mt * seg.p0.y +
      3 * mt2 * t * seg.p1.y +
      3 * mt * t2 * seg.p2.y +
      t2 * t * seg.p3.y,
  };
}

function flattenSegments(segments: Segment[], stepsPerSeg = 32): Point2D[] {
  if (segments.length === 0) return [];
  const pts: Point2D[] = [];
  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    const startIdx = s === 0 ? 0 : 1;
    const steps = seg.type === 'L' ? 4 : stepsPerSeg;
    for (let i = startIdx; i <= steps; i++) {
      pts.push(evalSegment(seg, i / steps));
    }
  }
  return pts;
}

export function measurePolylineLength(pts: Point2D[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return total;
}

export function measurePathLength(d: string): number {
  const segs = parseSvgPathSegments(d);
  const dense = flattenSegments(segs, 40);
  return measurePolylineLength(dense);
}

/**
 * Resamples an SVG path string into `count` points spaced uniformly by arc length.
 */
export function resamplePath(d: string, count = 180): Point2D[] {
  if (count < 2) {
    throw new Error('resamplePath requires count >= 2');
  }
  const segs = parseSvgPathSegments(d);
  const dense = flattenSegments(segs, 48);
  if (dense.length === 0) return [];
  if (dense.length === 1) {
    return Array.from({length: count}, () => ({...dense[0]}));
  }

  const cumLen: number[] = [0];
  for (let i = 1; i < dense.length; i++) {
    const step = Math.hypot(
      dense[i].x - dense[i - 1].x,
      dense[i].y - dense[i - 1].y,
    );
    cumLen.push(cumLen[i - 1] + step);
  }

  const totalLen = cumLen[cumLen.length - 1];
  if (totalLen < 1e-6) {
    return Array.from({length: count}, () => ({...dense[0]}));
  }

  const out: Point2D[] = [];
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const target = (i / (count - 1)) * totalLen;
    while (cursor < cumLen.length - 2 && cumLen[cursor + 1] < target) {
      cursor++;
    }
    const segStart = cumLen[cursor];
    const segEnd = cumLen[cursor + 1];
    const ratio =
      segEnd - segStart > 1e-9 ? (target - segStart) / (segEnd - segStart) : 0;
    const pA = dense[cursor];
    const pB = dense[cursor + 1];
    out.push({
      x: pA.x + (pB.x - pA.x) * ratio,
      y: pA.y + (pB.y - pA.y) * ratio,
    });
  }
  return out;
}

/**
 * Linearly interpolates between two equal-length sampled point arrays.
 */
export function morphPoints(
  from: Point2D[],
  to: Point2D[],
  t: number,
): Point2D[] {
  if (from.length !== to.length) {
    throw new Error(
      `morphPoints length mismatch: ${from.length} vs ${to.length}`,
    );
  }
  const clamped = Math.max(0, Math.min(1, t));
  return from.map((p, i) => ({
    x: p.x + (to[i].x - p.x) * clamped,
    y: p.y + (to[i].y - p.y) * clamped,
  }));
}

/**
 * Serializes a dense sampled point array to a crisp SVG path string.
 */
export function pointsToSvgPath(pts: Point2D[], closed = false): string {
  if (pts.length === 0) return '';
  const fmt = (n: number) => Math.round(n * 100) / 100;
  let d = `M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${fmt(pts[i].x)} ${fmt(pts[i].y)}`;
  }
  if (closed) {
    d += ' Z';
  }
  return d;
}

/**
 * Returns the exact point at normalized arc-length fraction `t` in [0, 1].
 */
export function pointAtFraction(pts: Point2D[], t: number): Point2D {
  if (pts.length === 0) return {x: 0, y: 0};
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.floor(scaled);
  const next = Math.min(pts.length - 1, idx + 1);
  const frac = scaled - idx;
  return {
    x: pts[idx].x + (pts[next].x - pts[idx].x) * frac,
    y: pts[idx].y + (pts[next].y - pts[idx].y) * frac,
  };
}

export function getBoundingBox(pts: Point2D[]): BoundingBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

/**
 * Reverses an SVG path (M/L/Q/C segments) accurately for building Euler trails.
 */
export function reverseSvgPath(d: string): string {
  const segs = parseSvgPathSegments(d);
  if (segs.length === 0) return '';
  const fmt = (n: number) => Math.round(n * 100) / 100;
  const last = segs[segs.length - 1];
  const endPt = last.type === 'L' ? last.p1 : last.type === 'Q' ? last.p2 : last.p3;
  let out = `M ${fmt(endPt.x)} ${fmt(endPt.y)}`;
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    if (s.type === 'L') {
      out += ` L ${fmt(s.p0.x)} ${fmt(s.p0.y)}`;
    } else if (s.type === 'Q') {
      out += ` Q ${fmt(s.p1.x)} ${fmt(s.p1.y)} ${fmt(s.p0.x)} ${fmt(s.p0.y)}`;
    } else {
      out += ` C ${fmt(s.p2.x)} ${fmt(s.p2.y)} ${fmt(s.p1.x)} ${fmt(s.p1.y)} ${fmt(s.p0.x)} ${fmt(s.p0.y)}`;
    }
  }
  return out;
}

/**
 * Joins consecutive SVG paths whose endpoints coincide into one seamless path string.
 */
export function concatSvgPaths(paths: string[]): string {
  if (paths.length === 0) return '';
  const cleaned = paths
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (cleaned.length === 0) return '';
  let combined = cleaned[0];
  for (let i = 1; i < cleaned.length; i++) {
    // Strip leading M x y from subsequent paths since endpoints coincide
    const stripped = cleaned[i].replace(
      /^[Mm]\s*[-+]?(?:\d*\.\d+|\d+\.?)\s*[\s,]\s*[-+]?(?:\d*\.\d+|\d+\.?)\s*/,
      '',
    );
    combined += ' ' + stripped;
  }
  return combined;
}
