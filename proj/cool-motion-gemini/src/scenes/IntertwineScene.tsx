import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut, snapOut} from '../timeline';

/**
 * 5-petal stylized Sakura/Lotus geometric spirograph matching f_178.png.
 */
const SakuraSpirograph: React.FC<{cx: number; cy: number; rot: number; scale: number; opacity?: number}> = ({
  cx,
  cy,
  rot,
  scale,
  opacity = 1,
}) => {
  const petals = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})`} fill="none" opacity={opacity}>
      {petals.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          {/* Inner heart-notched sakura petal */}
          <path
            d="M 0,0 C -74,-48 -134,-146 -78,-208 C -42,-244 -10,-212 0,-172 C 10,-212 42,-244 78,-208 C 134,-146 74,-48 0,0 Z"
            stroke="rgba(255,255,255,0.62)"
            strokeWidth={1.2}
          />
          {/* Mid sweeping pointed lotus-star petal reaching far across canvas */}
          <path
            d="M 0,0 C -138,-178 -118,-425 0,-605 C 118,-425 138,-178 0,0 Z"
            stroke="rgba(255,255,255,0.44)"
            strokeWidth={1.15}
          />
          {/* Broad intersecting curved floral envelope sweeping past edges */}
          <path
            d="M -395,-250 C -245,-590 245,-590 395,-250 C 595,125 295,610 0,685"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth={1.25}
          />
          {/* Outer dramatic pointed star-arch flare crossing the entire 1920x1080 frame */}
          <path
            d="M -565,-380 Q 0,-740 565,-380"
            stroke="rgba(255,255,255,0.52)"
            strokeWidth={1.2}
          />
          <path
            d="M -790,-495 Q 0,-625 790,-495"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth={1.05}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Shot 10 — "intertwine / Infinite Extension" (Sakura Spirograph -> Dark Matte 3D Torus/Discs)
 * Duration: 32 frames (local f = 0..31, global 170..201)
 *   f = 0..10  : Full-bleed 5-petal sakura spirograph rotating slowly with subtle radial glow
 *   f = 11..31 : Matte charcoal pillarbox bars close in to a central 1152x1080 black square;
 *                dark matte 3D-shaded torus/disc & floating smaller disc/orb glide diagonally
 *                across sweeping wireframe orbits, holding cleanly into the loop cut!
 */
export const IntertwineScene: React.FC<{f: number}> = ({f}) => {
  const isTorusPhase = f >= 11;
  const spiroRot = f * 2.1;
  const spiroScale = interpolate(f, [0, 10], [1.08, 1.0], {extrapolateRight: 'clamp'});

  // Soft moving spotlight behind sakura spirograph (f=0..10)
  const glowX = interpolate(f, [0, 10], [1340, 620], {extrapolateRight: 'clamp'});
  const glowY = interpolate(f, [0, 10], [210, 420], {extrapolateRight: 'clamp'});

  // Phase B: Torus & floating disc glide diagonally from upper-right toward center-down-right
  const torusProgress = clamp(f, [11, 22], [0, 1], sharpOut);
  const torusX = interpolate(torusProgress, [0, 1], [690, 650]) + Math.sin((f - 11) * 0.14) * 8;
  const torusY = interpolate(torusProgress, [0, 1], [190, 615]);
  const torusHoleR = clamp(f, [13, 21], [0.1, 1.0], snapOut);

  const discProgress = clamp(f, [14, 26], [0, 1], sharpOut);
  const discX = interpolate(discProgress, [0, 1], [1040, 865]);
  const discY = interpolate(discProgress, [0, 1], [250, 395]);

  return (
    <AbsoluteFill style={{backgroundColor: isTorusPhase ? '#1c1c1c' : '#050505', overflow: 'hidden'}}>
      {/* Phase A: Full-bleed 5-petal Sakura Spirograph */}
      {!isTorusPhase && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <defs>
            <radialGradient id="sakuraGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
              <stop offset="55%" stopColor="#888888" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={glowX} cy={glowY} r={420} fill="url(#sakuraGlow)" />
          <SakuraSpirograph cx={960} cy={540} rot={spiroRot} scale={spiroScale} />
        </svg>
      )}

      {/* Phase B: Framed Central Dark 1152x1080 Square + 3D Matte Torus & Floating Disc */}
      {isTorusPhase && (
        <div
          style={{
            position: 'absolute',
            left: 384,
            top: 0,
            width: 1152,
            height: 1080,
            backgroundColor: '#060606',
            overflow: 'hidden',
          }}
        >
          <svg width={1152} height={1080} style={{position: 'absolute', inset: 0}}>
            <defs>
              {/* Dark matte 3D torus surface shading */}
              <linearGradient id="torusBodyGrad" x1="12%" y1="15%" x2="88%" y2="85%">
                <stop offset="0%" stopColor="#0b0b0b" />
                <stop offset="45%" stopColor="#262626" />
                <stop offset="85%" stopColor="#3c3c3c" />
                <stop offset="100%" stopColor="#1b1b1b" />
              </linearGradient>
              {/* Deep inner recessed cavity gradient */}
              <linearGradient id="torusHoleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2b2b2b" />
                <stop offset="45%" stopColor="#0e0e0e" />
                <stop offset="100%" stopColor="#050505" />
              </linearGradient>
              {/* Smaller floating disc 3D shading */}
              <linearGradient id="miniDiscGrad" x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#424242" />
                <stop offset="55%" stopColor="#222222" />
                <stop offset="100%" stopColor="#0c0c0c" />
              </linearGradient>
            </defs>

            {/* Offset wireframe spirograph + tilted orbital rings in background */}
            <SakuraSpirograph cx={365} cy={715} rot={spiroRot * 0.7} scale={0.78} opacity={0.55} />
            <g
              transform="translate(465, 625) rotate(38)"
              fill="none"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth={1.1}
            >
              <ellipse cx={0} cy={0} rx={510} ry={405} />
              <ellipse cx={45} cy={-55} rx={445} ry={345} strokeOpacity={0.28} />
              <ellipse cx={-30} cy={35} rx={395} ry={290} strokeOpacity={0.22} />
            </g>

            {/* Large 3D matte dark torus / ring */}
            <g transform={`translate(${torusX}, ${torusY}) rotate(44)`}>
              {/* Outer rim thickness shadow */}
              <ellipse cx={-12} cy={14} rx={362} ry={218} fill="#0c0c0c" opacity={0.9} />
              {/* Main lit matte torus top surface */}
              <ellipse
                cx={0}
                cy={0}
                rx={358}
                ry={212}
                fill="url(#torusBodyGrad)"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth={1}
              />
              {/* Recessed dark center hole */}
              <ellipse
                cx={12}
                cy={-8}
                rx={164 * torusHoleR}
                ry={96 * torusHoleR}
                fill="url(#torusHoleGrad)"
              />
            </g>

            {/* Floating smaller 3D matte disc + mini cap orb */}
            <g transform={`translate(${discX}, ${discY}) rotate(44)`}>
              <ellipse cx={-6} cy={10} rx={138} ry={76} fill="#090909" opacity={0.85} />
              <ellipse
                cx={0}
                cy={0}
                rx={136}
                ry={74}
                fill="url(#miniDiscGrad)"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth={0.9}
              />
              {/* Tiny nested orb hovering on top */}
              <ellipse
                cx={24}
                cy={-28}
                rx={42}
                ry={26}
                fill="url(#miniDiscGrad)"
                opacity={clamp(f, [18, 25], [0, 1])}
              />
            </g>

            {/* Crisp foreground wireframe orbit slicing across the torus */}
            <g
              transform="translate(565, 575) rotate(42)"
              fill="none"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth={1.05}
            >
              <ellipse cx={0} cy={0} rx={455} ry={285} />
            </g>
          </svg>
        </div>
      )}

      {/* Persistent centered "intertwine / Infinite Extension" typography */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontFamily: FONTS.condensed,
            fontSize: 122,
            fontWeight: 200,
            color: '#f2f2f2',
            letterSpacing: '-0.02em',
            lineHeight: 0.9,
            transform: 'scaleX(0.62)',
            display: 'inline-block',
          }}
        >
          intertwine
        </span>
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            gap: 14,
            fontFamily: FONTS.sans,
            fontSize: 20,
            fontWeight: 600,
            color: '#e8e8e8',
            letterSpacing: '-0.01em',
          }}
        >
          <span>Infinite</span>
          <span>Extension</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
