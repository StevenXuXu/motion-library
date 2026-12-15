import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  BlueCard,
  CyanBubble,
  EnvelopeCard,
  HashtagCard,
  Heart,
  OrangeBubble,
  PhotoCard,
  Pop,
  PurpleNote,
  ShopCard,
  TickLines,
  WhiteBar,
  YellowNote,
} from '../components/FeedArt';
import {clamp, easeInOut, easeOut, mix} from '../lib/anim';

/**
 * 0 – 5.83s
 * A chat bubble gives birth to an endless vertical feed: posts, hashtags,
 * shopping tiles, envelopes, hearts and finally a storm of raw colour.
 */
export const FeedScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Camera descends through the growing stack.
  const camY = interpolate(
    frame,
    [0, 12, 29, 48, 72, 101, 115, 120, 141],
    [0, 120, 120, 130, 310, 800, 1150, 1200, 1270],
    {...clamp, easing: easeInOut},
  );
  const zoom = interpolate(frame, [0, 92, 108, 120, 141], [1, 1, 1.035, 1.09, 1.13], clamp);
  const bg = flashBackground(t);

  const worldFade = interpolate(t, [4.83, 4.98], [1, 0], clamp);
  const dotOpacity = interpolate(t, [4.75, 4.95], [1, 0.15], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
      {/* paper-dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(0, 49, 24, 0.62) 1.25px, transparent 1.6px)',
          backgroundSize: '62px 62px',
          backgroundPosition: '10px 14px',
          opacity: dotOpacity,
        }}
      />

      <AbsoluteFill
        style={{
          opacity: worldFade,
          transform: `translateY(${-camY}px) scale(${zoom})`,
          transformOrigin: '50% 52%',
        }}
      >
        {/* The first, lonely bubble */}
        <div style={{position: 'absolute', left: 820, top: 300, scale: 1 + Math.sin(frame / 15) * 0.006}}>
          <CyanBubble />
        </div>

        {/* floating glyph confetti */}
        <svg
          width={360}
          height={260}
          viewBox="0 0 360 260"
          style={{position: 'absolute', left: 640, top: 175, overflow: 'visible'}}
        >
          <g fill="none" stroke="#083f28" strokeWidth={2.2}>
            <path d="M 46 42 L 30 72 L 62 70 Z" />
            <path d="M 82 138 l 22 26 26 -22 -24 -25 Z" />
          </g>
          <polygon points="30,180 62,166 58,198" fill="#f4e95c" stroke="#123920" strokeWidth={1.8} />
          <circle cx={86} cy={64} r={7} fill="#f5e95c" stroke="#103920" strokeWidth={1.8} />
          <path
            d="M 258 170 l 20 -26 14 30 20 -38 18 28 25 -41"
            fill="none"
            stroke="#0c3c27"
            strokeWidth={2.2}
          />
          <circle cx={144} cy={112} r={4} fill="none" stroke="#0b3d27" strokeWidth={2} />
        </svg>

        <Pop x={625} y={550} startFrame={8} rotate={-1.5} from="below">
          <OrangeBubble startFrame={8} />
        </Pop>

        <Pop x={940} y={690} startFrame={14} rotate={1.5} from="right">
          <PhotoCard />
        </Pop>

        <Pop x={538} y={870} startFrame={29} rotate={-1} from="left">
          <HashtagCard />
        </Pop>
        <TickLines x={730} y={1035} w={130} />

        <Pop x={895} y={982} startFrame={52} rotate={1.2} from="below">
          <ShopCard />
        </Pop>

        <Pop x={638} y={1230} startFrame={66} rotate={-1.4} from="below">
          <EnvelopeCard />
        </Pop>

        <Pop x={968} y={1300} startFrame={76} rotate={1.2} from="right">
          <BlueCard />
        </Pop>

        <Pop x={756} y={1390} startFrame={81} rotate={-1.1} from="below">
          <YellowNote />
        </Pop>

        {/* loose hearts on the way down */}
        <Pop x={1030} y={1318} startFrame={84} from="right">
          <Heart size={112} rotate={15} />
        </Pop>
        <Pop x={865} y={1395} startFrame={86} rotate={-8} from="left">
          <Heart size={76} color="#1fdf98" />
        </Pop>
        <Pop x={1050} y={1430} startFrame={88} from="right">
          <Heart size={150} rotate={-10} />
        </Pop>
        <Pop x={1138} y={1590} startFrame={94} rotate={-1} from="right">
          <PurpleNote />
        </Pop>
        <Pop x={807} y={1510} startFrame={95} from="left">
          <WhiteBar />
        </Pop>

        {/* abstract cards that start to break the feed apart */}
        <Pop x={572} y={1580} startFrame={97} rotate={-13} from="left">
          <Swatch color="#ff6f39" w={230} h={210} />
        </Pop>
        <Pop x={1000} y={1540} startFrame={99} rotate={8} from="right">
          <Swatch color="#70ce58" w={160} h={260} />
        </Pop>
        <Pop x={956} y={1560} startFrame={100} rotate={-5} from="left">
          <Swatch color="#f5ef69" w={195} h={240} />
        </Pop>
        <Pop x={1207} y={1450} startFrame={102} rotate={3} from="right">
          <Swatch color="#ff6e31" w={220} h={250} />
        </Pop>
        <Pop x={620} y={1712} startFrame={103} rotate={-8} from="left">
          <Swatch color="#13b2ce" w={310} h={370} />
        </Pop>
        <Pop x={545} y={1870} startFrame={105} rotate={-10} from="left">
          <Swatch color="#ffa0c8" w={290} h={140} />
        </Pop>
        <Pop x={1020} y={1710} startFrame={106} rotate={-4} from="right">
          <Swatch color="#b260fa" w={380} h={450} />
        </Pop>

        {/* oversized hearts take over the final seconds of the descent */}
        <FloatingHeart x={894} y={1168} size={250} startFrame={105} phase={0.4} />
        <FloatingHeart x={972} y={1470} size={330} startFrame={109} phase={2.2} />
        <FloatingHeart x={1090} y={1215} size={200} startFrame={111} phase={4.1} />

        <svg
          width={1400}
          height={1400}
          viewBox="0 0 1400 1400"
          style={{
            position: 'absolute',
            left: 415,
            top: 880,
            overflow: 'visible',
            opacity: interpolate(frame, [94, 106], [0, 1], clamp),
          }}
        >
          <path
            d="M 690 320 C 700 220 690 130 650 -20"
            fill="none"
            stroke="#f4ed6b"
            strokeWidth={12}
            strokeLinecap="round"
          />
          <path
            d="M 792 208 C 734 172 700 150 655 120"
            fill="none"
            stroke="#f4ed6b"
            strokeWidth={11}
            strokeLinecap="round"
          />
          <path
            d="M 700 490 C 690 610 678 710 690 820"
            fill="none"
            stroke="#f4db42"
            strokeWidth={14}
            strokeLinecap="round"
          />
        </svg>

        <div
          style={{
            position: 'absolute',
            left: 700,
            top: 560,
            width: 560,
            height: 410,
            borderRadius: 24,
            background: 'linear-gradient(135deg, #6be1dc 0%, #77e9b6 55%, #a6e687 100%)',
            border: '3px solid #0b3a24',
            rotate: '-7deg',
            opacity: 0,
          }}
        />
      </AbsoluteFill>

      <ScatterStorm t={t} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */

const FLASH_STOPS: [number, string][] = [
  [0, '#009e4a'],
  [4.82, '#c7f346'],
  [4.94, '#f7a8cf'],
  [5.08, '#f7a8cf'],
  [5.15, '#d765f1'],
  [5.23, '#16d2df'],
  [5.32, '#00aa66'],
  [5.41, '#c7f346'],
  [5.5, '#f7a8cf'],
  [5.64, '#d765f1'],
  [5.72, '#16d2df'],
  [5.8, '#c7f346'],
  [5.9, '#c7f346'],
];

const flashBackground = (t: number) => {
  let colour = FLASH_STOPS[0][1];
  for (const [at, next] of FLASH_STOPS) {
    if (t >= at) colour = next;
  }
  return colour;
};

const Swatch: React.FC<{
  color: string;
  w: number;
  h: number;
  radius?: number;
  children?: React.ReactNode;
}> = ({color, w, h, radius = 4, children}) => (
  <div
    style={{
      width: w,
      height: h,
      background: color,
      border: '2px solid rgba(10, 37, 22, 0.75)',
      borderRadius: radius,
      boxShadow: '7px 8px 0 rgba(8, 32, 19, 0.25)',
      position: 'relative',
    }}
  >
    {children}
  </div>
);

const FloatingHeart: React.FC<{
  x: number;
  y: number;
  size: number;
  startFrame: number;
  phase: number;
}> = ({x, y, size, startFrame, phase}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const age = Math.max(0, (frame - startFrame) / fps);
  const scale = interpolate(age, [0, 5 / fps], [0.2, 1], {...clamp, easing: easeOut});
  const drift = Math.sin(age * 2.4 + phase) * 8;
  return (
    <div
      style={{
        position: 'absolute',
        left: x + drift,
        top: y + Math.cos(age * 2.1 + phase) * 9,
        scale: scale * (1 + age * 0.1),
        rotate: `${Math.sin(age * 1.7 + phase) * 5}deg`,
        filter: 'drop-shadow(8px 10px 0 rgba(8, 34, 20, 0.22))',
      }}
    >
      <Heart size={size} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  The colour storm at 4.82 – 5.85s                                   */
/* ------------------------------------------------------------------ */

type StormShape = {
  kind: 'rect' | 'heart' | 'circle' | 'arc' | 'triangle';
  color: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  w: number;
  h: number;
  rotate: number;
  spin: number;
  start: number;
  radius?: number;
};

const STORM_SHAPES: StormShape[] = [
  {kind: 'rect', color: '#ff5a18', fromX: 930, fromY: 420, toX: 250, toY: 120, w: 240, h: 190, rotate: -18, spin: 40, start: 4.83},
  {kind: 'heart', color: '#ff2c37', fromX: 980, fromY: 390, toX: 1110, toY: 40, w: 250, h: 250, rotate: 16, spin: 10, start: 4.84},
  {kind: 'rect', color: '#f5ef6a', fromX: 900, fromY: 360, toX: 760, toY: 0, w: 420, h: 280, rotate: 4, spin: -12, start: 4.85},
  {kind: 'heart', color: '#ff2d38', fromX: 950, fromY: 500, toX: 1030, toY: 330, w: 390, h: 390, rotate: -8, spin: -6, start: 4.87},
  {kind: 'rect', color: '#05a8c8', fromX: 860, fromY: 560, toX: 680, toY: 480, w: 260, h: 330, rotate: 10, spin: 9, start: 4.88},
  {kind: 'rect', color: '#fa9bc9', fromX: 870, fromY: 600, toX: 140, toY: 750, w: 420, h: 200, rotate: -8, spin: 6, start: 4.9},
  {kind: 'rect', color: '#b25ffa', fromX: 1020, fromY: 590, toX: 1170, toY: 690, w: 300, h: 220, rotate: -4, spin: 12, start: 4.9},
  {kind: 'rect', color: '#f7ef7d', fromX: 900, fromY: 630, toX: 760, toY: 610, w: 290, h: 210, rotate: 0, spin: -8, start: 4.91},
  {kind: 'rect', color: '#70ce58', fromX: 1100, fromY: 610, toX: 1000, toY: 500, w: 150, h: 280, rotate: -3, spin: 7, start: 4.94},
  {kind: 'rect', color: '#fe00dc', fromX: 980, fromY: 480, toX: 1490, toY: 130, w: 340, h: 120, rotate: 24, spin: -10, start: 5.02},
  {kind: 'rect', color: '#ad3aca', fromX: 900, fromY: 600, toX: 130, toY: 500, w: 250, h: 330, rotate: -20, spin: 12, start: 5.02},
  {kind: 'rect', color: '#f7a8cf', fromX: 900, fromY: 500, toX: 450, toY: 0, w: 280, h: 420, rotate: 0, spin: -8, start: 5.07},
  {kind: 'rect', color: '#f6e83e', fromX: 920, fromY: 560, toX: 720, toY: 40, w: 440, h: 520, rotate: 0, spin: 5, start: 5.13},
  {kind: 'rect', color: '#ff6932', fromX: 930, fromY: 460, toX: 800, toY: 200, w: 290, h: 420, rotate: -2, spin: -7, start: 5.16},
  {kind: 'rect', color: '#05b3ce', fromX: 960, fromY: 520, toX: 1050, toY: 10, w: 530, h: 650, rotate: 2, spin: 5, start: 5.19},
  {kind: 'rect', color: '#16a96a', fromX: 930, fromY: 580, toX: 0, toY: 330, w: 390, h: 600, rotate: -6, spin: -4, start: 5.22},
  {kind: 'rect', color: '#ff4a17', fromX: 960, fromY: 560, toX: 990, toY: 500, w: 260, h: 500, rotate: 3, spin: 8, start: 5.25},
  {kind: 'rect', color: '#f7a8cf', fromX: 900, fromY: 620, toX: -80, toY: 680, w: 440, h: 380, rotate: -6, spin: 6, start: 5.27},
  {kind: 'rect', color: '#d765f1', fromX: 960, fromY: 520, toX: 360, toY: 360, w: 470, h: 430, rotate: 20, spin: 10, start: 5.3},
  {kind: 'rect', color: '#16a96a', fromX: 960, fromY: 440, toX: 1040, toY: 40, w: 250, h: 440, rotate: -3, spin: -8, start: 5.34},
  {kind: 'rect', color: '#c7f346', fromX: 900, fromY: 600, toX: 1680, toY: 280, w: 420, h: 520, rotate: 10, spin: 4, start: 5.36},
  {kind: 'arc', color: '#f7a8cf', fromX: 930, fromY: 480, toX: 360, toY: 380, w: 600, h: 600, rotate: -20, spin: 14, start: 5.22},
  {kind: 'arc', color: '#ff6523', fromX: 950, fromY: 540, toX: 1650, toY: 500, w: 680, h: 680, rotate: 30, spin: -12, start: 5.34},
  {kind: 'circle', color: '#f15a1a', fromX: 980, fromY: 520, toX: 1290, toY: 330, w: 120, h: 120, rotate: 0, spin: 0, start: 5.12},
  {kind: 'circle', color: '#045ec6', fromX: 900, fromY: 500, toX: 190, toY: 300, w: 150, h: 150, rotate: 0, spin: 0, start: 5.15},
  {kind: 'triangle', color: '#f5e93b', fromX: 950, fromY: 480, toX: 1400, toY: 640, w: 180, h: 180, rotate: 24, spin: 20, start: 5.18},
];

const ScatterStorm: React.FC<{t: number}> = ({t}) => {
  if (t < 4.82) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {STORM_SHAPES.map((shape, i) => {
        const age = t - shape.start;
        if (age < -0.04) return null;
        const p = interpolate(age, [0, 0.46], [0, 1], {...clamp, easing: easeOut});
        const x = mix(shape.fromX, shape.toX, p) + Math.sin(age * 5 + i) * 10;
        const y = mix(shape.fromY, shape.toY, p) + Math.cos(age * 4 + i * 2) * 12 - age * 26;
        const rot = shape.rotate + age * shape.spin + (1 - p) * 50;
        const scale = interpolate(age, [0, 0.25], [0.32, 1], {...clamp, easing: easeOut}) + age * 0.18;
        const opacity = interpolate(age, [0, 0.08], [0, 1], clamp);
        const base: React.CSSProperties = {
          position: 'absolute',
          left: x,
          top: y,
          width: shape.w,
          height: shape.h,
          opacity,
          scale,
          rotate: `${rot}deg`,
          transformOrigin: '50% 50%',
        };
        if (shape.kind === 'rect') {
          return (
            <div
              key={i}
              style={{
                ...base,
                background: shape.color,
                border: '2px solid rgba(12, 34, 21, 0.78)',
                borderRadius: shape.radius ?? 2,
              }}
            />
          );
        }
        if (shape.kind === 'circle') {
          return (
            <div
              key={i}
              style={{
                ...base,
                background: shape.color,
                borderRadius: '50%',
                border: '2px solid rgba(12, 34, 21, 0.75)',
              }}
            />
          );
        }
        if (shape.kind === 'triangle') {
          return (
            <div
              key={i}
              style={{
                ...base,
                width: 0,
                height: 0,
                border: 'none',
                borderLeft: `${shape.w / 2}px solid transparent`,
                borderRight: `${shape.w / 2}px solid transparent`,
                borderBottom: `${shape.h}px solid ${shape.color}`,
              }}
            />
          );
        }
        if (shape.kind === 'arc') {
          return (
            <svg key={i} width={shape.w} height={shape.h} style={base} viewBox="0 0 600 600">
              <path
                d="M 30 300 A 270 270 0 1 1 570 300"
                fill="none"
                stroke={shape.color}
                strokeWidth={48}
                strokeLinecap="butt"
              />
            </svg>
          );
        }
        return (
          <svg
            key={i}
            width={shape.w}
            height={shape.h}
            viewBox="0 0 100 95"
            style={{...base, overflow: 'visible'}}
          >
            <path
              d="M 50 91 C 20 64 1 45 1 25 C 1 10 12 0 26 0 C 37 0 46 7 50 18 C 54 7 63 0 74 0 C 88 0 99 10 99 25 C 99 45 80 64 50 91 Z"
              fill={shape.color}
              stroke="#2a0e0b"
              strokeWidth={2}
            />
          </svg>
        );
      })}
      {/* extra giant planes that fill the frame just before the fan */}
      {[5.36, 5.48, 5.6, 5.7].map((start, i) => {
        const age = t - start;
        if (age < 0) return null;
        const scale = interpolate(age, [0, 0.22], [0.02, 1], {...clamp, easing: easeOut}) + age * 0.6;
        const cols = ['#f7a8cf', '#d765f1', '#16d2df', '#c7f346'];
        return (
          <div
            key={`plane-${i}`}
            style={{
              position: 'absolute',
              left: 760 + i * 30,
              top: 420,
              width: 580,
              height: 640,
              background: cols[i],
              border: '3px solid #0c3521',
              opacity: 0.92,
              scale,
              rotate: `${i % 2 === 0 ? -3 : 7}deg`,
              transformOrigin: '50% 50%',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

