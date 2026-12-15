import React from 'react';

/* ------------------------------------------------------------------ */
/*  Shared pop-art primitives                                          */
/* ------------------------------------------------------------------ */

export const Sphere: React.FC<{
  id: string;
  cx: number;
  cy: number;
  r: number;
  a: string;
  b: string;
  shadow?: boolean;
  outline?: string;
}> = ({id, cx, cy, r, a, b, shadow = true, outline = '#170b22'}) => (
  <g>
    <defs>
      <radialGradient id={`${id}-grad`} cx="0.34" cy="0.27" r="0.83">
        <stop offset="0" stopColor={a} />
        <stop offset="0.58" stopColor={b} />
        <stop offset="1" stopColor={b} />
      </radialGradient>
    </defs>
    {shadow ? (
      <circle cx={cx + r * 0.09} cy={cy + r * 0.11} r={r} fill="#1a071e" opacity={0.28} />
    ) : null}
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-grad)`} stroke={outline} strokeWidth={Math.max(2.5, r * 0.017)} />
    <ellipse
      cx={cx - r * 0.33}
      cy={cy - r * 0.42}
      rx={r * 0.26}
      ry={r * 0.14}
      fill="#fff"
      opacity={0.26}
      transform={`rotate(-30 ${cx - r * 0.33} ${cy - r * 0.42})`}
    />
  </g>
);

export const Starburst: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  color: string;
  points?: number;
  inner?: number;
  rotation?: number;
  shadow?: boolean;
  stroke?: string;
  strokeWidth?: number;
}> = ({
  cx,
  cy,
  rx,
  ry = rx,
  color,
  points = 14,
  inner = 0.55,
  rotation = 0,
  shadow = true,
  stroke = '#1c0d20',
  strokeWidth = 4,
}) => {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI * i) / points + (rotation * Math.PI) / 180;
    const radius = i % 2 === 0 ? 1 : inner;
    coords.push(`${(Math.cos(angle) * rx * radius).toFixed(1)},${(Math.sin(angle) * ry * radius).toFixed(1)}`);
  }
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {shadow ? (
        <polygon points={coords.join(' ')} fill="#16081e" opacity={0.35} transform="translate(12 14)" />
      ) : null}
      <polygon points={coords.join(' ')} fill={color} stroke={stroke} strokeWidth={strokeWidth} />
    </g>
  );
};

export const Pill: React.FC<{
  cx: number;
  cy: number;
  w: number;
  h: number;
  rotation?: number;
  color: string;
  stroke?: string;
  shadow?: boolean;
}> = ({cx, cy, w, h, rotation = 0, color, stroke = '#1a0c1f', shadow = true}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rotation})`}>
    {shadow ? (
      <rect x={-w / 2 + 9} y={-h / 2 + 11} width={w} height={h} rx={h / 2} fill="#17091e" opacity={0.3} />
    ) : null}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={color} stroke={stroke} strokeWidth={4} />
  </g>
);

export const HashBlock: React.FC<{
  x: number;
  y: number;
  size: number;
  color: string;
  rotation?: number;
  eyes?: boolean;
  shadow?: boolean;
}> = ({x, y, size, color, rotation = 0, eyes = true, shadow = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
    {shadow ? (
      <text
        x={size * 0.08}
        y={size * 0.24}
        textAnchor="middle"
        fontSize={size}
        fontFamily="'Arial Black', 'Helvetica Neue', Helvetica, sans-serif"
        fontWeight={900}
        fill="#16091c"
        opacity={0.66}
      >
        #
      </text>
    ) : null}
    <text
      x={0}
      y={size * 0.2}
      textAnchor="middle"
      fontSize={size}
      fontFamily="'Arial Black', 'Helvetica Neue', Helvetica, sans-serif"
      fontWeight={900}
      fill={color}
      stroke="#170b1e"
      strokeWidth={size * 0.035}
      paintOrder="stroke"
    >
      #
    </text>
    {eyes ? (
      <>
        <circle cx={-size * 0.06} cy={size * 0.02} r={size * 0.034} fill="#171018" />
        <circle cx={size * 0.12} cy={size * 0.01} r={size * 0.034} fill="#171018" />
      </>
    ) : null}
  </g>
);

export const TinyHead: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  rotation?: number;
}> = ({x, y, scale = 1, color = '#ff4d16', rotation = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
    <circle cx={8} cy={12} r={44} fill="#1b0a1d" opacity={0.25} />
    <circle r={40} fill={color} stroke="#1b0c1c" strokeWidth={4} />
    <path d="M -32 -14 C -28 -42 -6 -53 18 -46" fill="none" stroke="#ffc33b" strokeWidth={9} strokeLinecap="round" />
    <ellipse cx={-12} cy={-2} rx={12} ry={18} fill="#f6f0df" stroke="#171017" strokeWidth={3} />
    <ellipse cx={16} cy={-2} rx={12} ry={18} fill="#f6f0df" stroke="#171017" strokeWidth={3} />
    <circle cx={-9} cy={0} r={4.5} fill="#130d12" />
    <circle cx={19} cy={0} r={4.5} fill="#130d12" />
    <path d="M -10 22 Q 2 32 16 22" fill="none" stroke="#2a1116" strokeWidth={3} strokeLinecap="round" />
  </g>
);

export const BlackLeaf: React.FC<{x: number; y: number; scale?: number; rotation?: number}> = ({
  x,
  y,
  scale = 1,
  rotation = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
    <path
      d="M -202 26 C -180 -56 -84 -98 0 -70 C 44 -114 144 -106 186 -42 C 236 -20 244 56 202 106 C 172 150 124 168 76 142 C 28 184 -58 172 -100 124 C -162 132 -214 92 -202 26 Z"
      fill="#08060a"
    />
  </g>
);

export const BlackStar: React.FC<{x: number; y: number; size?: number; rotation?: number}> = ({
  x,
  y,
  size = 120,
  rotation = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
    <polygon
      points={Array.from({length: 16})
        .map((_, i) => {
          const a = (Math.PI * i) / 8 - Math.PI / 2;
          const rad = i % 2 === 0 ? size : size * 0.34;
          return `${Math.cos(a) * rad},${Math.sin(a) * rad}`;
        })
        .join(' ')}
      fill="#0a070d"
    />
  </g>
);

export const Sparkle: React.FC<{x: number; y: number; size?: number; color?: string; rotate?: number}> = ({
  x,
  y,
  size = 20,
  color = '#f8f3e3',
  rotate = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <path
      d={`M 0 ${-size} Q ${size * 0.14} ${-size * 0.14} ${size} 0 Q ${size * 0.14} ${size * 0.14} 0 ${size} Q ${-size * 0.14} ${size * 0.14} ${-size} 0 Q ${-size * 0.14} ${-size * 0.14} 0 ${-size} Z`}
      fill={color}
    />
  </g>
);

export const CloudCharacter: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  shadowColor?: string;
  eyes?: number;
  rotation?: number;
  idPrefix: string;
}> = ({x, y, scale = 1, color = '#c78bf2', shadowColor = '#8f52d8', eyes = 3, rotation = 0, idPrefix}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
    <defs>
      <linearGradient id={`${idPrefix}-cloud`} x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor={color} />
        <stop offset="1" stopColor={shadowColor} />
      </linearGradient>
    </defs>
    <path
      d="M -270 76 C -320 18 -282 -54 -216 -58 C -206 -122 -128 -154 -62 -128 C -20 -180 70 -174 106 -120 C 174 -140 232 -90 230 -38 C 286 -18 294 50 244 84 C 236 138 162 164 104 134 L -112 138 C -190 166 -268 138 -270 76 Z"
      fill="#1a0823"
      opacity={0.35}
      transform="translate(16 20)"
    />
    <path
      d="M -270 76 C -320 18 -282 -54 -216 -58 C -206 -122 -128 -154 -62 -128 C -20 -180 70 -174 106 -120 C 174 -140 232 -90 230 -38 C 286 -18 294 50 244 84 C 236 138 162 164 104 134 L -112 138 C -190 166 -268 138 -270 76 Z"
      fill={`url(#${idPrefix}-cloud)`}
      stroke="#1a0b22"
      strokeWidth={6}
    />
    <path
      d="M -168 -56 C -122 -112 -36 -118 22 -84"
      fill="none"
      stroke="#f3d9ff"
      strokeWidth={11}
      opacity={0.28}
      strokeLinecap="round"
    />
    {Array.from({length: eyes}).map((_, i) => {
      const ex = -80 + i * 86;
      return (
        <g key={i}>
          <ellipse cx={ex} cy={18} rx={14} ry={20} fill="#f5f0e0" stroke="#1a0b22" strokeWidth={3} />
          <circle cx={ex + 3} cy={21} r={5} fill="#1a0b22" />
        </g>
      );
    })}
  </g>
);

export const RoundOrangeFace: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  colorA?: string;
  colorB?: string;
  idPrefix: string;
}> = ({x, y, scale = 1, rotation = 0, colorA = '#ffd04a', colorB = '#f18700', idPrefix}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
    <defs>
      <radialGradient id={`${idPrefix}-face`} cx="0.35" cy="0.28" r="0.85">
        <stop offset="0" stopColor={colorA} />
        <stop offset="0.72" stopColor="#ff9c05" />
        <stop offset="1" stopColor={colorB} />
      </radialGradient>
    </defs>
    <circle cx={16} cy={24} r={300} fill="#25091b" opacity={0.26} />
    <circle r={300} fill={`url(#${idPrefix}-face)`} stroke="#1e0c16" strokeWidth={7} />
    <ellipse cx={-112} cy={-160} rx={78} ry={32} fill="#fff" opacity={0.18} transform="rotate(-30 -112 -160)" />
    <ellipse cx={-78} cy={34} rx={18} ry={30} fill="#171017" />
    <ellipse cx={83} cy={36} rx={18} ry={30} fill="#171017" />
    <path d="M -134 150 C -80 190 84 194 138 150" fill="none" stroke="#3a1710" strokeWidth={5} opacity={0.35} strokeLinecap="round" />
  </g>
);

export const CapsuleCharacter: React.FC<{x: number; y: number; scale?: number}> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <defs>
      <linearGradient id="candy-capsule-body" x1="0.1" y1="0" x2="0.7" y2="1">
        <stop offset="0" stopColor="#ff9d2c" />
        <stop offset="0.45" stopColor="#ff6415" />
        <stop offset="1" stopColor="#ff3c0a" />
      </linearGradient>
      <linearGradient id="candy-capsule-tape" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff6d6" />
        <stop offset="1" stopColor="#ffb25d" />
      </linearGradient>
    </defs>
    {/* pink explosion behind */}
    <Starburst cx={540} cy={384} rx={560} ry={400} color="#ff00d8" points={18} inner={0.57} rotation={7} shadow />
    <Starburst cx={532} cy={384} rx={390} ry={270} color="#ff35c7" points={16} inner={0.53} rotation={-4} shadow={false} stroke="#ff63d8" strokeWidth={4} />
    {/* yellow bar / star behind top */}
    <g transform="rotate(-32 600 160)">
      <rect x={462} y={-104} width={560} height={90} rx={0} fill="#f3d62a" stroke="#1c0d1b" strokeWidth={5} transform="translate(12 15)" opacity={0.4} />
      <rect x={462} y={-104} width={560} height={90} rx={0} fill="#f3d62a" stroke="#1c0d1b" strokeWidth={5} />
    </g>
    <polygon points="596,64 636,24 696,36 716,92 688,140 624,154 588,112" fill="#f1d933" stroke="#1d0d1d" strokeWidth={5} />
    <polygon points="524,110 567,90 602,122 590,170 548,181 518,150" fill="#f9f1d7" stroke="#1d0d1d" strokeWidth={4} />
    <Pill cx={690} cy={478} w={108} h={108} color="#55e26c" rotation={-8} shadow />
    {/* cyan planet peeking behind left */}
    <Sphere id="candy-capsule-cyan" cx={-10} cy={24} r={150} a="#77ebe1" b="#0db5c9" />
    <Sphere id="candy-capsule-blue" cx={1090} cy={500} r={200} a="#0668ee" b="#003abe" />
    {/* capsule body */}
    <g transform="rotate(-17 530 380)">
      <rect x={150} y={236} width={760} height={296} rx={148} fill="#1b0715" opacity={0.3} transform="translate(22 26)" />
      <rect x={150} y={236} width={760} height={296} rx={148} fill="url(#candy-capsule-body)" stroke="#1d0c17" strokeWidth={8} />
      <path d="M 310 504 C 520 548 742 510 894 428" fill="none" stroke="#6e1408" strokeWidth={30} opacity={0.2} />
      <path d="M 306 272 C 390 252 500 250 586 266" fill="none" stroke="#ffe07e" strokeWidth={10} opacity={0.25} strokeLinecap="round" />
      {/* two white loops */}
      <g>
        <rect x={230} y={318} width={188} height={118} rx={58} fill="#f5eedb" stroke="#1b0c16" strokeWidth={8} />
        <rect x={248} y={340} width={150} height={20} rx={10} fill="#1a0d16" />
        <rect x={466} y={350} width={192} height={116} rx={58} fill="#f5eedb" stroke="#1b0c16" strokeWidth={8} />
        <rect x={486} y={372} width={150} height={20} rx={10} fill="#1a0d16" />
      </g>
    </g>
    {/* small scribbles */}
    <path d="M 240 182 L 284 208 L 259 232 L 312 256" fill="none" stroke="#1c0c1c" strokeWidth={4} />
    <path d="M 360 92 L 372 142 L 414 112 L 426 162" fill="none" stroke="#1c0c1c" strokeWidth={4} />
    <TinyHead x={672} y={244} scale={0.6} color="#ff4b1a" rotation={12} />
    <Pill cx={1040} cy={736} w={165} h={100} color="#0abacb" rotation={16} shadow />
  </g>
);

export const OrangeSunCharacter: React.FC<{x: number; y: number; scale?: number}> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <defs>
      <radialGradient id="candy-sun-face" cx="0.35" cy="0.28" r="0.85">
        <stop offset="0" stopColor="#ffd855" />
        <stop offset="0.58" stopColor="#ffae0a" />
        <stop offset="1" stopColor="#f07c00" />
      </radialGradient>
    </defs>
    {/* huge double sun disc */}
    <circle cx={24} cy={36} r={478} fill="#280914" opacity={0.22} />
    <circle cx={0} cy={0} r={480} fill="#ffa70b" stroke="#1e0b14" strokeWidth={8} />
    <circle cx={0} cy={0} r={390} fill="url(#candy-sun-face)" stroke="#1d0b13" strokeWidth={7} />
    <circle cx={0} cy={0} r={338} fill="none" stroke="#ffd66a" strokeWidth={4} opacity={0.45} />
    <ellipse cx={-160} cy={26} rx={42} ry={62} fill="#181018" />
    <ellipse cx={130} cy={30} rx={42} ry={62} fill="#181018" />
    <ellipse cx={-208} cy={-205} rx={96} ry={30} fill="#fff" opacity={0.18} transform="rotate(-22 -208 -205)" />
    {/* green hash block, eyes */}
    <g transform="translate(-122 410) rotate(-16)">
      <HashBlock x={0} y={0} size={260} color="#8ee83b" rotation={0} />
    </g>
    <Sparkle x={-8} y={-10} size={25} color="#fff7d8" />
  </g>
);

export const PurpleCloudGuy: React.FC<{x: number; y: number; scale?: number}> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <CloudCharacter x={0} y={0} scale={1} color="#c78df3" shadowColor="#9a5adf" eyes={3} rotation={-6} idPrefix="purple-guy" />
    {/* black stem arms */}
    <path d="M 38 78 C 98 86 120 116 150 148" fill="none" stroke="#0a0710" strokeWidth={26} strokeLinecap="round" />
    <path d="M 118 164 L 154 156" stroke="#0a0710" strokeWidth={22} strokeLinecap="round" />
    <path d="M -176 142 L -234 174" stroke="#0a0710" strokeWidth={28} strokeLinecap="round" />
    <path d="M -250 184 L -244 204 M -232 180 L -226 202" stroke="#0a0710" strokeWidth={12} strokeLinecap="round" />
    <rect x={-188} y={60} width={48} height={72} rx={8} fill="#f0d333" stroke="#1a0c18" strokeWidth={5} />
  </g>
);

export const GreenBlobGuy: React.FC<{x: number; y: number; scale?: number}> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <defs>
      <linearGradient id="candy-greenblob" x1="0.1" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#7be86e" />
        <stop offset="0.55" stopColor="#37dc65" />
        <stop offset="1" stopColor="#10bc56" />
      </linearGradient>
    </defs>
    <path
      d="M -184 98 C -240 30 -198 -80 -86 -108 C 16 -132 126 -94 182 -12 C 240 74 220 188 144 242 C 62 298 -64 276 -130 204 C -164 166 -186 132 -184 98 Z"
      fill="#160918"
      opacity={0.3}
      transform="translate(21 26)"
    />
    <path
      d="M -184 98 C -240 30 -198 -80 -86 -108 C 16 -132 126 -94 182 -12 C 240 74 220 188 144 242 C 62 298 -64 276 -130 204 C -164 166 -186 132 -184 98 Z"
      fill="url(#candy-greenblob)"
      stroke="#1b0c19"
      strokeWidth={7}
    />
    <path d="M -130 -42 C -80 -92 16 -102 78 -54" fill="none" stroke="#d9ffc4" strokeWidth={12} opacity={0.28} strokeLinecap="round" />
    <g transform="rotate(-8 -20 -28)">
      <ellipse cx={-62} cy={-28} rx={28} ry={20} fill="#fff8e7" stroke="#170c19" strokeWidth={4} />
      <ellipse cx={16} cy={-44} rx={28} ry={20} fill="#fff8e7" stroke="#170c19" strokeWidth={4} />
      <circle cx={-56} cy={-29} r={9} fill="#130b14" />
      <circle cx={22} cy={-45} r={9} fill="#130b14" />
    </g>
    <circle cx={-28} cy={56} r={17} fill="#f9f3df" stroke="#1a0c17" strokeWidth={4} />
    <circle cx={26} cy={82} r={17} fill="#f9f3df" stroke="#1a0c17" strokeWidth={4} />
    <circle cx={-16} cy={116} r={17} fill="#f9f3df" stroke="#1a0c17" strokeWidth={4} />
    {/* yellow arm */}
    <path d="M 126 -42 C 196 -60 248 -20 268 44" fill="none" stroke="#f0d234" strokeWidth={28} strokeLinecap="round" />
    <circle cx={268} cy={44} r={22} fill="#f0d234" stroke="#1b0c18" strokeWidth={4} />
  </g>
);

export const BlackMirrorStar: React.FC<{x: number; y: number; size?: number}> = ({x, y, size = 170}) => (
  <g transform={`translate(${x} ${y})`}>
    <Starburst cx={0} cy={0} rx={size} color="#16111d" points={11} inner={0.52} rotation={12} shadow={false} stroke="#f5e99b" strokeWidth={5} />
    <polygon points={`${-size * 0.36},0 ${size * 0.34},0 ${size * 0.08},${size * 0.5} ${-size * 0.1},-${size * 0.48}`} fill="#f1df66" stroke="#1b0c19" strokeWidth={4} />
  </g>
);
