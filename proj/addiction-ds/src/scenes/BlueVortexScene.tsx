import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {TinyHead} from '../components/CandyArt';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

type CardKind = 'window' | 'black' | 'plain' | 'magenta' | 'coral' | 'lilac';

const CARD_COLORS: Record<CardKind, string> = {
  window: '#ff9be0',
  black: '#08070b',
  plain: '#ffb2e8',
  magenta: '#ff0bc5',
  coral: '#ff5532',
  lilac: '#c084f7',
};

const VortexCard: React.FC<{
  kind: CardKind;
  w: number;
  h: number;
}> = ({kind, w, h}) => {
  const fill = CARD_COLORS[kind];
  return (
    <g>
      <rect x={-w / 2 + 12} y={-h / 2 + 15} width={w} height={h} rx={8} fill="#001233" opacity={0.32} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={fill} stroke="#0b0920" strokeWidth={3.2} />
      {kind === 'window' ? (
        <>
          <rect x={-w / 2 + 3} y={-h / 2 + 3} width={w - 6} height={26} fill="#ff2ab0" />
          <circle cx={-w / 2 + 22} cy={-h / 2 + 16} r={5} fill="#fff3f8" />
          <circle cx={-w / 2 + 40} cy={-h / 2 + 16} r={5} fill="#fff3f8" />
          <rect x={-w * 0.24} y={-h * 0.2} width={w * 0.28} height={h * 0.36} fill="#e426ae" />
          <rect x={-w * 0.24} y={-h * 0.02} width={w * 0.42} height={10} fill="#fff4f9" />
          <rect x={-w * 0.24} y={h * 0.12} width={w * 0.3} height={10} fill="#fff4f9" />
          <rect x={-w * 0.24} y={h * 0.26} width={w * 0.5} height={9} fill="#fff4f9" />
        </>
      ) : null}
      {kind === 'magenta' ? (
        <>
          <rect x={-w * 0.3} y={-h * 0.2} width={w * 0.6} height={h * 0.38} fill="#ff7bdf" />
          <rect x={-w * 0.24} y={h * 0.1} width={w * 0.4} height={9} fill="#ffd4f7" />
        </>
      ) : null}
      {kind === 'coral' ? (
        <>
          <rect x={-w * 0.32} y={-h * 0.18} width={w * 0.5} height={h * 0.42} fill="#ffb15f" />
        </>
      ) : null}
      {kind === 'plain' ? (
        <>
          <rect x={-w * 0.28} y={-h * 0.12} width={w * 0.4} height={10} fill="#fff2fb" />
          <rect x={-w * 0.28} y={h * 0.06} width={w * 0.28} height={9} fill="#fff2fb" />
        </>
      ) : null}
      {kind === 'lilac' ? (
        <>
          <path d={`M ${-w * 0.28} ${h * 0.06} L ${-w * 0.1} ${-h * 0.16} L ${w * 0.08} ${h * 0.02} L ${w * 0.28} ${-h * 0.2} L ${w * 0.4} ${h * 0.14} Z`} fill="#7a4de0" />
        </>
      ) : null}
      {kind === 'black' ? (
        <path d={`M ${-w * 0.3} ${h * 0.16} C ${-w * 0.1} ${-h * 0.2} ${w * 0.14} ${-h * 0.2} ${w * 0.32} ${h * 0.08}`} fill="none" stroke="#ff2ab0" strokeWidth={8} opacity={0.55} />
      ) : null}
    </g>
  );
};

const OrbitRing: React.FC<{
  frame: number;
  radius: number;
  flatten: number;
  rotationSpeed: number;
  phase: number;
  cards: {angle: number; w: number; h: number; kind: CardKind}[];
  arcColor: string;
  arcRadius: number;
  arcWidth: number;
  arcStart: number;
  arcEnd: number;
  dashedArcColor?: string;
}> = ({
  frame,
  radius,
  flatten,
  rotationSpeed,
  phase,
  cards,
  arcColor,
  arcRadius,
  arcWidth,
  arcStart,
  arcEnd,
  dashedArcColor,
}) => {
  const rotation = frame * rotationSpeed + phase;
  const start = (arcStart * Math.PI) / 180;
  const end = (arcEnd * Math.PI) / 180;
  const arcPath = `M ${Math.cos(start) * arcRadius} ${Math.sin(start) * arcRadius} A ${arcRadius} ${arcRadius} 0 ${
    arcEnd - arcStart > 180 ? 1 : 0
  } 1 ${Math.cos(end) * arcRadius} ${Math.sin(end) * arcRadius}`;
  const innerStart = (arcStart + 25) * (Math.PI / 180);
  const innerEnd = (arcEnd - 15) * (Math.PI / 180);
  const innerPath = `M ${Math.cos(innerStart) * (arcRadius - 80)} ${Math.sin(innerStart) * (arcRadius - 80)} A ${
    arcRadius - 80
  } ${arcRadius - 80} 0 0 1 ${Math.cos(innerEnd) * (arcRadius - 80)} ${Math.sin(innerEnd) * (arcRadius - 80)}`;
  return (
    <g transform={`translate(960 548) rotate(${rotation}) scale(1 ${flatten})`}>
      {/* back ribbon */}
      <path d={arcPath} fill="none" stroke="#040312" strokeWidth={arcWidth + 12} opacity={0.35} transform="translate(8 12)" />
      <path d={arcPath} fill="none" stroke={arcColor} strokeWidth={arcWidth} strokeLinecap="butt" />
      {dashedArcColor ? (
        <path
          d={innerPath}
          fill="none"
          stroke={dashedArcColor}
          strokeWidth={arcWidth * 0.2}
          strokeLinecap="round"
          strokeDasharray="2 34"
        />
      ) : null}
      {cards.map((card, i) => {
        const a = (card.angle * Math.PI) / 180;
        return (
          <g
            key={i}
            transform={`rotate(${card.angle}) translate(${radius} 0) rotate(${90})`}
          >
            <VortexCard kind={card.kind} w={card.w} h={card.h} />
          </g>
        );
      })}
    </g>
  );
};

const OUTER_CARDS: {angle: number; w: number; h: number; kind: CardKind}[] = [
  {angle: 8, w: 380, h: 170, kind: 'window'},
  {angle: 44, w: 330, h: 155, kind: 'magenta'},
  {angle: 82, w: 410, h: 160, kind: 'black'},
  {angle: 118, w: 380, h: 168, kind: 'coral'},
  {angle: 154, w: 360, h: 150, kind: 'lilac'},
  {angle: 192, w: 430, h: 168, kind: 'window'},
  {angle: 232, w: 370, h: 150, kind: 'magenta'},
  {angle: 270, w: 400, h: 160, kind: 'black'},
  {angle: 308, w: 360, h: 160, kind: 'coral'},
  {angle: 338, w: 420, h: 160, kind: 'plain'},
];

const INNER_CARDS: {angle: number; w: number; h: number; kind: CardKind}[] = [
  {angle: 24, w: 350, h: 150, kind: 'coral'},
  {angle: 76, w: 330, h: 140, kind: 'lilac'},
  {angle: 120, w: 360, h: 152, kind: 'window'},
  {angle: 168, w: 300, h: 130, kind: 'black'},
  {angle: 214, w: 350, h: 145, kind: 'magenta'},
  {angle: 258, w: 320, h: 136, kind: 'window'},
  {angle: 300, w: 340, h: 140, kind: 'coral'},
  {angle: 346, w: 330, h: 142, kind: 'lilac'},
];

/**
 * 35.33 – 37.25s
 * Inside the blue light: a tilted, spinning orbit of app screens and black
 * cards. The camera dives towards the small glowing person at its centre.
 */
export const BlueVortexScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const introscale = interpolate(frame, [0, 7], [0.5, 1], {...clamp, easing: easeOut});
  const dive = interpolate(frame, [28, 46], [1, 1.35], {...clamp, easing: easeIn});
  const ringOpacity = interpolate(frame, [0, 8, 38, 46], [0, 1, 1, 0.8], clamp);
  const shakeX = Math.sin(t * 3.4) * 10;
  const shakeY = Math.cos(t * 2.6) * 8;

  return (
    <AbsoluteFill style={{backgroundColor: '#031a7b', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at 50% 52%, #1182ff 0%, #073ff2 28%, #041f9f 58%, #011058 100%)',
        }}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="vortex-core-glow">
            <stop offset="0" stopColor="#e7fcff" stopOpacity={1} />
            <stop offset="0.12" stopColor="#6fdcff" stopOpacity={0.85} />
            <stop offset="0.4" stopColor="#1474ff" stopOpacity={0.32} />
            <stop offset="1" stopColor="#0042df" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vortex-blue-halo">
            <stop offset="0" stopColor="#2d8dff" stopOpacity={0.55} />
            <stop offset="0.55" stopColor="#074fff" stopOpacity={0.25} />
            <stop offset="1" stopColor="#00166e" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={960} cy={540} r={650} fill="url(#vortex-blue-halo)" />
        <ellipse cx={960} cy={545} rx={870} ry={500} fill="none" stroke="#2b6cff" strokeWidth={3} opacity={0.23} />
        <ellipse cx={960} cy={545} rx={700} ry={400} fill="none" stroke="#4f8fff" strokeWidth={2.5} opacity={0.2} />
        <g
          opacity={ringOpacity}
          transform={`translate(${960 + shakeX} ${545 + shakeY}) scale(${introscale * dive}) translate(-960 -545)`}
        >
          {/* giant flat black ribbon in front */}
          <g transform={`translate(960 548) rotate(${frame * 0.7})`}>
            <path
              d="M 770 170 A 760 760 0 0 1 144 1000 L 20 808 A 560 560 0 0 0 566 210 Z"
              fill="#03030a"
              opacity={0.96}
            />
            <path
              d="M 980 1280 A 780 780 0 0 1 1780 470 L 1920 660 A 590 590 0 0 0 1150 1150 Z"
              fill="#02020a"
              opacity={0.92}
            />
          </g>
          <OrbitRing
            frame={frame}
            radius={565}
            flatten={0.5}
            rotationSpeed={-1.55}
            phase={8}
            cards={INNER_CARDS}
            arcColor="#ff08c7"
            arcRadius={470}
            arcWidth={110}
            arcStart={40}
            arcEnd={174}
            dashedArcColor="#ffc2ec"
          />
          <OrbitRing
            frame={frame}
            radius={770}
            flatten={0.5}
            rotationSpeed={1.12}
            phase={-20}
            cards={OUTER_CARDS}
            arcColor="#05050c"
            arcRadius={900}
            arcWidth={170}
            arcStart={100}
            arcEnd={242}
            dashedArcColor="#ff94df"
          />
          {/* a few small floating chips */}
          <g transform={`translate(960 548) rotate(${frame * 2.1})`}>
            {[0, 90, 180, 270].map((a, i) => (
              <g key={i} transform={`rotate(${a}) translate(0 -410) rotate(${-a})`}>
                <rect x={-42} y={-26} width={84} height={52} rx={16} fill={i % 2 ? '#ff6edb' : '#ffd9f5'} stroke="#100a1c" strokeWidth={3} />
              </g>
            ))}
          </g>
        </g>
        {/* central glow and tiny person */}
        <circle cx={960} cy={545} r={170} fill="url(#vortex-core-glow)" />
        <circle cx={960} cy={545} r={46} fill="#fff" opacity={0.75} />
        <TinyHead x={954} y={540} scale={0.55} color="#ff5b24" rotation={frame * 0.6} />
        <circle cx={960} cy={545} r={58} fill="none" stroke="#d4f8ff" strokeWidth={3} opacity={0.8} />
        {/* lens streaks */}
        <g opacity={0.25} stroke="#b7e6ff" strokeWidth={2}>
          <path d="M 400 880 C 720 790 1200 790 1520 880" fill="none" />
          <path d="M 470 226 C 760 158 1160 158 1450 226" fill="none" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
