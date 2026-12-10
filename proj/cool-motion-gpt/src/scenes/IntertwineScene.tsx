import {AbsoluteFill} from 'remotion';
import {clamp, sharpOut} from '../timeline';
import {IntertwineTitle} from './IntertwineTitle';

const PETAL_ANGLES = [0, 72, 144, 216, 288];

const PetalOrbits = ({x, y, angle, scale, opacity = 1}: {
  x: number;
  y: number;
  angle: number;
  scale: number;
  opacity?: number;
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} fill="none" opacity={opacity}>
    {PETAL_ANGLES.map(petal => (
      <g key={petal} transform={`rotate(${petal})`}>
        <path d="M0 20C-72 -68 -169 -170 -156 -259 -144 -336 -36 -338 0 -252 40 -340 145 -336 159 -250 171 -163 68 -64 0 20Z"
          stroke="#c2c2c2" strokeWidth={1.4} strokeOpacity={0.56} />
        <path d="M-460 284C-836 -23 -492 -589 -90 -585 249 -583 464 -340 460 -166 449 158 284 367 0 476"
          stroke="#a9a9a9" strokeWidth={1.5} strokeOpacity={0.32} />
        <path d="M-398 276Q-478 -202 -41 -585 300 -789 560 -417"
          stroke="#bdbdbd" strokeWidth={1.35} strokeOpacity={0.42} strokeDasharray="23 5 2 6" />
        <path d="M-773 -140Q-271 -654 500 -553"
          stroke="#d2d2d2" strokeWidth={1.05} strokeOpacity={0.49} strokeDasharray="3 5 17 7" />
      </g>
    ))}
  </g>
);

export const PetalScene = ({f}: {f: number}) => (
  <AbsoluteFill style={{backgroundColor: '#050505'}}>
    <svg width={1920} height={1080}>
      <defs>
        <radialGradient id="orbital-spotlight">
          <stop stopColor="#fff" stopOpacity={0.19} />
          <stop offset=".56" stopColor="#c0c0c0" stopOpacity={0.075} />
          <stop offset="1" stopColor="#888" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={clamp(f, [0, 7, 14], [1810, 1460, 1710])}
        cy={clamp(f, [0, 7, 14], [290, 110, -90])} rx={485} ry={432} fill="url(#orbital-spotlight)" />
      <PetalOrbits x={960} y={540} angle={-29 + f * 2.35} scale={clamp(f, [0, 14], [1.27, 1.03])} />
      <IntertwineTitle />
    </svg>
  </AbsoluteFill>
);

const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

export const IntertwineScene = ({f}: {f: number}) => {
  const x = clamp(f, [0, 3, 7, 12, 20], [680, 653, 715, 753, 774]);
  const y = clamp(f, [0, 2, 6, 11, 20], [-158, 199, 533, 631, 646]);
  const angle = clamp(f, [0, 4, 10, 20], [42, 48, 55, 64]);
  const radiusX = clamp(f, [0, 6, 20], [473, 431, 398]);
  const radiusY = clamp(f, [0, 10, 20], [212, 234, 214]);
  const bore = clamp(f, [5, 8, 13], [0.01, 0.54, 1], sharpOut);
  const discX = clamp(f, [4, 8, 12, 20], [820, 963, 946, 962]);
  const discY = clamp(f, [4, 8, 12, 20], [86, 277, 297, 272]);
  const discOpacity = clamp(f, [4, 6], [0, 1]);
  const ringProfile = ellipse(0, 0, radiusX, radiusY);
  const holeProfile = ellipse(-64 * bore, -19 * bore, 172 * bore, 101 * bore);
  const recessedProfile = ellipse(-52 * bore, -5 * bore, 154 * bore, 77 * bore);

  return (
    <AbsoluteFill style={{backgroundColor: '#1c1c1c', overflow: 'hidden'}}>
      <svg x={0} y={0} width={1920} height={1080}>
        <defs>
          <radialGradient id="ring-surface" cx="72%" cy="85%" r="86%" fx="73%" fy="92%">
            <stop stopColor="#363636" />
            <stop offset=".34" stopColor="#2b2b2b" />
            <stop offset=".72" stopColor="#1b1b1b" />
            <stop offset="1" stopColor="#080808" />
          </radialGradient>
          <radialGradient id="ring-cavity" cx="23%" cy="16%" r="93%">
            <stop stopColor="#353535" />
            <stop offset=".48" stopColor="#1a1a1a" />
            <stop offset="1" stopColor="#050505" />
          </radialGradient>
          <radialGradient id="orbit-disc" cx="17%" cy="23%" r="84%">
            <stop stopColor="#303030" />
            <stop offset=".68" stopColor="#202020" />
            <stop offset="1" stopColor="#0b0b0b" />
          </radialGradient>
          <linearGradient id="orbit-panel" x2="64%" y2="100%">
            <stop stopColor="#030303" />
            <stop offset="1" stopColor="#101010" />
          </linearGradient>
        </defs>
        <svg x={384} y={0} width={1152} height={1080} overflow="hidden">
          <rect width={1152} height={1080} fill="url(#orbit-panel)" />
          <PetalOrbits x={290} y={782} angle={32 + f * 0.7} scale={0.94} opacity={0.65} />
          <g transform="translate(568 649) rotate(40)" fill="none" stroke="#bfbfbf">
            <ellipse rx={566} ry={391} strokeWidth={1.5} opacity={0.48} strokeDasharray="67 4 7 5" />
            <ellipse cx={-49} cy={52} rx={555} ry={380} strokeWidth={1.2} opacity={0.38} />
            <ellipse cx={45} cy={-57} rx={518} ry={357} strokeWidth={1.15} opacity={0.28} strokeDasharray="7 5" />
          </g>

          <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            <path d={ellipse(2, 15, radiusX, radiusY)} fill="#090909" />
            <path d={`${holeProfile}${recessedProfile}`} fill="url(#ring-cavity)" fillRule="evenodd" />
            <path d={`${ringProfile}${holeProfile}`} fill="url(#ring-surface)" fillRule="evenodd" />
            <path d={ringProfile} stroke="#adadad" strokeWidth=".7" opacity=".19" fill="none" />
          </g>

          <g transform={`translate(${discX} ${discY}) rotate(${angle - 8})`} opacity={discOpacity}>
            <ellipse cy={9} rx={143} ry={70} fill="#0a0a0a" />
            <ellipse rx={142} ry={69} fill="url(#orbit-disc)" />
            <ellipse cx={97} cy={15} rx={39} ry={33} fill="url(#orbit-disc)" opacity={clamp(f, [10, 16], [0, 1])} />
          </g>
        </svg>
        <IntertwineTitle />
      </svg>
    </AbsoluteFill>
  );
};
