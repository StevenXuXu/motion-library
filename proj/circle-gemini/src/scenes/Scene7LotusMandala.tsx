import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  WIDTH,
  clamp,
  easeInOutCubic,
  easeOutQuart,
  lerp,
  remap,
} from '../lib/math';

const buildVesicaPath = (R: number, dx: number): string => {
  const halfH = Math.sqrt(Math.max(1, R * R - dx * dx));
  const topY = -2 * halfH;
  return `M 0 0 A ${R} ${R} 0 0 0 0 ${topY.toFixed(2)} A ${R} ${R} 0 0 0 0 0 Z`;
};

const buildPetalPath = (length: number, halfWidth: number): string => {
  const r = (length * length + 4 * halfWidth * halfWidth) / (8 * halfWidth);
  return `M 0 0 A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 0 ${(-length).toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 0 0 Z`;
};

const PETAL_COUNT = 12;
const PETAL_INDICES = Array.from({length: PETAL_COUNT}, (_, i) => i);

/**
 * Act 7 (Global frames 1129..1271, local 0..142):
 * Refined to exact match with REF f=1140, f=1165, f=1176 (pure Vesica hand-fan!), and f=1210:
 * - Crisp black V-notches between the 12 bright frosted-white outer petals
 * - Clean contrast between silver-frosted outer 12 petals, glowing Spirograph arcs, bright white inner 12 petals,
 *   and delicate silver-gray center rosette filigree veins!
 * - Sweeping giant glowing background construction circles (R = 760px)
 */
export const Scene7LotusMandala: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 1129
  const g = frame + 1129;

  const dotPop = remap(g, 1129, 1136, 0, 1, easeOutQuart);
  const split = remap(g, 1146, 1158, 0, 1, easeInOutCubic);

  // Pure Vesica Piscis 12-card clockwise iris fan-out across f=1170.5..1179 (so f=1176 shows exact ~210° hand-fan!)
  const fanOut = remap(g, 1170.5, 1179, 0, 1, easeInOutCubic);

  // Outer giant petals & sweeping background arcs bloom sharply right as the fan completes (f=1177.8..1181.5!)
  const outerBloom = remap(g, 1177.8, 1181.5, 0, 1, easeOutQuart);

  // Rotation curve: graceful steady clockwise rotation + exponential spin-up right before f=1271
  const steadyRot = remap(g, 1180, 1270, 0, 16.5);
  const accelT = clamp((g - 1246) / 24, 0, 1);
  const accelRot = Math.pow(accelT, 3.1) * 98;
  const mandalaRot = steadyRot + accelRot;
  const spiroRot = mandalaRot * 0.72 - remap(g, 1180, 1270, 0, 10);

  if (g < 1169) {
    const R = lerp(98, 201, split);
    const dx = lerp(0, 150, split);
    const cyRing = lerp(CY, CY - 132, split);

    const halfH = Math.sqrt(Math.max(1, R * R - dx * dx));
    const lensTopY = cyRing - halfH;
    const lensBotY = cyRing + halfH;
    const lensPath =
      dx < 0.5
        ? ''
        : `M ${CX} ${lensBotY.toFixed(2)} A ${R} ${R} 0 0 0 ${CX} ${lensTopY.toFixed(2)} A ${R} ${R} 0 0 0 ${CX} ${lensBotY.toFixed(2)} Z`;

    return (
      <AbsoluteFill>
        <svg
          width={WIDTH}
          height={HEIGHT}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          style={{display: 'block'}}
        >
          {split < 0.01 ? (
            <circle cx={CX} cy={CY} r={98 * dotPop} fill="#ffffff" />
          ) : (
            <>
              <circle
                cx={CX - dx}
                cy={cyRing}
                r={R}
                fill="none"
                stroke="#ffffff"
                strokeWidth={2.0}
                strokeOpacity={clamp(split * 1.4, 0, 0.95)}
              />
              <circle
                cx={CX + dx}
                cy={cyRing}
                r={R}
                fill="none"
                stroke="#ffffff"
                strokeWidth={2.0}
                strokeOpacity={clamp(split * 1.4, 0, 0.95)}
              />
              <path d={lensPath} fill="#ffffff" />
            </>
          )}
        </svg>
      </AbsoluteFill>
    );
  }

  const innerVesicaPath = buildVesicaPath(201, 150);
  // Crisp outer 12 petals (reaching r=480px, clean sharp tips with black V-notches!)
  const outerPetalPath = buildPetalPath(480, 94);
  // Crisp inner 12 bright white star petals (reaching r=266px, distinct bright tips!)
  const innerStarPetalPath = buildPetalPath(266, 56);
  // Delicate curved filigree veins inside the white heart
  const centerVeinPath = buildPetalPath(225, 34);

  // Giant sweeping off-screen construction arcs (R = 760px, passing cleanly through center!)
  const giantCircleR = 760;
  const giantCircleScale = lerp(0.35, 1, outerBloom);
  const breath = 1 + 0.012 * Math.sin((g - 1180) * 0.12);

  return (
    <AbsoluteFill>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{display: 'block'}}
      >
        <defs>
          <filter id="lotusArcGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Crisp bright frosted-white gradient for the 12 outer petals (exact luminance of REF f_1210!) */}
          <linearGradient id="outerPetalGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ececf0" stopOpacity="0.94" />
            <stop offset="45%" stopColor="#e2e2e6" stopOpacity="0.82" />
            <stop offset="82%" stopColor="#f3f3f6" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
          </linearGradient>

          {/* Pure bright glowing white gradient for the 12 inner star petals */}
          <linearGradient id="innerStarGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#f2f2f5" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
          </linearGradient>
        </defs>

        <g transform={`translate(${CX} ${CY}) scale(${breath.toFixed(4)})`}>
          {/* LAYER 1: 12 Giant Glowing Sweeping Construction Circles extending off-screen */}
          {outerBloom > 0.01 && (
            <g
              transform={`rotate(${(mandalaRot * 0.85).toFixed(2)})`}
              filter="url(#lotusArcGlow)"
              opacity={outerBloom * 0.92}
            >
              {PETAL_INDICES.map((k) => {
                const ang = k * 30;
                const rad = ((ang - 90) * Math.PI) / 180;
                const R = giantCircleR * giantCircleScale;
                const cx = Math.cos(rad) * R;
                const cy = Math.sin(rad) * R;
                return (
                  <circle
                    key={`giant-${k}`}
                    cx={cx}
                    cy={cy}
                    r={R}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={2.2}
                    strokeOpacity={0.86}
                  />
                );
              })}
            </g>
          )}

          {/* LAYER 2: 12 Outer Frosted-White Lotus Petals (clean black V-notches between tips!) */}
          {outerBloom > 0.01 && (
            <g transform={`rotate(${mandalaRot.toFixed(2)})`}>
              {PETAL_INDICES.map((k) => {
                const ang = k * 30;
                return (
                  <g
                    key={`outer-p-${k}`}
                    transform={`rotate(${ang.toFixed(2)}) scale(${lerp(0.52, 1, outerBloom).toFixed(4)})`}
                  >
                    <path
                      d={outerPetalPath}
                      fill="url(#outerPetalGrad)"
                      fillOpacity={0.86 * outerBloom}
                      stroke="#ffffff"
                      strokeOpacity={0.42 * outerBloom}
                      strokeWidth={1.1}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* LAYER 3: Crisp Spirograph Circles (the original Vesica circles fanned 12x, woven over outer petals!) */}
          <g transform={`rotate(${spiroRot.toFixed(2)})`}>
            {PETAL_INDICES.map((k) => {
              const ang = k * 30 * fanOut;
              return (
                <g key={`spiro-${k}`} transform={`rotate(${ang.toFixed(2)})`}>
                  <circle
                    cx={-150}
                    cy={-132}
                    r={201}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={outerBloom > 0.5 ? 1.85 : 1.5}
                    strokeOpacity={lerp(0.75, 0.85, outerBloom)}
                  />
                  {outerBloom < 0.85 && (
                    <circle
                      cx={150}
                      cy={-132}
                      r={201}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={1.5}
                      strokeOpacity={lerp(0.75, 0, outerBloom)}
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* LAYER 4: Inner 12 Pure-White Sharp Pointed Petals (pure Vesica fan during f=1169..1177, crisp inner star during f=1178..1270!) */}
          <g transform={`rotate(${mandalaRot.toFixed(2)})`}>
            {PETAL_INDICES.map((k) => {
              const ang = k * 30 * fanOut;
              return (
                <g key={`inner-p-${k}`} transform={`rotate(${ang.toFixed(2)})`}>
                  <path
                    d={outerBloom > 0.2 ? innerStarPetalPath : innerVesicaPath}
                    fill="url(#innerStarGrad)"
                    fillOpacity={lerp(1.0, 0.94, outerBloom)}
                  />
                </g>
              );
            })}
          </g>

          {/* LAYER 5: Delicate Silver-Gray Curved Filigree Rosette Veins inside the bright white heart (matches REF f_1210!) */}
          {outerBloom > 0.08 && (
            <g
              transform={`rotate(${(mandalaRot + 15).toFixed(2)})`}
              opacity={outerBloom * 0.95}
            >
              {PETAL_INDICES.map((k) => {
                const ang = k * 30;
                return (
                  <g key={`vein-${k}`} transform={`rotate(${ang.toFixed(2)})`}>
                    <path
                      d={centerVeinPath}
                      fill="none"
                      stroke="rgba(182,182,190,0.68)"
                      strokeWidth={1.35}
                    />
                  </g>
                );
              })}
            </g>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
