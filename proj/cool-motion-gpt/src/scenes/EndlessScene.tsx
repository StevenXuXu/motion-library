import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut, snapOut} from '../timeline';

/**
 * Shared 6-petal teardrop flower path centered at (0,0), radius ~260.
 */
const Flower6Petals: React.FC<{
  fill: string;
  rotation: number;
  cx: number;
  cy: number;
  scale?: number;
}> = ({fill, rotation, cx, cy, scale = 1}) => {
  // Asymmetric organic teardrop club petal pointing upward along -Y
  const petalD =
    'M 0,0 C -8,-75 -26,-165 -28,-228 C -29,-264 -14,-282 0,-282 C 14,-282 29,-264 28,-228 C 26,-165 8,-75 0,0 Z';
  const angles = [0, 56, 118, 178, 240, 298];
  const lengths = [1.0, 0.96, 0.94, 0.98, 0.93, 0.92];
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale}) rotate(${rotation})`}>
      {angles.map((a, idx) => (
        <g key={idx} transform={`rotate(${a}) scale(1, ${lengths[idx]})`}>
          <path d={petalD} fill={fill} />
        </g>
      ))}
      <circle cx={0} cy={0} r={14} fill={fill} />
    </g>
  );
};

/**
 * Shot 03 — "endless / hollow / R / Run out of imagination"
 * Duration: 13 frames (local f = 0..12, global 43..55)
 *   f = 0..4  : Crisp top-to-bottom polarity curtain wipe turning black -> millimeter graph paper
 *   f = 4..9  : Solid black wipe box reveals wavy perspective "endless"
 *   f = 0..12 : 6-petal rotating flower, circled R with rising wave, pills ("words", "cosmic"), icons
 */
export const EndlessScene: React.FC<{f: number}> = ({f}) => {
  // Curtain Y drops from 430 -> 1080 across f=0..4
  const curtainY = clamp(f, [0, 1, 2, 3, 4, 5], [509, 817, 908, 935, 988, 1080]);

  // Flower rotation & scale
  const flowerRot = interpolate(f, [0, 2, 6, 12], [-25, 14, 9, -15]);
  const flowerCx = clamp(f, [0, 3, 12], [585, 597, 622]);
  const flowerCy = interpolate(f, [0, 3], [730, 508], {extrapolateRight: 'clamp'});

  // Rising black dome inside circled R
  const waveLift = clamp(f, [1, 10], [45, 0], snapOut);
  const waveTransform = `rotate(${clamp(f, [0, 3, 8, 12], [-51, -23, 54, 109])} 1305 460)`;

  // "endless" black box reveal:
  // f=4..5: wide solid black rectangle covers word
  // f=6..9: right-moving black box uncovers "endless" letter by letter
  const endlessVisible = f >= 3;
  const wipeLeft = clamp(f, [3, 4, 5, 6, 8.2], [774, 944, 970, 1280, 1595]);
  const wipeWidth = clamp(f, [3, 5, 6, 8.2], [775, 620, 203, 0]);
  const revealClipRight = clamp(f, [4.7, 6.2, 8.6], [0, 620, 860], sharpOut);

  // Micro-starburst rotation at bottom petal tip
  const miniStarRot = f * 26;

  // Renders full graphic stage in either light (normal) or dark (inverted below curtain) theme
  const renderStage = (inverted: boolean) => {
    const fg = inverted ? '#f4f4f4' : '#080808';
    const invFg = inverted ? '#080808' : '#f4f4f4';
    const gridMajor = inverted ? 'rgba(255,255,255,0.51)' : 'rgba(0,0,0,0.52)';
    const gridMinor = inverted ? 'rgba(255,255,255,0.17)' : 'rgba(0,0,0,0.19)';
    const maskId = inverted ? 'rCircleClipInv' : 'rCircleClipNorm';
    const waveMaskId = inverted ? 'rWaveMaskInv' : 'rWaveMaskNorm';

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: inverted
            ? 'radial-gradient(circle at 38% 50%, #161616 0%, #050505 75%)'
            : 'linear-gradient(100deg, #f6f6f6 0%, #dedede 49%, #b8b8b8 100%)',
        }}
      >
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <defs>
            <pattern id={`grid-${inverted}`} width={76} height={76} patternUnits="userSpaceOnUse">
              <path
                d="M 17 0V76 M 36 0V76 M 52 0V76 M 0 18H76 M 0 39H76 M 0 54H76"
                stroke={gridMinor}
                strokeWidth={0.75}
                fill="none"
              />
              <path
                d="M76 0H0V76"
                stroke={gridMajor}
                strokeWidth={1.1}
                fill="none"
              />
            </pattern>
            <radialGradient id={`gridFade-${inverted}`} cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="78%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <mask id={`gridMask-${inverted}`}>
              <rect width={1920} height={1080} fill={`url(#gridFade-${inverted})`} />
            </mask>

            {/* Clip for circled R */}
            <clipPath id={maskId}>
              <circle cx={1305} cy={460} r={129} />
            </clipPath>
            <clipPath id={waveMaskId}>
              <ellipse cx={1285} cy={550 + waveLift} rx={118} ry={96} transform={waveTransform} />
            </clipPath>
          </defs>

          {/* Millimeter graph paper grid */}
          <rect
            x={160}
            y={50}
            width={1600}
            height={980}
            fill={`url(#grid-${inverted})`}
            mask={`url(#gridMask-${inverted})`}
          />

          <g fill="none">
            {Array.from({length: 24}, (_, index) => {
              const x = 267 + index * 58 + (index % 3) * 3;
              const y = 215 + (index * 43) % 240;
              return (
                <path key={index} d={`M${x} ${y}v${746 - (index * 47) % 313}`}
                  stroke={index % 3 === 0 ? fg : invFg} strokeWidth={index % 4 === 0 ? 3.15 : 1.55}
                  opacity={index % 3 === 0 ? 0.68 : 0.91} />
              );
            })}
            {Array.from({length: 12}, (_, index) => {
              const x = 222 + (index * 107) % 620;
              const y = 229 + index * 48;
              return (
                <path key={index} d={`M${x} ${y}h${1540 - x + (index * 29) % 220}`}
                  stroke={index % 3 === 1 ? invFg : fg} strokeWidth={index % 3 === 0 ? 2.65 : 1.5}
                  opacity={0.45} strokeDasharray={index % 2 === 0 ? '35 3 80 6' : undefined} />
              );
            })}
          </g>

          {/* Left 6-petal flower */}
          <Flower6Petals fill={fg} rotation={flowerRot} cx={flowerCx} cy={flowerCy} scale={clamp(f, [0, 2, 12], [1.07, 1.31, 1.28])} />

          {/* Black bar "Run out of imagination" cutting across flower */}
          <g transform={`translate(${flowerCx - 165}, ${flowerCy - 98})`}>
            <rect x={0} y={0} width={256} height={42} fill={fg} />
            <text
              x={128}
              y={27}
              textAnchor="middle"
              fill={invFg}
              fontSize={19}
              fontFamily={FONTS.serif}
              letterSpacing="0.01em"
            >
              Run out of imagination
            </text>
          </g>

          {/* Small square block + quarter arc near lower-right of flower */}
          <rect x={806} y={562} width={82} height={74} fill={fg} />
          <path
            d="M 760,552 A 104,104 0 0,0 850,708"
            fill="none"
            stroke={fg}
            strokeWidth={1.2}
            opacity={0.65}
          />

          {/* Tiny jagged 12-point starburst at bottom petal */}
          <g transform={`translate(648, 782) rotate(${miniStarRot})`}>
            <polygon
              points={Array.from({length: 24})
                .map((_, idx) => {
                  const a = (idx * Math.PI) / 12;
                  const r = idx % 2 === 0 ? 24 : 9;
                  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
                })
                .join(' ')}
              fill={fg}
            />
          </g>

          {/* Middle micro-graphics: ~ ~, words, cosmic, heart, chat, send, dot-matrix */}
          <g stroke={fg} fill="none" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            {/* Two tiny tildes */}
            <path d="M 992,330 Q 998,322 1004,330 T 1016,330" />
            <path d="M 1090,330 Q 1096,322 1102,330 T 1114,330" />

            {/* "words" pill */}
            <rect x={864} y={412} width={100} height={32} rx={16} strokeWidth={1.6} />
            <text
              x={914}
              y={434}
              textAnchor="middle"
              fill={fg}
              stroke="none"
              fontSize={20}
              fontFamily={FONTS.sans}
              fontWeight={600}
            >
              words
            </text>

            {/* "cosmic" pill */}
            <rect x={1000} y={428} width={100} height={32} rx={16} strokeWidth={1.6} />
            <text
              x={1050}
              y={450}
              textAnchor="middle"
              fill={fg}
              stroke="none"
              fontSize={20}
              fontFamily={FONTS.sans}
              fontWeight={600}
            >
              cosmic
            </text>

            {/* Heart icon */}
            <path d="M 1016,548 C 1016,548 1002,538 1002,529 C 1002,523 1007,520 1011,520 C 1014,520 1016,523 1016,523 C 1016,523 1018,520 1021,520 C 1025,520 1030,523 1030,529 C 1030,538 1016,548 1016,548 Z" />
            {/* Speech bubble icon */}
            <path d="M 1072,542 A 14,14 0 1,1 1084,536 L 1086,546 Z" />
            {/* Paper plane icon */}
            <polygon points="1114,498 1140,498 1128,524 1122,509" />
          </g>

          {/* 6x4 tiny dot matrix */}
          <g fill={fg}>
            {Array.from({length: 24}).map((_, idx) => {
              const c = idx % 6;
              const r = Math.floor(idx / 6);
              return <circle key={idx} cx={1090 + c * 7} cy={588 + r * 6} r={2} />;
            })}
          </g>

          {/* Circled R with rising black wave + auto-inverted R legs */}
          <g>
            <circle cx={1305} cy={460} r={130} fill="none" stroke={fg} strokeWidth={2.4} />
            {/* Base R */}
            <text
              x={1305}
              y={525}
              textAnchor="middle"
              fill={fg}
              fontSize={204}
              fontFamily={FONTS.sans}
              fontWeight={300}
            >
              R
            </text>
            {/* Rising dome inside circle */}
            <g clipPath={`url(#${maskId})`}>
              <ellipse cx={1285} cy={550 + waveLift} rx={118} ry={96} fill={fg} transform={waveTransform} />
              {/* Inverted white R legs inside the rising dome */}
              <g clipPath={`url(#${waveMaskId})`}>
                <text
                  x={1305}
                  y={525}
                  textAnchor="middle"
                  fill={invFg}
                  fontSize={204}
                  fontFamily={FONTS.sans}
                  fontWeight={300}
                >
                  R
                </text>
              </g>
            </g>
          </g>

          {/* "hollow" caption */}
          <text
            x={810}
            y={840}
            fill={fg}
            fontSize={36}
            fontFamily={FONTS.sans}
            fontWeight={300}
            letterSpacing="-0.02em"
          >
            hollow
          </text>
        </svg>

        {/* Hero "endless" with progressive perspective stretch on "ess" + black wipe bar */}
        {endlessVisible && (
          <div
            style={{
              position: 'absolute',
              left: 798,
              top: 632,
              width: 860,
              height: 170,
            }}
          >
            {/* Revealed letters clipped left-to-right */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
                clipPath: `inset(0 ${Math.max(0, 860 - revealClipRight)}px 0 0)`,
                display: 'flex',
                alignItems: 'baseline',
                fontFamily: FONTS.sans,
                color: fg,
                lineHeight: 1,
              }}
            >
              {[
                {ch: 'e', sx: 1.0, sy: 1.0, sk: 0, y: 0},
                {ch: 'n', sx: 1.02, sy: 0.96, sk: -2, y: -2},
                {ch: 'd', sx: 1.06, sy: 0.92, sk: -4, y: -4},
                {ch: 'l', sx: 1.05, sy: 0.88, sk: -6, y: -8},
                {ch: 'e', sx: 1.24, sy: 0.72, sk: -12, y: -14},
                {ch: 's', sx: 1.48, sy: 0.56, sk: -18, y: -22},
                {ch: 's', sx: 1.62, sy: 0.48, sk: -22, y: -26},
              ].map((item, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: 176,
                    fontWeight: 300,
                    display: 'inline-block',
                    marginRight: idx >= 4 ? 16 : 2,
                    transform: `translateY(${item.y}px) skewX(${item.sk}deg) scale(${item.sx}, ${item.sy})`,
                    transformOrigin: 'left bottom',
                  }}
                >
                  {item.ch}
                </span>
              ))}
            </div>

            {/* Solid black wipe rectangle sweeping right */}
            {wipeWidth > 1 && (
              <div
                style={{
                  position: 'absolute',
                  left: wipeLeft - 798,
                  top: clamp(f, [3, 4.5, 6], [185, 89, 32]),
                  width: wipeWidth,
                  height: clamp(f, [3, 5, 6, 8], [58, 184, 200, 65]),
                  backgroundColor: fg,
                }}
              />
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#050505', overflow: 'hidden'}}>
      {/* Top revealed light graph-paper world */}
      {renderStage(false)}

      {/* Bottom inverted dark world receding downward during f=0..4 */}
      {curtainY < 1079 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(${curtainY}px 0 0 0)`,
          }}
        >
          {renderStage(true)}
        </div>
      )}
    </AbsoluteFill>
  );
};
