import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, snapOut} from '../timeline';

/**
 * Shot 05 — "geometrical 'regularity'"
 * Duration: 17 frames (local f = 0..16, global 76..92)
 *   f = 0..2  : Overlaid on Shot 04! 12-petal scalloped dark iris blooms inward from edges
 *   f = 3..16 : Pure black background with 18-fold delicate white circular geometric mandala
 *               unfolding and rotating around "geometrical 'regularity'" (font cycling!)
 */
export const RegularityScene: React.FC<{f: number}> = ({f}) => {
  // Phase 1: Scalloped dark iris closing over Shot 04 (f = 0..3)
  if (f < 3) {
    const irisRadius = interpolate(f, [0, 1, 2], [432, 748, 831], {extrapolateRight: 'clamp'});
    const petals = 12;
    const pts: string[] = [];
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2 + f * 0.14;
      const wave = 1 + 0.34 * Math.cos(petals * a);
      const r = irisRadius * wave;
      pts.push(`${(960 + Math.cos(a) * r).toFixed(1)},${(540 + Math.sin(a) * r).toFixed(1)}`);
    }
    const irisPath = `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;

    return (
      <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {/* Solid black mask outside the expanding scalloped iris */}
          <path d={irisPath} fill="#050505" />
          {/* Delicate scalloped wireframe rings framing the closing iris */}
          {[0.94, 1.12, 1.28].map((mult, idx) => {
            const ringPts: string[] = [];
            for (let i = 0; i <= steps; i++) {
              const a = (i / steps) * Math.PI * 2 + f * 0.14 + idx * 0.12;
              const wave = 1 + (0.32 - idx * 0.05) * Math.cos(petals * a);
              const r = irisRadius * mult * wave;
              ringPts.push(
                `${(960 + Math.cos(a) * r).toFixed(1)},${(540 + Math.sin(a) * r).toFixed(1)}`,
              );
            }
            return (
              <path
                key={idx}
                d={`M ${ringPts[0]} L ${ringPts.slice(1).join(' L ')} Z`}
                fill="none"
                stroke="rgba(255,255,255,0.42)"
                strokeWidth={1.5}
                strokeDasharray="33 5 7 4"
              />
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  // Phase 2: Full 18-fold geometric mandala (f = 3..16)
  const t = clamp(f, [3, 16], [0, 1]);
  const ringR = interpolate(f, [3, 6, 11, 16], [407, 358, 317, 239], {
    extrapolateRight: 'clamp',
    easing: snapOut,
  });
  const outerRingR = ringR * 1.095;
  const rotDeg = (f - 3) * 2.4;
  const spokes = 18;
  const petalAmp = interpolate(f, [3, 8, 16], [64, 28, 14], {extrapolateRight: 'clamp'});
  const rayStretch = interpolate(f, [3, 16], [1.0, 1.38], {extrapolateRight: 'clamp'});

  // Font cycling for "regularity" just like the reference video!
  const regStyles: React.CSSProperties[] = [
    {fontFamily: FONTS.sans, fontWeight: 200, fontStyle: 'normal', fontSize: 22},
    {fontFamily: FONTS.serif, fontWeight: 400, fontStyle: 'italic', fontSize: 24},
    {fontFamily: FONTS.script, fontWeight: 400, fontStyle: 'normal', fontSize: 30},
    {fontFamily: FONTS.mono, fontWeight: 300, fontStyle: 'normal', fontSize: 19},
    {fontFamily: FONTS.condensed, fontWeight: 300, fontStyle: 'italic', fontSize: 25},
    {fontFamily: FONTS.script, fontWeight: 400, fontStyle: 'normal', fontSize: 29},
  ];
  const regStyle = regStyles[Math.floor((f - 3) / 2) % regStyles.length];

  return (
    <AbsoluteFill style={{backgroundColor: '#050505', overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(960, 540) rotate(${rotDeg})`} fill="none">
          {/* Outer radiating geometric lattice web */}
          {Array.from({length: spokes}).map((_, i) => {
            const a0 = (i / spokes) * Math.PI * 2;
            const a1 = ((i + 1) / spokes) * Math.PI * 2;
            const a2 = ((i + 2.5) / spokes) * Math.PI * 2;
            const aMid = (a0 + a1) * 0.5;

            const r0 = ringR;
            const rMid = ringR + petalAmp + t * 210;
            const rFar = 1160 * rayStretch;

            const x0 = Math.cos(a0) * r0;
            const y0 = Math.sin(a0) * r0;
            const x1 = Math.cos(a1) * r0;
            const y1 = Math.sin(a1) * r0;

            const xm = Math.cos(aMid) * rMid;
            const ym = Math.sin(aMid) * rMid;

            const xf = Math.cos(a0) * rFar;
            const yf = Math.sin(a0) * rFar;
            const xf2 = Math.cos(a2) * rFar;
            const yf2 = Math.sin(a2) * rFar;

            // Ornate petal claw on ring + sweeping parabolic outer chords
            return (
              <g key={i}>
                {/* Long radiating curved web lines */}
                <path
                  d={`M ${x0.toFixed(1)},${y0.toFixed(1)} Q ${xm.toFixed(1)},${ym.toFixed(1)} ${xf2.toFixed(1)},${yf2.toFixed(1)}`}
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth={1.35}
                  strokeDasharray={i % 3 === 0 ? "26 3 4 8" : "12 4 2 5"}
                  strokeDashoffset={-f * (i % 3 + 1)}
                />
                <path
                  d={`M ${x1.toFixed(1)},${y1.toFixed(1)} Q ${xm.toFixed(1)},${ym.toFixed(1)} ${xf.toFixed(1)},${yf.toFixed(1)}`}
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth={1.35}
                  strokeDasharray={i % 3 === 0 ? "26 3 4 8" : "12 4 2 5"}
                  strokeDashoffset={-f * (i % 3 + 1)}
                />
                {/* Ornate double-lobed floral claw hugging the ring perimeter */}
                <path
                  d={`M ${(Math.cos(a0) * outerRingR).toFixed(1)},${(Math.sin(a0) * outerRingR).toFixed(1)} Q ${(Math.cos(aMid) * (ringR - petalAmp * 0.85)).toFixed(1)},${(Math.sin(aMid) * (ringR - petalAmp * 0.85)).toFixed(1)} ${(Math.cos(a1) * outerRingR).toFixed(1)},${(Math.sin(a1) * outerRingR).toFixed(1)}`}
                  stroke="rgba(255,255,255,0.58)"
                  strokeWidth={1.15}
                />
                <path
                  d={`M ${(Math.cos(a0) * ringR).toFixed(1)},${(Math.sin(a0) * ringR).toFixed(1)} Q ${(Math.cos(aMid) * (outerRingR + petalAmp * 0.65)).toFixed(1)},${(Math.sin(aMid) * (outerRingR + petalAmp * 0.65)).toFixed(1)} ${(Math.cos(a1) * ringR).toFixed(1)},${(Math.sin(a1) * ringR).toFixed(1)}`}
                  stroke="rgba(255,255,255,0.46)"
                  strokeWidth={1.35}
                  strokeDasharray={i % 3 === 0 ? "26 3 4 8" : "12 4 2 5"}
                  strokeDashoffset={-f * (i % 3 + 1)}
                />
                {/* Tiny node dot on ring intersection */}
                <circle
                  cx={Math.cos(a0) * outerRingR}
                  cy={Math.sin(a0) * outerRingR}
                  r={1.8}
                  fill="rgba(255,255,255,0.55)"
                />
              </g>
            );
          })}

          {/* Concentric primary & outer harmonic circles */}
          <circle cx={0} cy={0} r={ringR} stroke="rgba(255,255,255,0.53)" strokeWidth={1.45} strokeDasharray="22 3 7 5" />
          <circle
            cx={0}
            cy={0}
            r={outerRingR}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth={0.9}
          />
          <circle
            cx={0}
            cy={0}
            r={ringR * 2.15}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={0.85}
          />
          <circle
            cx={0}
            cy={0}
            r={ringR * 3.25}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth={0.85}
          />
        </g>
      </svg>

      {/* Center typography: geometrical "regularity" */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          opacity: clamp(f, [4, 6], [0, 1]),
        }}
      >
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 21,
            fontWeight: 600,
            color: '#f2f2f2',
            letterSpacing: '-0.02em',
          }}
        >
          geometrical
        </span>
        <span
          style={{
            color: '#d8d8d8',
            lineHeight: 1,
            ...regStyle,
          }}
        >
          &ldquo;regularity&rdquo;
        </span>
      </div>
    </AbsoluteFill>
  );
};
