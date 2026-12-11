import {HEIGHT, WIDTH, clamp, fbm1D, hash1D, lerp} from './math';

export interface DeepGlowConfig {
  /** Intensity of tight inner optical halo (blur ~3px) */
  innerAlpha?: number;
  /** Intensity of medium silky halo (blur ~11px) */
  midAlpha?: number;
  /** Intensity of wide atmospheric bloom (blur ~28px) */
  wideAlpha?: number;
  /** Multiplier for blur radii */
  blurScale?: number;
  /** Opacity of crisp unblurred core */
  coreAlpha?: number;
}

// Module-level reusable offscreen canvases for zero-allocation multi-scale HDR Deep Glow
let sharedBloomCanvas: HTMLCanvasElement | null = null;
let sharedQuarterCanvas: HTMLCanvasElement | null = null;

const getOffscreenBloomCanvas = (): HTMLCanvasElement => {
  if (!sharedBloomCanvas) {
    sharedBloomCanvas = document.createElement('canvas');
    sharedBloomCanvas.width = WIDTH;
    sharedBloomCanvas.height = HEIGHT;
  }
  return sharedBloomCanvas;
};

const getQuarterBloomCanvas = (): HTMLCanvasElement => {
  if (!sharedQuarterCanvas) {
    sharedQuarterCanvas = document.createElement('canvas');
    sharedQuarterCanvas.width = WIDTH / 4;
    sharedQuarterCanvas.height = HEIGHT / 4;
  }
  return sharedQuarterCanvas;
};

/**
 * Genuine multi-scale Gaussian "Deep Glow" optical bloom compositor.
 * Uses multi-pass additive stacking + 1/4-res wide bloom pyramid so even razor-thin 2px rings
 * radiate a lush, velvety, exponential-falloff After Effects Deep Glow halo!
 */
export const renderWithDeepGlow = (
  targetCtx: CanvasRenderingContext2D,
  drawCore: (offCtx: CanvasRenderingContext2D) => void,
  cfg: DeepGlowConfig = {},
) => {
  const {
    innerAlpha = 0.65,
    midAlpha = 0.58,
    wideAlpha = 0.42,
    blurScale = 1.0,
    coreAlpha = 1.0,
  } = cfg;

  const off = getOffscreenBloomCanvas();
  const offCtx = off.getContext('2d');
  if (!offCtx) return;

  offCtx.setTransform(1, 0, 0, 1, 0, 0);
  offCtx.clearRect(0, 0, WIDTH, HEIGHT);
  drawCore(offCtx);

  targetCtx.save();
  targetCtx.globalCompositeOperation = 'lighter';

  // Pass 1: Wide dreamy atmospheric bloom via 1/4-res pyramid (fast + rich alpha preservation!)
  if (wideAlpha > 0.01) {
    const q = getQuarterBloomCanvas();
    const qCtx = q.getContext('2d');
    if (qCtx) {
      qCtx.setTransform(1, 0, 0, 1, 0, 0);
      qCtx.clearRect(0, 0, q.width, q.height);
      // Pre-thicken slightly in quarter space so 2px lines carry lush bloom energy
      qCtx.globalCompositeOperation = 'lighter';
      qCtx.filter = `blur(${(2.4 * blurScale).toFixed(1)}px)`;
      qCtx.drawImage(off, 0, 0, q.width, q.height);
      qCtx.drawImage(off, 0, 0, q.width, q.height);
      qCtx.filter = 'none';

      // Wide atmospheric veil (~36px effective blur)
      targetCtx.filter = `blur(${(18 * blurScale).toFixed(1)}px)`;
      targetCtx.globalAlpha = clamp(wideAlpha * 0.88, 0, 1);
      targetCtx.drawImage(q, 0, 0, WIDTH, HEIGHT);
      targetCtx.drawImage(q, 0, 0, WIDTH, HEIGHT);
    }
  }

  // Pass 2: Medium silky optical halo (stacked twice for authentic exponential Deep Glow shoulder)
  if (midAlpha > 0.01) {
    targetCtx.filter = `blur(${(9.5 * blurScale).toFixed(1)}px)`;
    targetCtx.globalAlpha = clamp(midAlpha * 0.92, 0, 1);
    targetCtx.drawImage(off, 0, 0);
    targetCtx.globalAlpha = clamp(midAlpha * 0.65, 0, 1);
    targetCtx.drawImage(off, 0, 0);
  }

  // Pass 3: Hot tight inner radiance
  if (innerAlpha > 0.01) {
    targetCtx.filter = `blur(${(3.0 * blurScale).toFixed(1)}px)`;
    targetCtx.globalAlpha = clamp(innerAlpha, 0, 1);
    targetCtx.drawImage(off, 0, 0);
  }

  // Pass 4: Razor-sharp white core
  targetCtx.filter = 'none';
  targetCtx.globalAlpha = clamp(coreAlpha, 0, 1);
  targetCtx.drawImage(off, 0, 0);

  targetCtx.restore();
};

export interface GlowStrokeOptions {
  coreWidth?: number;
  opacity?: number;
  glowStrength?: number;
  bloomScale?: number;
}

export const drawDeepGlowPath = (
  ctx: CanvasRenderingContext2D,
  tracePath: () => void,
  opts: GlowStrokeOptions = {},
) => {
  const {coreWidth = 2.2, opacity = 1, glowStrength = 1, bloomScale = 1} = opts;
  if (opacity <= 0.002) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (glowStrength > 0.05) {
    ctx.beginPath();
    tracePath();
    ctx.strokeStyle = `rgba(255,255,255,${clamp(0.32 * opacity, 0, 1)})`;
    ctx.lineWidth = coreWidth * 1.45;
    ctx.shadowColor = `rgba(255,255,255,${clamp(0.85 * opacity, 0, 1)})`;
    ctx.shadowBlur = 18 * bloomScale * glowStrength;
    ctx.stroke();
  }

  ctx.shadowBlur = 3 * bloomScale;
  ctx.shadowColor = `rgba(255,255,255,${clamp(opacity, 0, 1)})`;
  ctx.beginPath();
  tracePath();
  ctx.strokeStyle = `rgba(255,255,255,${clamp(0.96 * opacity, 0, 1)})`;
  ctx.lineWidth = coreWidth;
  ctx.stroke();
  ctx.restore();
};

export interface SparklingRingOptions {
  coreWidth?: number;
  opacity?: number;
  glowStrength?: number;
  sparkleAmount?: number;
  phase?: number;
  seed?: number;
  segments?: number;
  modulate?: (x: number, y: number, angle: number) => number;
}

/**
 * Draws a razor-thin shimmering stardust ring onto a canvas context.
 * Best paired with renderWithDeepGlow() for authentic silky optical bloom.
 */
export const drawSparklingRing = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  opts: SparklingRingOptions = {},
) => {
  const {
    coreWidth = 2.0,
    opacity = 1,
    sparkleAmount = 0.45,
    phase = 0,
    seed = 1,
    segments = 240,
    modulate,
  } = opts;
  if (opacity <= 0.003 || r <= 0.5) return;

  ctx.save();
  ctx.lineCap = 'round';

  // Continuous faint core ring when solid/low-sparkle
  if (!modulate && sparkleAmount < 0.85) {
    const baseOp = opacity * (1 - sparkleAmount * 0.78);
    if (baseOp > 0.01) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${clamp(baseOp, 0, 1)})`;
      ctx.lineWidth = coreWidth * 0.9;
      ctx.stroke();
    }
  }

  const step = (Math.PI * 2) / segments;
  for (let i = 0; i < segments; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 1.15;
    const aMid = (a0 + a1) * 0.5;
    const px = cx + Math.cos(aMid) * r;
    const py = cy + Math.sin(aMid) * r;

    const spatialMod = modulate ? modulate(px, py, aMid) : 1;
    if (spatialMod <= 0.01) continue;

    const n1 = fbm1D(i * 0.29 + seed * 17.3 + phase * 0.8, 3);
    const n2 = hash1D(i * 31.7 + seed * 113.1);
    const localSparkle = clamp(
      sparkleAmount * (1.28 - spatialMod * 0.72),
      0,
      1,
    );

    const segVis = lerp(1, Math.pow(n1, 1.75) * 1.7, localSparkle);
    const alpha = clamp(opacity * spatialMod * segVis, 0, 1);
    if (alpha < 0.02) continue;

    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.strokeStyle = `rgba(255,255,255,${clamp(alpha * 0.95, 0, 1)})`;
    ctx.lineWidth = coreWidth * (0.62 + n1 * 0.72);
    ctx.stroke();

    if (localSparkle > 0.14 && n2 > 0.54) {
      const jitterR = (hash1D(i * 71.3 + seed) - 0.5) * (3.5 + 9 * localSparkle);
      const jitterA = aMid + (hash1D(i * 19.1 + seed) - 0.5) * step * 1.4;
      const sx = cx + Math.cos(jitterA) * (r + jitterR);
      const sy = cy + Math.sin(jitterA) * (r + jitterR);
      const dotR = 0.65 + hash1D(i * 43.9 + seed) * 1.45;
      const dotA = clamp(
        alpha * (0.45 + 0.55 * (Math.sin(phase * 3.1 + i * 2.3) * 0.5 + 0.5)),
        0,
        1,
      );
      ctx.beginPath();
      ctx.arc(sx, sy, dotR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${dotA})`;
      ctx.fill();
    }
  }
  ctx.restore();
};

/**
 * Renders the crisp 4-point optical diffraction star flare used in Act 1.
 */
export const drawOpticalStar = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  intensity = 1,
  rotation = 0,
) => {
  if (intensity <= 0.005 || size <= 0.5) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  ctx.rotate(rotation);

  const auraR = size * 1.85;
  const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, auraR);
  aura.addColorStop(0, `rgba(255,255,255,${clamp(0.82 * intensity, 0, 1)})`);
  aura.addColorStop(0.18, `rgba(255,255,255,${clamp(0.36 * intensity, 0, 1)})`);
  aura.addColorStop(0.5, `rgba(255,255,255,${clamp(0.09 * intensity, 0, 1)})`);
  aura.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, Math.PI * 2);
  ctx.fill();

  const spikeLen = size * 1.25;
  const spikeThick = Math.max(1.3, size * 0.13);
  const drawSpike = (len: number, thick: number, alpha: number) => {
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.35, `rgba(255,255,255,${alpha * 0.38})`);
    g.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
    g.addColorStop(0.65, `rgba(255,255,255,${alpha * 0.38})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -thick, len, 0);
    ctx.quadraticCurveTo(0, thick, -len, 0);
    ctx.closePath();
    ctx.fill();
  };

  drawSpike(spikeLen, spikeThick, clamp(0.98 * intensity, 0, 1));
  ctx.rotate(Math.PI / 2);
  drawSpike(spikeLen, spikeThick, clamp(0.98 * intensity, 0, 1));

  ctx.rotate(Math.PI / 4);
  drawSpike(spikeLen * 0.42, spikeThick * 0.72, clamp(0.45 * intensity, 0, 1));
  ctx.rotate(Math.PI / 2);
  drawSpike(spikeLen * 0.42, spikeThick * 0.72, clamp(0.45 * intensity, 0, 1));

  const coreR = Math.max(2.2, size * 0.17);
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR * 2.2);
  core.addColorStop(0, `rgba(255,255,255,${clamp(intensity, 0, 1)})`);
  core.addColorStop(0.48, `rgba(255,255,255,${clamp(0.88 * intensity, 0, 1)})`);
  core.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, coreR * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

/**
 * Volumetric multi-octave radial glowing orb (Sun, portal core, comet head).
 */
export const drawGlowOrb = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  coreR: number,
  haloR: number,
  intensity = 1,
) => {
  if (intensity <= 0.005) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const outer = ctx.createRadialGradient(x, y, coreR * 0.15, x, y, haloR);
  outer.addColorStop(0, `rgba(255,255,255,${clamp(0.95 * intensity, 0, 1)})`);
  outer.addColorStop(0.18, `rgba(255,255,255,${clamp(0.62 * intensity, 0, 1)})`);
  outer.addColorStop(0.44, `rgba(255,255,255,${clamp(0.24 * intensity, 0, 1)})`);
  outer.addColorStop(0.75, `rgba(255,255,255,${clamp(0.06 * intensity, 0, 1)})`);
  outer.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(x, y, haloR, 0, Math.PI * 2);
  ctx.fill();

  const inner = ctx.createRadialGradient(x, y, 0, x, y, coreR * 1.45);
  inner.addColorStop(0, `rgba(255,255,255,${clamp(intensity, 0, 1)})`);
  inner.addColorStop(0.55, `rgba(255,255,255,${clamp(0.92 * intensity, 0, 1)})`);
  inner.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.arc(x, y, coreR * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

export interface TrailSample {
  x: number;
  y: number;
  age: number;
}

/**
 * Tapering luminous comet tail with glowing stardust sparkle trail.
 */
export const drawCometTrail = (
  ctx: CanvasRenderingContext2D,
  samples: TrailSample[],
  opts: {
    headWidth?: number;
    opacity?: number;
    glowStrength?: number;
    sparkleDensity?: number;
    seed?: number;
  } = {},
) => {
  const {
    headWidth = 3.0,
    opacity = 1,
    sparkleDensity = 0.65,
    seed = 7,
  } = opts;
  if (samples.length < 2 || opacity <= 0.005) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    const age = (a.age + b.age) * 0.5;
    const falloff = Math.pow(1 - age, 1.45);
    const alpha = clamp(opacity * falloff, 0, 1);
    if (alpha < 0.012) continue;

    const w = Math.max(0.55, headWidth * Math.pow(1 - age, 0.85));

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = `rgba(255,255,255,${clamp(alpha * 0.96, 0, 1)})`;
    ctx.lineWidth = w;
    ctx.stroke();

    if (sparkleDensity > 0 && age > 0.1) {
      const h = hash1D(i * 19.7 + seed * 53.1);
      if (h < sparkleDensity) {
        const spread = (1.8 + age * 11) * (hash1D(i * 41.3 + seed) - 0.5);
        const perpX = -(b.y - a.y);
        const perpY = b.x - a.x;
        const pLen = Math.hypot(perpX, perpY) || 1;
        const sx = a.x + (perpX / pLen) * spread;
        const sy = a.y + (perpY / pLen) * spread;
        const sr = 0.55 + hash1D(i * 97.1 + seed) * 1.3;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${clamp(alpha * 0.72, 0, 0.95)})`;
        ctx.fill();
      }
    }
  }
  ctx.restore();
};
