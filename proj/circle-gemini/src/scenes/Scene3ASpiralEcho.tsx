import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  TimedPoint,
  TimedScalar,
  WIDTH,
  clamp,
  easeInCubic,
  easeInOutCubic,
  evalTimedScalar,
  evalTimedSpline,
  lerp,
  remap,
} from '../lib/math';

const BALL_POS: TimedPoint[] = [
  {t: 462, x: 960, y: 540},
  {t: 468, x: 960, y: 545},
  {t: 472, x: 960, y: 582},
  {t: 476, x: 960, y: 840},
  {t: 480, x: 960, y: 960},
  {t: 484, x: 960, y: 977},
  {t: 488, x: 952, y: 977},
  {t: 492, x: 913, y: 968},
  {t: 495, x: 848, y: 938},
  {t: 498, x: 742, y: 830},
  {t: 500, x: 660, y: 560},
  {t: 502, x: 705, y: 240},
  {t: 504, x: 1125, y: 120},
  {t: 507, x: 1445, y: 375},
  {t: 510, x: 1405, y: 575},
  {t: 513, x: 1300, y: 655},
  {t: 516, x: 1205, y: 676},
  {t: 520, x: 1110, y: 664},
  {t: 525, x: 1036, y: 632},
  {t: 530, x: 996, y: 601},
  {t: 536, x: 974, y: 578},
  {t: 542, x: 964, y: 565},
  {t: 548, x: 960, y: 556},
  {t: 552, x: 960, y: 540},
];

const BALL_RAD: TimedScalar[] = [
  {t: 462, v: 74},
  {t: 468, v: 73},
  {t: 474, v: 70},
  {t: 478, v: 62},
  {t: 486, v: 61},
  {t: 492, v: 66},
  {t: 496, v: 76},
  {t: 500, v: 106},
  {t: 504, v: 158},
  {t: 507, v: 204},
  {t: 510, v: 224},
  {t: 514, v: 238},
  {t: 520, v: 251},
  {t: 528, v: 259},
  {t: 540, v: 261},
  {t: 546, v: 246},
  {t: 549, v: 204},
  {t: 552, v: 52},
];

// Precompute smooth arc-length table for t in [487.5 .. 542] so echo discs are evenly spaced along the curve!
const ARC_STEPS = 240;
const ARC_TABLE: Array<{t: number; s: number}> = (() => {
  const arr: Array<{t: number; s: number}> = [{t: 487.5, s: 0}];
  let prev = evalTimedSpline(BALL_POS, 487.5);
  let total = 0;
  for (let i = 1; i <= ARC_STEPS; i++) {
    const t = lerp(487.5, 542, i / ARC_STEPS);
    const p = evalTimedSpline(BALL_POS, t);
    total += Math.hypot(p.x - prev.x, p.y - prev.y);
    arr.push({t, s: total});
    prev = p;
  }
  return arr;
})();

const arcLengthAtT = (t: number): number => {
  const c = clamp(t, 487.5, 542);
  const idx = ((c - 487.5) / (542 - 487.5)) * ARC_STEPS;
  const i0 = Math.floor(idx);
  const i1 = Math.min(ARC_STEPS, i0 + 1);
  return lerp(ARC_TABLE[i0].s, ARC_TABLE[i1].s, idx - i0);
};

const tAtArcLength = (s: number): number => {
  if (s <= 0) return 487.5;
  const maxS = ARC_TABLE[ARC_STEPS].s;
  if (s >= maxS) return 542;
  let lo = 0;
  let hi = ARC_STEPS;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (ARC_TABLE[mid].s < s) lo = mid;
    else hi = mid;
  }
  const f = (s - ARC_TABLE[lo].s) / Math.max(0.0001, ARC_TABLE[hi].s - ARC_TABLE[lo].s);
  return lerp(ARC_TABLE[lo].t, ARC_TABLE[hi].t, f);
};

/**
 * Act 3A (Global frames 462..553, local 0..91):
 * Upgraded with arc-length-uniform Nautilus echo discs (silky smooth outer contour matching REF f=510 & f=530!)
 * and crisp right-trailing hollow outline peel during snap-back (matching REF f=549!).
 */
export const Scene3ASpiralEcho: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 462
  const g = frame + 462;

  const headPos = evalTimedSpline(BALL_POS, g);
  const headR = Math.max(2, evalTimedScalar(BALL_RAD, g));

  const retract = remap(g, 543, 552, 0, 1, easeInCubic);
  const outlineSnap = remap(g, 544, 549, 0, 1, easeInOutCubic);

  const echoes: Array<{
    key: number;
    x: number;
    y: number;
    r: number;
    fill: string;
    fillOpacity: number;
    stroke: string;
    strokeWidth: number;
  }> = [];

  if (g >= 469 && g < 487) {
    const lagT = Math.max(468, g - 1.8);
    const p = evalTimedSpline(BALL_POS, lagT);
    const r = evalTimedScalar(BALL_RAD, lagT);
    echoes.push({
      key: 0,
      x: p.x,
      y: p.y,
      r,
      fill: 'none',
      fillOpacity: 0,
      stroke: 'rgba(255,255,255,0.48)',
      strokeWidth: 1.4,
    });
  } else if (g >= 487.5 && g <= 551) {
    const currentMaxS = arcLengthAtT(Math.min(g, 542));
    // During retraction (f=544..552), clip the oldest tail discs first so ONLY the inner right-hand arcs remain as crisp outlines (matches REF f=549!)
    const startS = lerp(0, currentMaxS * 0.62, outlineSnap);
    const count = 44;

    for (let i = 0; i < count; i++) {
      const u = i / count; // 0 = oldest visible -> 1 = right behind head
      const sSample = lerp(startS, currentMaxS, u);
      const tSample = tAtArcLength(sSample);
      const rawPos = evalTimedSpline(BALL_POS, tSample);
      const rawR = evalTimedScalar(BALL_RAD, tSample);

      // Gentle pull toward center only at very end (f=549..552), keeping crisp right-hand rings visible at f=549!
      const pull = remap(g, 548, 552, 0, 1, easeInCubic);
      const x = lerp(rawPos.x, CX, pull * 0.85);
      const y = lerp(rawPos.y, CY, pull * 0.85);
      const r = lerp(rawR, headR * 0.88, pull);

      // Full-path progress uFull (0 at tail bottom-left -> 1 at center head)
      const uFull = sSample / Math.max(1, ARC_TABLE[ARC_STEPS].s);
      const shade = Math.round(lerp(62, 245, Math.pow(uFull, 0.92)));
      const baseFillAlpha =
        uFull < 0.25
          ? lerp(0.18, 0.56, uFull / 0.25)
          : lerp(0.58, 0.98, (uFull - 0.25) / 0.75);

      // At f=544..549, older rings peel to transparent crisp outlines while the newest 4-5 behind head keep soft translucent fill!
      const fillFade = clamp(1 - outlineSnap * (1.85 - u * 1.45), 0, 1);
      const finalFillOpacity = baseFillAlpha * fillFade * (1 - pull);

      const strokeAlpha =
        outlineSnap > 0.05
          ? clamp(lerp(0.28, 0.52, u) * (1 - pull * 0.9), 0, 0.58)
          : uFull < 0.34
            ? lerp(0.24, 0.34, uFull / 0.34)
            : 0.12;

      if (finalFillOpacity <= 0.005 && strokeAlpha <= 0.01) continue;

      echoes.push({
        key: i + 1,
        x,
        y,
        r: Math.max(1, r),
        fill: `rgb(${shade},${shade},${shade})`,
        fillOpacity: finalFillOpacity,
        stroke: `rgba(255,255,255,${strokeAlpha.toFixed(3)})`,
        strokeWidth: outlineSnap > 0.1 ? 1.25 : 0.95,
      });
    }
  }

  return (
    <AbsoluteFill>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{display: 'block'}}
      >
        {echoes.map((e) => (
          <circle
            key={e.key}
            cx={e.x}
            cy={e.y}
            r={e.r}
            fill={e.fill}
            fillOpacity={e.fillOpacity}
            stroke={e.stroke}
            strokeWidth={e.strokeWidth}
          />
        ))}
        <circle cx={headPos.x} cy={headPos.y} r={headR} fill="#ffffff" />
      </svg>
    </AbsoluteFill>
  );
};
