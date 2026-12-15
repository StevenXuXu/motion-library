import React, {useId} from 'react';
import {rand} from '../lib';

/** Smooth closed blob through jittered points. */
export const blobPath = (
  cx: number,
  cy: number,
  r: number,
  seed = 1,
  n = 8,
  jitter = 0.18,
  ry = 1,
) => {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 - jitter + rand(seed + i * 3.7) * jitter * 2);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * ry]);
  }
  const mid = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts[pts.length - 1], pts[0]);
  let d = `M ${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % n];
    const m = mid(p, next);
    d += ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d} Z`;
};

export const Ball: React.FC<{
  r: number;
  c1: string;
  c2: string;
  stroke?: string;
  shadow?: boolean;
}> = ({r, c1, c2, stroke = '#141414', shadow = true}) => {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.34" cy="0.28" r="0.82">
          <stop offset="0%" stopColor={c1} />
          <stop offset="68%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </radialGradient>
      </defs>
      {shadow ? <ellipse cx={r * 0.12} cy={r * 0.16} rx={r} ry={r} fill="#000" opacity={0.24} /> : null}
      <circle r={r} fill={`url(#${id})`} stroke={stroke} strokeWidth={2.5} />
    </g>
  );
};

export const BlackBlob: React.FC<{
  r: number;
  seed?: number;
  scaleY?: number;
  color?: string;
  stroke?: string;
}> = ({r, seed = 3, scaleY = 1, color = '#080808', stroke = '#141414'}) => (
  <path d={blobPath(0, 0, r, seed, 7, 0.26, scaleY)} fill={color} stroke={stroke} strokeWidth={2.5} />
);

export const Cloud: React.FC<{
  r: number;
  fill: string;
  seed?: number;
  dots?: number;
  dotColor?: string;
}> = ({r, fill, seed = 1, dots = 0, dotColor = '#5A4BE0'}) => (
  <g>
    <path d={blobPath(0, 0, r, seed, 9, 0.14, 0.72)} fill={fill} stroke="#141414" strokeWidth={2.5} />
    {Array.from({length: dots}).map((_, i) => (
      <ellipse
        key={i}
        cx={-r * 0.36 + i * r * 0.34}
        cy={-r * 0.04 + (i % 2) * r * 0.14}
        rx={r * 0.08}
        ry={r * 0.1}
        fill={dotColor}
        stroke="#141414"
        strokeWidth={2}
      />
    ))}
  </g>
);

export const Smiley: React.FC<{
  r: number;
  c1: string;
  c2: string;
  blink?: number;
  eyeColor?: string;
  mouth?: number;
}> = ({r, c1, c2, blink = 1, eyeColor = '#141414', mouth = 1}) => (
  <g>
    <Ball r={r} c1={c1} c2={c2} />
    <ellipse cx={-r * 0.3} cy={-r * 0.1} rx={r * 0.09} ry={r * 0.13 * blink} fill={eyeColor} />
    <ellipse cx={r * 0.3} cy={-r * 0.1} rx={r * 0.09} ry={r * 0.13 * blink} fill={eyeColor} />
    <path
      d={`M ${-r * 0.32} ${r * 0.28} Q 0 ${r * (0.28 + 0.32 * mouth)} ${r * 0.32} ${r * 0.28}`}
      fill="none"
      stroke={eyeColor}
      strokeWidth={r * 0.045}
      strokeLinecap="round"
    />
  </g>
);

export const GlassesFace: React.FC<{
  r: number;
  fill: string;
  glasses?: string;
  hat?: string;
  hatDrop?: number;
  blink?: number;
  smile?: boolean;
  nose?: string;
}> = ({r, fill, glasses = '#F6F2E4', hat, hatDrop = 0, blink = 1, smile = true, nose = '#FFEDB0'}) => (
  <g>
    <circle r={r} fill={fill} stroke="#141414" strokeWidth={3} />
    {hat ? (
      <g transform={`translate(${r * 0.1} ${-r * 0.82 + hatDrop}) rotate(8)`}>
        <path
          d={`M ${-r * 0.42} 0 C ${-r * 0.3} ${-r * 0.5} ${r * 0.34} ${-r * 0.54} ${r * 0.46} ${-r * 0.04} L ${r * 0.7} ${r * 0.04} L ${-r * 0.5} ${r * 0.06} Z`}
          fill={hat}
          stroke="#141414"
          strokeWidth={3}
        />
        <rect x={-r * 0.72} y={0} width={r * 1.5} height={r * 0.14} rx={r * 0.07} fill="#141414" />
      </g>
    ) : null}
    <g>
      <ellipse cx={-r * 0.3} cy={0} rx={r * 0.28} ry={r * 0.24} fill="none" stroke={glasses} strokeWidth={r * 0.12} />
      <ellipse cx={r * 0.3} cy={0} rx={r * 0.28} ry={r * 0.24} fill="none" stroke={glasses} strokeWidth={r * 0.12} />
      <path d={`M ${-r * 0.06} 0 L ${r * 0.06} 0`} stroke={glasses} strokeWidth={r * 0.08} />
      <ellipse cx={-r * 0.3} cy={0} rx={r * 0.18} ry={r * 0.16 * blink} fill="#FF5400" opacity={0.85} />
      <ellipse cx={r * 0.3} cy={0} rx={r * 0.18} ry={r * 0.16 * blink} fill="#FF5400" opacity={0.85} />
    </g>
    <path d={`M ${-r * 0.12} ${r * 0.3} Q 0 ${r * 0.52} ${r * 0.12} ${r * 0.3}`} fill="none" stroke="#141414" strokeWidth={r * 0.06} strokeLinecap="round" />
    {smile ? <circle cx={r * 0.56} cy={r * 0.44} r={r * 0.09} fill={nose} stroke="#141414" strokeWidth={2} /> : null}
  </g>
);

export const SpeechBlob: React.FC<{
  w: number;
  h: number;
  fill: string;
  dots?: number;
  dotFill?: string;
}> = ({w, h, fill, dots = 3, dotFill = '#FFF7D8'}) => (
  <g>
    <path
      d={`M ${-w / 2} ${-h / 2} C ${-w / 2} ${-h / 2 - h * 0.16} ${-w / 2 + w * 0.12} ${-h / 2 - h * 0.2} ${-w * 0.3} ${-h / 2 - h * 0.2} L ${w * 0.3} ${-h / 2 - h * 0.2} C ${w / 2 - w * 0.08} ${-h / 2 - h * 0.2} ${w / 2} ${-h / 2 - h * 0.1} ${w / 2} ${-h / 2} C ${w / 2} ${h / 2 - h * 0.12} ${w * 0.34} ${h / 2} ${w * 0.18} ${h / 2} L ${w * 0.06} ${h / 2 + h * 0.42} L ${-w * 0.02} ${h / 2} C ${-w * 0.34} ${h / 2} ${-w / 2} ${h / 2 - h * 0.16} ${-w / 2} ${-h / 2} Z`}
      fill={fill}
      stroke="#141414"
      strokeWidth={3}
    />
    {Array.from({length: dots}).map((_, i) => (
      <ellipse key={i} cx={-w * 0.16 + i * w * 0.16} cy={-h * 0.02} rx={w * 0.055} ry={w * 0.06} fill={dotFill} stroke="#141414" strokeWidth={2} />
    ))}
  </g>
);

export const CapsuleText: React.FC<{
  w: number;
  h: number;
  fill: string;
  text?: string;
  textFill?: string;
  fontSize?: number;
  textRotate?: number;
  stroke?: string;
  inner?: boolean;
}> = ({w, h, fill, text, textFill = '#F7F3E4', fontSize = 160, textRotate = 0, stroke = '#141414', inner = true}) => (
  <g>
    <rect
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      rx={h / 2}
      fill={fill}
      stroke={stroke}
      strokeWidth={3}
    />
    {inner ? (
      <rect
        x={-w / 2 + h * 0.16}
        y={-h / 2 + h * 0.2}
        width={w - h * 0.32}
        height={h * 0.6}
        rx={h * 0.3}
        fill="none"
        stroke="#141414"
        strokeWidth={2.5}
        opacity={0.8}
      />
    ) : null}
    {text ? (
      <text
        x={0}
        y={fontSize * 0.35}
        textAnchor="middle"
        fill={textFill}
        fontSize={fontSize}
        fontFamily="Arial Black, Arial, sans-serif"
        fontWeight={900}
        letterSpacing={-fontSize * 0.03}
        transform={`rotate(${textRotate})`}
      >
        {text}
      </text>
    ) : null}
  </g>
);

export const Pill: React.FC<{w: number; h: number; fill: string; stroke?: string; transform?: string}> = ({
  w,
  h,
  fill,
  stroke = '#141414',
  transform,
}) => (
  <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(w, h) / 2} fill={fill} stroke={stroke} strokeWidth={2.5} transform={transform} />
);

export const MiniStar: React.FC<{r: number; fill: string; points?: number; stroke?: string}> = ({
  r,
  fill,
  points = 4,
  stroke = '#141414',
}) => {
  const pts: string[] = [];
  const n = points === 4 ? 4 : 5;
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 === 0 ? r : r * (points === 4 ? 0.26 : 0.45);
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />;
};

export const BigArrow: React.FC<{size: number; fill: string}> = ({size, fill}) => (
  <g>
    <path
      d={`M ${-0.7 * size} ${-0.18 * size} L ${0.15 * size} ${-0.18 * size} L ${0.15 * size} ${-0.5 * size} L ${0.78 * size} 0 L ${0.15 * size} ${0.5 * size} L ${0.15 * size} ${0.18 * size} L ${-0.7 * size} ${0.18 * size} Z`}
      fill={fill}
      stroke="#141414"
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </g>
);

export const ringPath = (cx: number, cy: number, r: number) =>
  `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0`;
