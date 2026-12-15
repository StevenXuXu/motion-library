import React from 'react';
import {rand} from '../lib';

export const Heart: React.FC<{
  size?: number;
  fill?: string;
  shadow?: string;
  stroke?: string;
  strokeWidth?: number;
}> = ({size = 1, fill = '#FF4B3E', shadow, stroke = '#121212', strokeWidth = 3}) => (
  <g>
    {shadow ? (
      <path
        transform={`translate(${size * 7} ${size * 8}) scale(${size})`}
        d="M0,45 C-42,12 -56,-14 -56,-28 C-56,-46 -42,-56 -26,-56 C-12,-56 -3,-46 0,-36 C3,-46 12,-56 26,-56 C42,-56 56,-46 56,-28 C56,-14 42,12 0,45 Z"
        fill={shadow}
      />
    ) : null}
    <path
      transform={`scale(${size})`}
      d="M0,45 C-42,12 -56,-14 -56,-28 C-56,-46 -42,-56 -26,-56 C-12,-56 -3,-46 0,-36 C3,-46 12,-56 26,-56 C42,-56 56,-46 56,-28 C56,-14 42,12 0,45 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth / size}
      strokeLinejoin="round"
    />
  </g>
);

export const starPoints = (
  points: number,
  outer: number,
  inner: number,
  rotationDeg = -90,
) => {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((rotationDeg + (i * 180) / points) * Math.PI) / 180;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
};

export const StarBurst: React.FC<{
  points?: number;
  outer?: number;
  inner?: number;
  fill?: string;
  shadow?: string;
  rotation?: number;
  stroke?: string;
  strokeWidth?: number;
}> = ({
  points = 11,
  outer = 100,
  inner = 40,
  fill = '#F5F2E6',
  shadow,
  rotation = 0,
  stroke = '#151515',
  strokeWidth = 3,
}) => (
  <g transform={`rotate(${rotation})`}>
    {shadow ? (
      <polygon
        points={starPoints(points, outer, inner)}
        fill={shadow}
        transform="translate(9 10)"
      />
    ) : null}
    <polygon
      points={starPoints(points, outer, inner)}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
  </g>
);

export const Hashtag: React.FC<{
  fill?: string;
  shadow?: string;
  stroke?: string;
  size?: number;
}> = ({fill = '#FF4A00', shadow = '#141414', stroke = '#141414', size = 1}) => {
  const bars = (
    <g>
      <rect x={-66} y={-82} width={30} height={164} rx={7} fill={fill} stroke={stroke} strokeWidth={3} />
      <rect x={4} y={-82} width={30} height={164} rx={7} fill={fill} stroke={stroke} strokeWidth={3} />
      <rect x={-90} y={-38} width={170} height={28} rx={7} fill={fill} stroke={stroke} strokeWidth={3} />
      <rect x={-90} y={10} width={170} height={28} rx={7} fill={fill} stroke={stroke} strokeWidth={3} />
    </g>
  );
  return (
    <g transform={`scale(${size})`}>
      <g transform="translate(9 10) skewX(-8)">
        <rect x={-66} y={-82} width={30} height={164} rx={7} fill={shadow} />
        <rect x={4} y={-82} width={30} height={164} rx={7} fill={shadow} />
        <rect x={-90} y={-38} width={170} height={28} rx={7} fill={shadow} />
        <rect x={-90} y={10} width={170} height={28} rx={7} fill={shadow} />
      </g>
      <g transform="skewX(-8)">{bars}</g>
    </g>
  );
};

export const Envelope: React.FC<{
  w?: number;
  h?: number;
  fill?: string;
  stroke?: string;
  flap?: string;
}> = ({w = 360, h = 110, fill = '#F6E889', stroke = '#1B1B1B', flap = '#FBF3B8'}) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={3} />
    <path
      d={`M${-w / 2} ${-h / 2} L0 ${h / 2 - 8} L${w / 2} ${-h / 2}`}
      fill="none"
      stroke={stroke}
      strokeWidth={2.6}
    />
    <path
      d={`M${-w / 2} ${-h / 2} L0 ${h / 2 - 8} L${w / 2} ${-h / 2} Z`}
      fill={flap}
      opacity={0.55}
    />
  </g>
);

export const ShopBag: React.FC<{size?: number}> = ({size = 1}) => (
  <g transform={`scale(${size})`}>
    <path d="M-38 -38 L38 -38 L44 55 L-44 55 Z" fill="#F8F5EA" stroke="#151515" strokeWidth={3} />
    <path d="M38 -38 L44 55 L62 40 L56 -32 Z" fill="#2FB8B4" stroke="#151515" strokeWidth={2.5} />
    <path
      d="M-20 -38 C-20 -72 -2 -80 2 -80 C14 -80 24 -64 24 -38"
      fill="none"
      stroke="#151515"
      strokeWidth={2.5}
    />
    <path
      d="M-4 -38 C-4 -66 6 -72 10 -72 C16 -72 20 -58 20 -38"
      fill="none"
      stroke="#151515"
      strokeWidth={2}
    />
  </g>
);

export const Sparkle4: React.FC<{
  size?: number;
  fill?: string;
  stroke?: string;
}> = ({size = 30, fill = '#2DB5E6', stroke = '#151515'}) => (
  <g>
    <path
      d={`M0 ${-size} L${size * 0.22} ${-size * 0.22} L${size} 0 L${size * 0.22} ${size * 0.22} L0 ${size} L${-size * 0.22} ${size * 0.22} L${-size} 0 L${-size * 0.22} ${-size * 0.22} Z`}
      fill={fill}
      stroke={stroke}
      strokeWidth={2}
    />
  </g>
);

export const XMark: React.FC<{size?: number; color?: string; strokeWidth?: number}> = ({
  size = 60,
  color = '#3A1D35',
  strokeWidth = 3,
}) => (
  <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
    <line x1={-size} y1={-size * 0.42} x2={size} y2={size * 0.42} />
    <line x1={-size} y1={size * 0.42} x2={size} y2={-size * 0.42} />
  </g>
);

/** Small hand-drawn note lines. */
export const NoteLines: React.FC<{
  rows?: number;
  width?: number;
  gap?: number;
  color?: string;
  seed?: number;
  opacity?: number;
}> = ({rows = 5, width = 180, gap = 13, color = '#202020', seed = 1, opacity = 0.7}) => (
  <g stroke={color} strokeWidth={2.4} strokeLinecap="round" opacity={opacity}>
    {Array.from({length: rows}).map((_, i) => {
      const w = width * (0.62 + rand(seed + i * 3.3) * 0.38);
      const y = i * gap;
      return (
        <g key={i}>
          <line x1={0} y1={y} x2={w * 0.42} y2={y} />
          <line x1={w * 0.48} y1={y} x2={w * 0.72} y2={y} />
          <line x1={w * 0.78} y1={y} x2={w} y2={y - 1} />
        </g>
      );
    })}
  </g>
);

export const DotGrid: React.FC<{
  spacing?: number;
  dot?: number;
  color?: string;
  opacity?: number;
}> = ({spacing = 46, dot = 2.4, color = '#006B3D', opacity = 0.85}) => {
  // diagonal dot lattice
  const rows = Math.ceil(1080 / spacing) + 4;
  const cols = Math.ceil(1920 / spacing) + 4;
  const items: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * spacing + (r % 2 === 0 ? 0 : spacing / 2) - 30;
      const y = r * spacing - 40;
      items.push(<circle key={`${r}-${c}`} cx={x} cy={y} r={dot} />);
    }
  }
  return (
    <g fill={color} opacity={opacity}>
      {items}
    </g>
  );
};

export const PlayGlyph: React.FC<{size?: number; fill?: string; stroke?: string}> = ({
  size = 24,
  fill = '#F8D65A',
  stroke = '#1D1D1D',
}) => (
  <path
    d={`M${-size * 0.8} ${-size} L${size} 0 L${-size * 0.8} ${size} Z`}
    fill={fill}
    stroke={stroke}
    strokeWidth={2.4}
    strokeLinejoin="round"
  />
);

export const TriangleGlyph: React.FC<{size?: number; fill?: string; stroke?: string}> = ({
  size = 26,
  fill = '#F8D65A',
  stroke = '#1D1D1D',
}) => (
  <path
    d={`M0 ${-size} L${size} ${size * 0.85} L${-size} ${size * 0.85} Z`}
    fill={fill}
    stroke={stroke}
    strokeWidth={2.4}
    strokeLinejoin="round"
  />
);

export const DiamondGlyph: React.FC<{size?: number; fill?: string; stroke?: string}> = ({
  size = 22,
  fill = '#F8D65A',
  stroke = '#1D1D1D',
}) => (
  <path
    d={`M0 ${-size} L${size} 0 L0 ${size} L${-size} 0 Z`}
    fill={fill}
    stroke={stroke}
    strokeWidth={2.4}
    strokeLinejoin="round"
  />
);

export const StarGlyph: React.FC<{size?: number; fill?: string; stroke?: string}> = ({
  size = 22,
  fill = '#F8D65A',
  stroke = '#1D1D1D',
}) => (
  <polygon
    points={starPoints(5, size, size * 0.48)}
    fill={fill}
    stroke={stroke}
    strokeWidth={2.4}
    strokeLinejoin="round"
  />
);

export const CircleGlyph: React.FC<{size?: number; fill?: string; stroke?: string}> = ({
  size = 20,
  fill = '#F8D65A',
  stroke = '#1D1D1D',
}) => (
  <circle cx={0} cy={0} r={size} fill={fill} stroke={stroke} strokeWidth={2.4} />
);

export const BubbleGlyph: React.FC<{size?: number; fill?: string; stroke?: string}> = ({
  size = 24,
  fill = '#F8D65A',
  stroke = '#1D1D1D',
}) => (
  <g>
    <rect x={-size} y={-size} width={size * 2} height={size * 1.55} rx={size * 0.8} fill={fill} stroke={stroke} strokeWidth={2.4} />
    <path d={`M${-size * 0.2} ${size * 0.55} L${-size * 0.45} ${size * 1.15} L${size * 0.35} ${size * 0.55}`} fill={fill} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
  </g>
);
