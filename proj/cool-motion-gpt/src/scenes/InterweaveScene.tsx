import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut, snapOut} from '../timeline';

/**
 * Reusable core motif unit for Shot 04 (6-petal flower, shaded sphere, wire eye, pill bar,
 * sweeping concentric wire orbits, "consciousness / 交织", and "Pile up" card).
 */
const InterweaveUnit: React.FC<{
  f: number;
  mirrored?: boolean;
  showMountain?: boolean;
  showCard?: boolean;
  showOrbits?: boolean;
  showCross?: boolean;
}> = ({f, mirrored = false, showMountain = true, showCard = true, showOrbits = true, showCross = true}) => {
  const flowerRot = f * 7.5;
  const orbitExpand = clamp(f, [3, 8], [1.45, 1.0], snapOut);
  const orbitRot = f * 4.5;
  const pillWidth = clamp(f, [1.5, 4.5], [0, 215], sharpOut);
  const eyeScale = clamp(f, [1.5, 3.5], [0, 1], sharpOut);

  const petalD =
    'M 0,0 C -5,-32 -12,-66 -12,-92 C -12,-104 -6,-110 0,-110 C 6,-110 12,-104 12,-92 C 12,-66 5,-32 0,0 Z';

  return (
    <g transform={mirrored ? 'translate(1920, 0) scale(-1, 1)' : undefined}>
      {/* Background smooth bell-curve / horizon mountain */}
      {showMountain && (
        <path
          d={
            f < 4
              ? `M 0,602 C ${170 + f * 260},${424 - f * 110} ${172 + f * 355},${5 + f * 58} ${361 + f * 360},${9 + f * 65} C ${658 + f * 215},${65 + f * 37} ${1263 + f * 174},592 1920,650Z`
              : `M 0,645 Q 1120,625 1920,${545 - (f - 4) * 2} L 1920,645 Z`
          }
          fill="#343434"
        />
      )}

      {/* Horizon hairline */}
      <line x1={0} y1={645} x2={1920} y2={645} stroke="rgba(255,255,255,0.22)" strokeWidth={1.1} />

      {/* Concentric swirling thin elliptical orbits */}
      {showOrbits && f >= 3 && (
        <g
          transform={`translate(955, 540) scale(${orbitExpand})`}
          fill="none"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth={1.55}
        >
          {[
            {rx: 355, ry: 255, rot: -18 + orbitRot * 0.7, op: 0.78},
            {rx: 325, ry: 300, rot: 22 - orbitRot * 0.5, op: 0.65},
            {rx: 385, ry: 205, rot: -42 + orbitRot * 0.4, op: 0.56},
            {rx: 280, ry: 350, rot: 36 + orbitRot * 0.6, op: 0.62},
            {rx: 405, ry: 160, rot: -55 - orbitRot * 0.3, op: 0.45},
            {rx: 315, ry: 335, rot: 68 + orbitRot * 0.5, op: 0.52},
          ].map((o, i) => (
            <ellipse
              key={i}
              cx={0}
              cy={0}
              rx={o.rx}
              ry={o.ry}
              transform={`rotate(${o.rot})`}
              strokeOpacity={o.op}
              strokeDasharray={i % 2 === 0 ? "34 4 3 4" : "15 2 4 5"}
              strokeDashoffset={f * i * 3}
            />
          ))}
        </g>
      )}

      {/* Left spinning 6-petal white flower */}
      <g
        transform={`translate(${f < 3 ? 370 + f * 70 : 625}, ${f < 3 ? 585 : 540}) rotate(${flowerRot}) scale(${f < 3 ? 1.15 : 0.92})`}
      >
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d={petalD} fill="#ffffff" transform={`rotate(${a})`} />
        ))}
        <circle cx={0} cy={0} r={7} fill="#ffffff" />
      </g>

      {/* Tilted white diamond/square + shaded 3D sphere + small oval */}
      <g transform={`translate(${f < 3 ? 520 + f * 95 : 790}, ${f < 3 ? 540 : 545})`}>
        {f >= 3 && (
          <rect
            x={-24}
            y={-22}
            width={46}
            height={46}
            fill="#f4f4f4"
            transform="rotate(26)"
          />
        )}
        {/* Shaded sphere */}
        <defs>
          <radialGradient id="sphereGrad04" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#d8d8d8" />
            <stop offset="55%" stopColor="#585858" />
            <stop offset="100%" stopColor="#121212" />
          </radialGradient>
        </defs>
        <circle cx={38} cy={-48} r={34} fill="url(#sphereGrad04)" />
        {f >= 3 && <ellipse cx={92} cy={-6} rx={19} ry={22} fill="#f4f4f4" />}
      </g>

      {/* Wireframe latitude/longitude eye oval */}
      {eyeScale > 0.01 && (
        <g
          transform={`translate(${f < 3 ? 645 : 908}, ${f < 3 ? 345 : 482}) scale(${f < 3 ? 2.2 * eyeScale : 0.85 * eyeScale})`}
          fill="none"
          stroke="#ffffff"
          strokeWidth={1.6}
        >
          <ellipse cx={0} cy={0} rx={34} ry={17} />
          <ellipse cx={0} cy={0} rx={21} ry={17} />
          <ellipse cx={0} cy={0} rx={8} ry={17} />
        </g>
      )}

      {/* 4 white dots */}
      <g fill="#ffffff" transform={`translate(${f < 3 ? 410 + f * 120 : 785}, ${f < 3 ? 675 : 624})`}>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={i * 26} cy={0} r={10} />
        ))}
      </g>

      {/* Horizontal pill bar + vertical notch + 6x4 dot matrix */}
      {pillWidth > 1 && (
        <g transform={`translate(${f < 3 ? 580 : 950}, ${f < 3 ? 590 : 540})`}>
          <rect x={0} y={-18} width={22} height={36} fill="#ffffff" />
          <rect
            x={30}
            y={-6}
            width={f < 3 ? pillWidth * 2.4 : pillWidth}
            height={12}
            rx={6}
            fill="#ffffff"
          />
          {f >= 3 && (
            <g fill="#ffffff" transform="translate(265, -10)">
              {Array.from({length: 24}).map((_, idx) => (
                <circle key={idx} cx={(idx % 6) * 6} cy={Math.floor(idx / 6) * 6} r={1.8} />
              ))}
            </g>
          )}
        </g>
      )}

      {/* Typography: consciousness / 交织 */}
      {f >= 3 && (
        <g transform="translate(960, 718)" textAnchor="middle">
          <text
            x={0}
            y={0}
            fill="#e5e5e5"
            fontSize={18}
            fontFamily={FONTS.sans}
            fontWeight={500}
            letterSpacing="0.02em"
          >
            consciousness
          </text>
          <text
            x={0}
            y={64}
            fill="#f2f2f2"
            fontSize={62}
            fontFamily={FONTS.serifCn}
            fontWeight={300}
            letterSpacing="0.08em"
          >
            交织
          </text>
        </g>
      )}

      {/* Bottom-right "Pile up / NEKOPAPER" card */}
      {showCard && f >= 3 && (
        <g transform="translate(1168, 642)">
          <rect x={0} y={0} width={160} height={122} rx={3} fill="#efefef" />
          <line x1={8} y1={8} x2={152} y2={8} stroke="#222" strokeWidth={1} opacity={0.4} />
          <text
            x={10}
            y={38}
            fill="#0a0a0a"
            fontSize={28}
            fontFamily={FONTS.sans}
            fontWeight={700}
            letterSpacing="-0.02em"
          >
            Pile up
          </text>
          <text
            x={10}
            y={109}
            fill="#111111"
            fontSize={10}
            fontFamily={FONTS.sans}
            fontWeight={700}
          >
            NEKOPAPER
          </text>
        </g>
      )}

      {/* Glowing gradient light bar shooting in from left */}
      {f >= 5 && (
        <g>
          <defs>
            <linearGradient id="leftGlowBar" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="55%" stopColor="#b0b0b0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect
            x={clamp(f, [5, 8], [-400, 175], sharpOut)}
            y={705}
            width={520}
            height={22}
            fill="url(#leftGlowBar)"
          />
        </g>
      )}

      {/* Right intersecting cross hairlines */}
      {showCross && f >= 5 && (
        <g stroke="rgba(255,255,255,0.75)" strokeWidth={1.3}>
          <line x1={1338} y1={385} x2={1765} y2={765} />
          <line x1={1565} y1={215} x2={1502} y2={895} />
        </g>
      )}
    </g>
  );
};

/**
 * Shot 04 — "consciousness / 交织 -> 3-panel panoramic 3D floor grid"
 * Duration: 23 frames (local f = 0..22, global 56..78)
 *   f = 0..11 : Close-up mountain -> orbital interweave ("consciousness / 交织")
 *   f = 12..22: Pulls back into 3-panel mirrored gallery over receding 3D perspective floor grid
 */
export const InterweaveScene: React.FC<{f: number}> = ({f}) => {
  const isWide = f >= 12;

  if (!isWide) {
    return (
      <AbsoluteFill style={{backgroundColor: '#070707', overflow: 'hidden'}}>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <InterweaveUnit f={f} />
        </svg>
      </AbsoluteFill>
    );
  }

  // Wide 3-panel pullback (f = 12..22)
  const wideScale = clamp(f, [12, 14, 17, 20], [0.55, 0.5, 0.35, 0.31], snapOut);
  const floorTopY = 560;
  const floorBotY = clamp(f, [12, 14, 19], [1045, 1029, 907]);
  const floorHalfWTop = 440 + (wideScale - 0.34) * 1400;
  const floorHalfWBot = 720 + (wideScale - 0.34) * 1800;

  // Perspective floor grid lines
  const pCols = 22;
  const pRows = 11;
  const gridLines: React.ReactNode[] = [];
  for (let c = 0; c <= pCols; c++) {
    const u = c / pCols - 0.5;
    gridLines.push(
      <line
        key={`pc-${c}`}
        x1={960 + u * 2 * floorHalfWTop}
        y1={floorTopY}
        x2={960 + u * 2 * floorHalfWBot}
        y2={floorBotY}
        stroke={c % 5 === 0 ? "#9a9a9a" : "#646464"}
        strokeWidth={c % 5 === 0 ? 2.3 : 1.55}
        strokeDasharray={c % 4 === 0 ? "24 6 6 5" : undefined}
      />,
    );
  }
  for (let r = 0; r <= pRows; r++) {
    const t = Math.pow(r / pRows, 1.72);
    const y = floorTopY + t * (floorBotY - floorTopY);
    const hw = floorHalfWTop + t * (floorHalfWBot - floorHalfWTop);
    gridLines.push(
      <line
        key={`pr-${r}`}
        x1={960 - hw}
        y1={y}
        x2={960 + hw}
        y2={y}
        stroke={r % 3 === 0 ? "#929292" : "#606060"}
        strokeWidth={r % 3 === 0 ? 2.45 : 1.45}
        strokeDasharray={r % 3 === 1 ? "31 5 8 3" : undefined}
      />,
    );
  }

  const panelStride = clamp(f, [12, 19], [710, 530], snapOut);

  return (
    <AbsoluteFill style={{backgroundColor: '#050505', overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {/* 3D Perspective Floor Grid */}
        <g>{gridLines}</g>

        {/* 3 mirrored panoramic units across the horizon */}
        <g transform={`translate(${960 - panelStride - 960 * wideScale}, ${575 - 560 * wideScale}) scale(${wideScale})`}>
          <InterweaveUnit f={f} mirrored showMountain={false} showCross />
        </g>
        <g transform={`translate(${960 - 960 * wideScale}, ${575 - 560 * wideScale}) scale(${wideScale})`}>
          <InterweaveUnit f={f} showMountain={false} showCross />
        </g>
        <g transform={`translate(${960 + panelStride - 960 * wideScale}, ${575 - 560 * wideScale}) scale(${wideScale})`}>
          <InterweaveUnit f={f} mirrored showMountain={false} showCross={false} />
        </g>

        {/* Floating top metadata labels */}
        <g fill="#d8d8d8" fontSize={13} fontFamily={FONTS.sans} fontWeight={500} textAnchor="middle">
          <text x={960 - panelStride * 0.92} y={248}>
            intertwine
          </text>
          <text x={960} y={248}>
            abyss of black
          </text>
          <text x={960 + panelStride * 0.92} y={248}>
            farewell
          </text>
        </g>

        {/* Floor tags: "irregular" pill, "integration", and bottom zigzag wave */}
        <g transform={`translate(${960 - panelStride * 0.58}, 742)`}>
          <rect x={-48} y={-16} width={96} height={32} fill="#e8e8e8" />
          <text
            x={0}
            y={6}
            textAnchor="middle"
            fill="#111111"
            fontSize={16}
            fontFamily={FONTS.sans}
            fontWeight={500}
          >
            irregular
          </text>
        </g>
        <text
          x={960 + panelStride * 0.25}
          y={792}
          fill="rgba(255,255,255,0.65)"
          fontSize={14}
          fontFamily={FONTS.sans}
        >
          integration
        </text>

        {/* Tiny zigzag wave at bottom center of floor */}
        <path
          d="M 885,952 L 897,932 L 909,952 L 921,932 L 933,952 L 945,932 L 957,952 L 969,932 L 981,952 L 993,932 L 1005,952 L 1017,932 L 1029,952"
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={1.3}
        />
      </svg>
    </AbsoluteFill>
  );
};
