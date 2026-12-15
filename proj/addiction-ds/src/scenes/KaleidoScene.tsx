import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

const CX = 952;
const CY = 535;
const FAR = 2700;

const TUNNEL_COLORS = [
  '#ffd008',
  '#00b8c9',
  '#ff8ccf',
  '#7e34d2',
  '#18e178',
  '#ff00d8',
  '#ffd008',
  '#ff8ccf',
  '#00b8c9',
  '#18e178',
  '#7e34d2',
  '#ff6a1f',
  '#ffd008',
  '#ff86cd',
  '#ff8ccf',
  '#7e34d2',
  '#00b8c9',
  '#ff00d8',
];

const WEDGES = 18;
const LAYER_COUNTS = [18, 16, 14, 13, 12, 11, 10, 9, 8, 7];

const wedge = (index: number, count: number, radius: number) => {
  const a0 = (index / count) * Math.PI * 2;
  const a1 = ((index + 1) / count) * Math.PI * 2;
  return `M 0 0 L ${Math.cos(a0) * radius} ${Math.sin(a0) * radius} L ${Math.cos(
    a1,
  ) * radius} ${Math.sin(a1) * radius} Z`;
};

const FINS = [
  {angle: 0.22, width: 0.085},
  {angle: 1.02, width: 0.06},
  {angle: 2.18, width: 0.11},
  {angle: 3.12, width: 0.05},
  {angle: 3.72, width: 0.075},
  {angle: 4.72, width: 0.04},
  {angle: 5.35, width: 0.095},
];

type SphereDatum = {
  start: number;
  until: number;
  x: number;
  y: number;
  size: number;
  a: string;
  b: string;
};

const SPHERES: SphereDatum[] = [
  {start: 0.9, until: 1.85, x: 1560, y: 250, size: 210, a: '#c686ff', b: '#ff72bf'},
  {start: 1.25, until: 2.15, x: 350, y: 290, size: 150, a: '#66eba7', b: '#20b7cf'},
  {start: 1.55, until: 2.4, x: 945, y: 1026, size: 245, a: '#fff2a2', b: '#ffcc03'},
  {start: 1.95, until: 2.8, x: 1725, y: 780, size: 225, a: '#ff53b5', b: '#b817be'},
  {start: 2.25, until: 3.1, x: 1630, y: 205, size: 185, a: '#ffc2d2', b: '#ff6e94'},
  {start: 2.55, until: 3.45, x: 250, y: 880, size: 205, a: '#9bf26f', b: '#28b9c4'},
  {start: 2.85, until: 3.65, x: 210, y: 330, size: 145, a: '#37e1ac', b: '#17a7d2'},
  {start: 3.15, until: 3.95, x: 1640, y: 720, size: 210, a: '#ff7b36', b: '#ff2a1a'},
  {start: 3.45, until: 4.25, x: 1450, y: 230, size: 165, a: '#9e63ff', b: '#5e26cc'},
  {start: 3.75, until: 4.55, x: 420, y: 830, size: 235, a: '#ffdd1f', b: '#ff9d00'},
];

const FlyingSpheres: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{position: 'absolute', inset: 0, overflow: 'visible'}}
    >
      <defs>
        {SPHERES.map((sphere, i) => (
          <radialGradient key={i} id={`flysphere-${i}`} cx="0.34" cy="0.28" r="0.8">
            <stop offset="0" stopColor={sphere.a} />
            <stop offset="0.62" stopColor={sphere.b} />
            <stop offset="1" stopColor={sphere.b} />
          </radialGradient>
        ))}
        {SPHERES.map((sphere, i) => (
          <radialGradient key={`dark-${i}`} id={`flysphere-dark-${i}`} cx="0.34" cy="0.28" r="0.8">
            <stop offset="0" stopColor="#27113b" />
            <stop offset="1" stopColor="#050208" />
          </radialGradient>
        ))}
      </defs>
      {SPHERES.map((sphere, i) => {
        const age = t - sphere.start;
        if (age < 0 || age > sphere.until - sphere.start) return null;
        const p = interpolate(age, [0, 0.58], [0, 1], {...clamp, easing: easeOut});
        const radius = sphere.size * (0.045 + 0.955 * p);
        const x = CX + (sphere.x - CX) * p;
        const y = CY + (sphere.y - CY) * p;
        const fade = interpolate(sphere.until - sphere.start - age, [0, 0.35], [0, 1], clamp);
        return (
          <g key={i} opacity={fade}>
            <circle cx={x - radius * 0.08} cy={y + radius * 0.1} r={radius} fill="#000" opacity={0.4} />
            <circle cx={x} cy={y} r={radius} fill={`url(#flysphere-${i})`} stroke="#1a0d24" strokeWidth={2.2} />
            <ellipse
              cx={x - radius * 0.32}
              cy={y - radius * 0.4}
              rx={radius * 0.28}
              ry={radius * 0.14}
              fill="#fff"
              opacity={0.28}
              transform={`rotate(-28 ${x - radius * 0.32} ${y - radius * 0.4})`}
            />
          </g>
        );
      })}
    </svg>
  );
};

const EightBall: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const age = t - 4.05;
  if (age < 0) return null;
  const p = interpolate(age, [0, 0.5], [0, 1], {...clamp, easing: easeOut});
  const radius = 126 * (0.05 + 0.95 * p) * (1 + Math.max(0, age - 0.5) * 0.65);
  const x = CX + (1160 - CX) * p;
  const y = CY + (700 - CY) * p;
  const rotation = -14 + age * 26;
  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{position: 'absolute', inset: 0, overflow: 'visible'}}
    >
      <defs>
        <radialGradient id="eightball-grad" cx="0.32" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#ffb23b" />
          <stop offset="0.38" stopColor="#ff4d16" />
          <stop offset="0.8" stopColor="#b8161b" />
          <stop offset="1" stopColor="#5e0c14" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${Math.max(0.02, radius / 126)})`}>
        {/* deep black shadow/aura */}
        <ellipse cx={-62} cy={42} rx={136} ry={122} fill="#020205" />
        <ellipse cx={-36} cy={22} rx={132} ry={122} fill="#050509" opacity={0.9} />
        {/* little yellow ear/beam behind */}
        <ellipse cx={-94} cy={64} rx={58} ry={43} fill="#f1cf28" stroke="#241708" strokeWidth={3} />
        <circle cx={0} cy={0} r={126} fill="url(#eightball-grad)" stroke="#140908" strokeWidth={4} />
        <ellipse cx={-42} cy={-54} rx={42} ry={20} fill="#ffe3a5" opacity={0.38} transform="rotate(-28 -42 -54)" />
        <g transform="translate(0 -4) rotate(-12)">
          <text
            x={0}
            y={66}
            textAnchor="middle"
            fontSize={172}
            fontFamily="'Arial Black', Helvetica, sans-serif"
            fontWeight={900}
            fill="#f6f0de"
            stroke="#ff6a1e"
            strokeWidth={10}
            paintOrder="stroke"
            style={{letterSpacing: -8}}
          >
            8
          </text>
          <text
            x={0}
            y={66}
            textAnchor="middle"
            fontSize={172}
            fontFamily="'Arial Black', Helvetica, sans-serif"
            fontWeight={900}
            fill="#f6f0de"
          >
            8
          </text>
        </g>
      </g>
    </svg>
  );
};

const BandExit: React.FC<{frame: number}> = ({frame}) => {
  const local = frame;
  const intro = interpolate(local, [116, 129], [0, 1], {...clamp, easing: easeInOut});
  const opacity = interpolate(local, [113, 118], [0, 1], clamp);
  const rotate = interpolate(local, [112, 131], [-7, -2], clamp);
  const zoom = 1 + intro * 0.2;
  const bands = [
    '#ffe744',
    '#00c8cb',
    '#ae55ec',
    '#ff83c7',
    '#12e069',
    '#ff1ad8',
  ];
  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 2400,
          height: 1400,
          translate: '-50% -50%',
          rotate: `${rotate}deg`,
          scale: `${zoom} ${0.02 + intro * 0.98}`,
          transformOrigin: '50% 50%',
          display: 'flex',
          flexDirection: 'column',
          filter: 'blur(0.4px)',
        }}
      >
        {bands.map((color, i) => (
          <div key={i} style={{flex: 1, background: color}} />
        ))}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.10), transparent 20%, transparent 80%, rgba(0,0,0,0.1))',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const Tunnel: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const layerScales = [1, 0.8, 0.64, 0.51, 0.405, 0.32, 0.25, 0.195, 0.15, 0.115];
  const rotations = [-0.0068, 0.011, -0.015, 0.019, -0.021, 0.026, -0.03, 0.034, -0.04, 0.045];

  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#7b33d2', overflow: 'hidden'}}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${CX}px, ${CY}px) scale(${interpolate(t, [0.7, 4.3, 5.5], [1.02, 0.96, 1.14], clamp)}) translate(${-CX}px, ${-CY}px)`,
        }}
      >
        {layerScales.map((scale, layerIndex) => {
          const rotation = frame * rotations[layerIndex] + layerIndex * 0.41;
          const count = LAYER_COUNTS[layerIndex] ?? WEDGES;
          return (
            <g key={layerIndex} transform={`translate(${CX} ${CY}) rotate(${rotation}) scale(${scale})`}>
              {Array.from({length: count}).map((_, i) => {
                const idx = (i + layerIndex * 5 + Math.floor(layerIndex / 2)) % TUNNEL_COLORS.length;
                return (
                  <path
                    key={i}
                    d={wedge(i, count, FAR)}
                    fill={TUNNEL_COLORS[idx]}
                    stroke="#110d14"
                    strokeWidth={layerIndex === 0 ? 2.2 : 1.6}
                    opacity={layerIndex === 0 ? 1 : 0.97}
                  />
                );
              })}
              {/* fine pinwheel fold lines */}
              <g stroke="#1a0e25" strokeWidth={2.2} opacity={0.36}>
                {Array.from({length: count}).map((_, i) => {
                  const a = (i / count) * Math.PI * 2;
                  return <line key={i} x1={0} y1={0} x2={Math.cos(a) * FAR} y2={Math.sin(a) * FAR} />;
                })}
              </g>
            </g>
          );
        })}
        {/* black folded fins sweeping across the colour */}
        <g transform={`translate(${CX} ${CY}) rotate(${frame * 0.42})`}>
          {FINS.slice(0, 4).map((fin, i) => {
            const w = fin.width * 0.36 * (1 + Math.sin(frame * 0.1 + i) * 0.12);
            const angle = fin.angle + i * 0.17;
            const r0 = 150;
            const p1 = `${Math.cos(angle) * r0} ${Math.sin(angle) * r0}`;
            const p2 = `${Math.cos(angle - w) * FAR} ${Math.sin(angle - w) * FAR}`;
            const p3 = `${Math.cos(angle + w) * FAR} ${Math.sin(angle + w) * FAR}`;
            return (
              <g key={i}>
                <path d={`M ${p1} L ${p2} L ${p3} Z`} fill="#3a145e" opacity={0.9} transform="translate(26 30)" />
                <path d={`M ${p1} L ${p2} L ${p3} Z`} fill="#000000" />
                <path d={`M ${p1} L ${p2} L ${p3} Z`} fill="none" stroke="#5d2b86" strokeWidth={3} opacity={0.35} />
              </g>
            );
          })}
        </g>
        {/* central churning square/tiny tunnel details */}
        <g transform={`translate(${CX} ${CY}) rotate(${frame * 0.022})`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={-40 + i * 10}
              y={-30 + i * 8}
              width={80}
              height={60}
              fill="none"
              stroke={['#ffe955', '#ff9bd2', '#000', '#2de283', '#00b8c9'][i]}
              strokeWidth={6}
              transform={`rotate(${i * 16 + frame * (i % 2 === 0 ? 0.04 : -0.03)})`}
            />
          ))}
        </g>
      </svg>
      {/* dark vignette for depth */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 20%, rgba(18, 5, 40, 0.10) 60%, rgba(8, 2, 20, 0.45) 100%)',
        }}
      />
    </div>
  );
};

/**
 * 23.21 – 28.88s
 * A line becomes a pair of diagonal bars; the bars open into a spinning tunnel
 * of paper-bright wedges. Glossy spheres hurtle past, a countdown 8-ball
 * arrives, and finally the camera is swallowed by flat horizontal bands.
 */
export const KaleidoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame / fps;

  const tunnelOpacity = interpolate(frame, [9, 15], [0, 1], clamp);
  const lineOpacity = interpolate(frame, [0, 4, 13, 18], [0, 1, 1, 0], clamp);
  const lineRotate = interpolate(frame, [0, 12, 22], [-2, 22, 64], {...clamp, easing: easeInOut});
  const lineScale = interpolate(frame, [0, 8], [0.6, 1], {...clamp, easing: easeOut});
  const lineY = interpolate(frame, [0, 22], [0, 260], {...clamp, easing: easeIn});
  const barsX = interpolate(frame, [7, 16], [1750, -2150], {...clamp, easing: easeIn});
  const barsOpacity = interpolate(frame, [6, 9, 14, 17], [0, 1, 1, 0], clamp);
  const bandsVisible = frame >= 113;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      {/* opening: the last thin line from the free-fall */}
      <AbsoluteFill style={{opacity: lineOpacity}}>
        <div
          style={{
            position: 'absolute',
            left: 960,
            top: 550,
            width: 760,
            height: 20,
            transform: `translate(-50%, -50%) translateY(${lineY}px) rotate(${lineRotate}deg) scaleX(${lineScale})`,
            transformOrigin: '50% 50%',
            filter: 'drop-shadow(0 0 6px rgba(255, 50, 80, 0.7))',
          }}
        >
          <svg width={760} height={20} viewBox="0 0 760 20">
            <line x1={8} y1={10} x2={752} y2={8} stroke="#ff5365" strokeWidth={3.2} />
          </svg>
        </div>
      </AbsoluteFill>

      {/* tunnel appears behind the bars */}
      <AbsoluteFill style={{opacity: tunnelOpacity}}>
        <Tunnel frame={frame} />
      </AbsoluteFill>

      {/* diagonal purple/cyan bars sweep across */}
      {barsOpacity > 0 ? (
        <AbsoluteFill style={{opacity: barsOpacity, pointerEvents: 'none'}}>
          <div
            style={{
              position: 'absolute',
              left: barsX,
              top: -500,
              width: 2200,
              height: 2300,
              transform: 'rotate(-39deg)',
              transformOrigin: '50% 50%',
            }}
          >
            <div style={{position: 'absolute', left: 0, top: 0, width: 560, height: 1800, background: '#8a34e8'}} />
            <div style={{position: 'absolute', left: 560, top: 0, width: 460, height: 1800, background: '#10cbd8'}} />
            <div style={{position: 'absolute', left: 1020, top: 0, width: 1030, height: 1800, background: '#c76fff'}} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* spheres + final 8-ball */}
      <AbsoluteFill style={{opacity: interpolate(frame, [14, 21], [0, 1], clamp)}}>
        <FlyingSpheres frame={frame} />
        <EightBall frame={frame} />
      </AbsoluteFill>

      {/* bands swallow the frame */}
      {bandsVisible ? <BandExit frame={frame} /> : null}
    </AbsoluteFill>
  );
};
