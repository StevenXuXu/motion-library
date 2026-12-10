import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut} from '../timeline';

/**
 * Shot 06 — "scripts / delay / fixation time"
 * Duration: 23 frames (local f = 0..22, global 93..115)
 *   f = 0..2  : Razor-sharp white-to-black triangular blade wipe + swirling ribbon curls
 *   f = 2..22 : Dark stage with subtle diagonal checkerboard right-half, giant "scripts"
 *               ("sc" white, "ripts" light gray), floating shaded square, beveled ring-block,
 *               vertical 3D ellipsoid, slanted dot-matrix, thin circle arcs, and radiating rays.
 */
export const ScriptsScene: React.FC<{f: number}> = ({f}) => {
  // Subtle continuous upward-right drift across f=2..22
  const driftY = interpolate(f, [2, 18, 22], [18, -14, -162], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cubeDriftY = interpolate(f, [2, 22], [10, -48], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ellipDriftY = interpolate(f, [2, 22], [45, -18], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const starRot = f * 7;

  // Opening blade wipe progress (f = 0..3)
  const bladeActive = f <= 3;
  const bladeShift = clamp(f, [0, 3], [0, 1280], sharpOut);
  const bladeOpacity = clamp(f, [1.5, 3], [1, 0]);
  const contentReveal = clamp(f, [0, 1, 3], [0.22, 0.94, 1]);

  return (
    <AbsoluteFill style={{backgroundColor: '#050505', overflow: 'hidden'}}>
      {/* Subtle diagonal checkerboard texture on right half */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern
            id="scriptsChecker"
            width={28}
            height={28}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-40)"
          >
            <rect width={14} height={14} fill="#0e0e0e" />
            <rect x={14} y={14} width={14} height={14} fill="#0e0e0e" />
          </pattern>
          <linearGradient id="checkerMaskGrad" x1="25%" y1="15%" x2="85%" y2="75%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="55%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
          <mask id="checkerMask">
            <rect width={1920} height={1080} fill="url(#checkerMaskGrad)" />
          </mask>

          {/* Shaded square gradient (bright left -> deep dark right) */}
          <linearGradient id="squareShade" x1="0%" y1="0%" x2="100%" y2="30%">
            <stop offset="0%" stopColor="#c4c4c4" />
            <stop offset="45%" stopColor="#606060" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </linearGradient>

          {/* Vertical ellipsoid 3D shading */}
          <linearGradient id="ellipShade" x1="0%" y1="0%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="#9c9c9c" />
            <stop offset="55%" stopColor="#525252" />
            <stop offset="100%" stopColor="#1c1c1c" />
          </linearGradient>

          {/* Horizontal soft shelf bar gradient */}
          <linearGradient id="shelfGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#262626" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#141414" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#080808" stopOpacity="0" />
          </linearGradient>

          {/* Opening blade wipe gradient */}
          <linearGradient id="bladeGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="72%" stopColor="#f2f2f2" />
            <stop offset="100%" stopColor="#080808" />
          </linearGradient>
        </defs>

        <rect
          width={1920}
          height={1080}
          fill="url(#scriptsChecker)"
          mask="url(#checkerMask)"
          opacity={0.9}
        />

        {/* Main composition revealed after blade */}
        <g opacity={contentReveal}>
          {/* Large delicate thin white circle framing left side */}
          <circle
            cx={175}
            cy={635 + driftY * 0.4}
            r={430}
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth={1.1}
          />
          {/* Secondary thin circle behind c / r / i */}
          <circle
            cx={830}
            cy={405 + driftY * 0.5}
            r={142}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.0}
          />

          {/* Bottom-left slanted white dot-matrix parallelogram */}
          <g fill="#d8d8d8" opacity={0.82} transform={`translate(0, ${driftY * 0.3})`}>
            {Array.from({length: 7}).map((_, r) =>
              Array.from({length: 11}).map((__, c) => (
                <circle
                  key={`${r}-${c}`}
                  cx={320 + c * 32 - r * 10}
                  cy={655 + r * 20}
                  r={1.7}
                />
              )),
            )}
          </g>

          {/* Subtle dark horizontal ground shelf */}
          <polygon
            points={`475,${755 + driftY * 0.2} 1420,${755 + driftY * 0.2} 1380,${712 + driftY * 0.2} 540,${712 + driftY * 0.2}`}
            fill="url(#shelfGrad)"
          />

          {/* Right radiating thin straight rays + curved ribbon arcs */}
          <g
            transform={`translate(1415, ${495 + driftY * 0.4})`}
            stroke="rgba(255,255,255,0.34)"
            strokeWidth={0.95}
            fill="none"
          >
            {[
              [-280, 120, 140, -140],
              [-140, -210, 180, 290],
              [20, -230, -90, 390],
              [95, -180, -35, 385],
              [-240, -90, 220, 160],
              [-260, 25, 195, -55],
            ].map(([x1, y1, x2, y2], idx) => (
              <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
            ))}
            {[0, 1, 2, 3, 4].map((k) => (
              <path
                key={`arc-${k}`}
                d={`M ${-40 + k * 14},${-130 + k * 24} Q ${65 + k * 10},${-25 + k * 12} ${-15 + k * 18},${85 + k * 14}`}
                strokeOpacity={0.32 - k * 0.04}
              />
            ))}
          </g>

          {/* Giant "scripts" typography */}
          <g transform={`translate(0, ${driftY})`}>
            <text
              x={292}
              y={652}
              fontFamily={FONTS.sans}
              fontSize={430}
              fontWeight={300}
              letterSpacing="-0.025em"
            >
              <tspan fill="#f5f5f5">sc</tspan>
              <tspan fill="#7a7a7a">r</tspan>
              <tspan fill="#888888">i</tspan>
              <tspan fill="#848484">pts</tspan>
            </text>
            {/* Bright white dot on the "i" */}
            <circle cx={960} cy={326} r={24} fill="#f5f5f5" />
          </g>

          {/* Floating shaded gradient square over s / c */}
          <rect
            x={424}
            y={308 + cubeDriftY}
            width={220}
            height={220}
            fill="url(#squareShade)"
          />

          {/* "delay" label inside c + tiny dot emblem */}
          <g transform={`translate(0, ${driftY * 0.8})`}>
            <text
              x={568}
              y={566}
              fill="#e2e2e2"
              fontFamily={FONTS.sans}
              fontSize={42}
              fontWeight={300}
              letterSpacing="-0.01em"
            >
              delay
            </text>
            <g fill="#d0d0d0" transform="translate(730, 536)">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                <circle
                  key={idx}
                  cx={(idx % 3) * 5.5}
                  cy={Math.floor(idx / 3) * 5.5}
                  r={1.4}
                />
              ))}
            </g>
          </g>

          {/* Tilted 3D beveled square with recessed dark circle over r / i */}
          <g transform={`translate(876, ${535 + cubeDriftY * 0.7}) rotate(15)`}>
            {/* Shadow underside */}
            <polygon points="-76,82 78,82 62,96 -62,96" fill="#0c0c0c" opacity={0.85} />
            {/* Front beveled face */}
            <rect x={-76} y={-82} width={152} height={164} fill="#5e5e5e" />
            {/* Bright top-left highlight triangle */}
            <polygon points="-76,-82 76,-82 -76,12" fill="#d8d8d8" opacity={0.82} />
            {/* Dark bevel edge */}
            <polygon points="62,-82 76,-82 76,82 62,82" fill="#2c2c2c" />
            {/* Recessed circular speaker ring */}
            <circle cx={6} cy={4} r={46} fill="#8a8a8a" />
            <circle cx={6} cy={4} r={32} fill="#2e2e2e" />
            <circle cx={6} cy={4} r={18} fill="#181818" opacity={0.5} />
            {/* Tiny dark notch bar top-left */}
            <rect x={-52} y={-68} width={38} height={6} fill="#222222" />
          </g>

          {/* "fixation / time" stacked behind vertical ellipsoid */}
          <g transform={`translate(988, ${535 + driftY * 0.6})`} fill="rgba(220,220,220,0.42)">
            <text x={0} y={0} fontFamily={FONTS.sans} fontSize={44} fontWeight={200}>
              fixatio
            </text>
            <text x={0} y={40} fontFamily={FONTS.sans} fontSize={36} fontWeight={600}>
              time
            </text>
          </g>

          {/* Elongated vertical shaded 3D ellipsoid over p */}
          <ellipse
            cx={1138}
            cy={608 + ellipDriftY}
            rx={25}
            ry={128}
            fill="url(#ellipShade)"
          />

          {/* Bottom-right sharp 9-point shaded starburst */}
          <g transform={`translate(1178, ${766 + ellipDriftY * 0.5}) rotate(${starRot})`}>
            <polygon
              points={Array.from({length: 18})
                .map((_, idx) => {
                  const a = (idx * Math.PI) / 9;
                  const r = idx % 2 === 0 ? 52 : 16;
                  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
                })
                .join(' ')}
              fill="url(#squareShade)"
            />
          </g>

          {/* Top decorative accents: tilted 8x4 dot-block + tiny ~~~ wave */}
          <g transform={`translate(606, ${255 + cubeDriftY * 0.35}) rotate(-34)`} fill="#e8e8e8">
            {Array.from({length: 32}).map((_, idx) => (
              <circle key={idx} cx={(idx % 8) * 5.2} cy={Math.floor(idx / 8) * 5.2} r={1.6} />
            ))}
          </g>
          <path
            d="M 1098,280 L 1106,272 L 1114,280 L 1122,272 L 1130,280"
            fill="none"
            stroke="#e0e0e0"
            strokeWidth={2.2}
            transform={`translate(0, ${driftY * 0.4})`}
          />
        </g>

        {/* Opening razor white-to-black wedge blade wipe (f = 0..3) */}
        {bladeActive && (
          <g opacity={bladeOpacity}>
            <polygon
              points={`${-60 + bladeShift * 0.4},645 ${780 + bladeShift * 0.55},465 ${780 + bladeShift * 0.55},655 ${-60 + bladeShift * 0.4},665`}
              fill="url(#bladeGrad)"
            />
            {/* Decorative spiral ribbon flourish on right during wipe */}
            <g transform="translate(1240, 560)" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={1.2}>
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <path
                  key={k}
                  d={`M ${k * 18},${-85 + k * 14} C ${95 + k * 18},${-20} ${95 + k * 18},110 ${-15 + k * 14},145`}
                />
              ))}
            </g>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
