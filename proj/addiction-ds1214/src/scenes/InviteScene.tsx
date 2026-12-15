import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {
  C,
  FPS,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  tween,
} from '../lib';
import {
  DotGrid,
  Envelope,
  Hashtag,
  Heart,
  NoteLines,
  ShopBag,
  Sparkle4,
  StarBurst,
  XMark,
} from '../components/Doodles';

const pop = (t: number, at: number, damping = 10, stiffness = 170) => {
  if (t < at) return 0;
  return spring({
    frame: Math.round((t - at) * FPS),
    fps: FPS,
    config: {damping, stiffness, mass: 0.65},
    durationInFrames: Math.round(0.75 * FPS),
  });
};

const cyanBubblePath =
  'M -178 -10 C -178 -66 -130 -100 -78 -100 L 78 -100 C 136 -100 178 -64 178 -8 C 178 50 130 84 74 84 L 60 84 L 28 146 L 8 84 L -78 84 C -136 84 -178 50 -178 -10 Z';
const orangeBubblePath =
  'M -228 -15 C -228 -77 -183 -112 -124 -112 L 124 -112 C 183 -112 228 -77 228 -15 C 228 40 190 76 132 82 L -30 82 C -40 82 -70 128 -124 150 C -140 156 -144 130 -130 112 L -120 82 L -124 82 C -183 82 -228 47 -228 -15 Z';

const PinkPost: React.FC = () => (
  <g>
    <g transform="translate(218 -70)">
      <rect x={0} y={0} width={44} height={200} rx={6} fill="#5A4CFF" />
      <rect
        x={0}
        y={0}
        width={44}
        height={200}
        rx={6}
        fill="url(#postTabGrad)"
        stroke="#14241C"
        strokeWidth={3}
      />
    </g>
    <g transform="translate(8 12)">
      <rect x={-215} y={-140} width={430} height={278} rx={6} fill="#0B2B1E" />
    </g>
    <rect
      x={-215}
      y={-140}
      width={430}
      height={278}
      rx={6}
      fill="#FBA6C7"
      stroke="#14241C"
      strokeWidth={3.4}
    />
    <rect
      x={-76}
      y={-112}
      width={170}
      height={120}
      fill="#FBD40C"
      stroke="#14241C"
      strokeWidth={3}
    />
    <path
      d="M -40 8 L -58 -38 L -28 -22 L -12 -82 L 14 -38 L 38 -60 L 48 4 L 18 -10 L 6 8 Z"
      fill="#FF4A00"
      stroke="#14241C"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
    <path
      d="M -36 8 L -30 -18 L 2 -4 L 18 8 Z"
      fill="#FBD40C"
    />
    <g transform="translate(-72 28)">
      <NoteLines rows={5} width={165} gap={14} seed={2} opacity={0.75} />
    </g>
    <g transform="translate(18 -6) rotate(-12)" opacity={0.6}>
      <NoteLines rows={3} width={85} gap={9} seed={7} opacity={0.7} />
    </g>
  </g>
);

const BagCard: React.FC<{t: number; detail: number}> = ({t, detail}) => (
  <g>
    <rect x={-207} y={-122} width={360} height={232} fill="#F8F4E6" stroke="#14241C" strokeWidth={3} />
    <rect x={-195} y={-132} width={360} height={232} fill="#FF4A00" stroke="#14241C" strokeWidth={3} />
    <rect x={-180} y={-115} width={360} height={230} fill="#FFE000" stroke="#14241C" strokeWidth={3.4} />
    <rect x={-215} y={-115} width={34} height={200} fill="#FF4A00" stroke="#14241C" strokeWidth={3} />
    <rect x={-203} y={-112} width={22} height={186} fill="#F8F4E6" stroke="#14241C" strokeWidth={2.5} />
    <rect x={-90} y={-128} width={270} height={18} fill="#FF4A00" stroke="#14241C" strokeWidth={2.5} />
    <rect x={-90} y={-124} width={270} height={14} fill="#F8F4E6" />
    <g opacity={detail}>
      <g transform="translate(-138 -66)">
        <NoteLines rows={2} width={120} gap={13} seed={4} opacity={0.75} />
      </g>
      <ShopBag size={1} />
      <g transform="translate(-96 -48)">
        <Sparkle4 size={42} fill="#2DB5E6" />
      </g>
      <g transform="translate(66 -76)">
        <Sparkle4 size={26} fill="#2DB5E6" />
      </g>
      <g transform="translate(48 58) rotate(8)">
        <Heart size={0.52} fill="#FF4B3E" strokeWidth={3.5} />
      </g>
    </g>
  </g>
);

const MiniCapsule: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  fill: string;
  rotate?: number;
  appear: number;
  t: number;
  shadow?: boolean;
  children?: React.ReactNode;
}> = ({x, y, w = 60, h = 30, fill, rotate = 0, appear, t, shadow = true, children}) => {
  const s = pop(t, appear, 13, 220);
  if (s <= 0 || t < appear) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      {shadow ? (
        <rect x={-w / 2 + 6} y={-h / 2 + 7} width={w} height={h} fill="#0B2B1E" opacity={0.85} />
      ) : null}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={fill} stroke="#14241C" strokeWidth={2.4} />
      {children}
    </g>
  );
};

const FlatCard: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  rotate: number;
  appear: number;
  t: number;
  explode: number;
  seed: number;
  shadow?: boolean;
  children?: React.ReactNode;
}> = ({x, y, w, h, fill, rotate, appear, t, explode, seed, shadow = true, children}) => {
  const s = pop(t, appear, 13, 200);
  if (s <= 0) return null;
  const ex = Math.max(0, explode);
  const dx = Math.cos(seed * 2.1) * ex * 110 + Math.sin(t * 2 + seed) * 5;
  const dy = Math.sin(seed * 1.7) * ex * 130 - ex * 40;
  const rot = rotate + Math.sin(seed * 3.3) * ex * 42;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${rot}) scale(${s})`}>
      {shadow ? (
        <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} fill="#0B2B1E" opacity={0.8} />
      ) : null}
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        fill={fill}
        stroke="#14241C"
        strokeWidth={3}
      />
      {children}
    </g>
  );
};

export const InviteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // Camera: the pile scrolls upward, then dives in as the notifications take over.
  const fy =
    t < 2.4
      ? lerp(350, 437, easeInOutCubic(clamp01(t / 2.4)))
      : t < 2.9
        ? lerp(437, 540, easeInOutCubic(clamp01((t - 2.4) / 0.5)))
        : t < 3.5
          ? lerp(540, 720, easeInOutCubic(clamp01((t - 2.9) / 0.6)))
          : t < 3.85
            ? 720
            : t < 4.05
              ? lerp(720, 1050, easeInOutCubic(clamp01((t - 3.85) / 0.2)))
              : lerp(1050, 1450, easeOutCubic(clamp01((t - 4.05) / 0.85)));
  const scale =
    t < 2.0
      ? 1
      : t < 2.5
        ? lerp(1, 1.12, easeInOutCubic(clamp01((t - 2.0) / 0.5)))
        : t < 3.0
          ? lerp(1.12, 1, easeInOutCubic(clamp01((t - 2.5) / 0.5)))
          : t < 4.12
            ? 1
            : t < 4.55
              ? lerp(1, 1.5, easeInOutCubic(clamp01((t - 4.12) / 0.43)))
              : lerp(1.5, 2.15, easeOutCubic(clamp01((t - 4.55) / 0.45)));
  const rotation = t < 4.1 ? 0 : lerp(0, 6, easeInOutCubic(clamp01((t - 4.1) / 0.9)));
  const explode = t < 4.35 ? 0 : (t - 4.35) / 1;
  const messageFade = 1 - tween(t, 4.36, 4.52, 0, 1, easeInOutCubic);

  const bubbleOpacity = tween(t, 0, 0.18, 0, 1);
  const orange = pop(t, 0.47, 9, 150);
  const pinkPost = pop(t, 0.83, 11, 160);
  const greenPill = pop(t, 1.48, 9, 160);
  const hashtag = pop(t, 1.62, 10, 180);
  const bagCard = pop(t, 2.0, 10, 180);
  const star = pop(t, 2.37, 9, 200);
  const xBar = pop(t, 2.84, 11, 190);
  const envelope = pop(t, 3.2, 11, 190);
  const blueCard = pop(t, 3.62, 11, 190);

  const barIn = (at: number) => pop(t, at, 12, 230);

  return (
    <AbsoluteFill style={{backgroundColor: C.greenBg, overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <linearGradient id="cyanBubbleGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3ACFF5" />
            <stop offset="55%" stopColor="#89E6B8" />
            <stop offset="100%" stopColor="#C9F57F" />
          </linearGradient>
          <linearGradient id="orangeBubbleGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF5A00" />
            <stop offset="100%" stopColor="#FFB400" />
          </linearGradient>
          <linearGradient id="postTabGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#584BFF" />
            <stop offset="100%" stopColor="#D6C8FF" />
          </linearGradient>
        </defs>

        <DotGrid spacing={46} dot={2.3} color="#00652F" opacity={0.9} />

        <g
          transform={`translate(960 540) rotate(${rotation}) scale(${scale}) translate(${-960} ${-fy})`}
        >
          {/* tiny hand-drawn sparks near the top left */}
          <g opacity={tween(t, 0.55, 0.9, 0, 0.9)}>
            <path d="M 690 170 L 720 148 L 724 178 Z" fill="none" stroke="#0B2B1E" strokeWidth={2.4} />
            <rect x={660} y={220} width={38} height={38} fill="none" stroke="#0B2B1E" strokeWidth={2.4} transform="rotate(-18 679 239)" />
            <circle cx={742} cy={148} r={9} fill="#FFB300" stroke="#0B2B1E" strokeWidth={2} />
            <path d="M 760 270 C 800 246 830 252 840 272" fill="none" stroke="#0B2B1E" strokeWidth={2.2} />
          </g>

          {/* cyan bubble */}
          <g
            transform={`translate(${962 + Math.sin(t * 1.7) * 5} ${140 + Math.sin(t * 2.1) * 8}) rotate(${Math.sin(t * 1.3) * 2})`}
            opacity={bubbleOpacity}
          >
            <g transform="translate(9 11)">
              <path d={cyanBubblePath} fill="#0B2B1E" />
            </g>
            <path
              d={cyanBubblePath}
              fill="url(#cyanBubbleGrad)"
              stroke="#14241C"
              strokeWidth={3.4}
            />
          </g>

          {/* message layer that gets pushed away */}
          <g opacity={messageFade}>
            {/* orange typing bubble */}
            <g
              transform={`translate(${852 + Math.sin(t * 1.4 + 1) * 4} ${385 + Math.sin(t * 1.9 + 0.4) * 6}) rotate(${Math.sin(t * 1.2) * 1.2}) scale(${orange})`}
              opacity={orange > 0 ? 1 : 0}
            >
              <g transform="translate(9 11)">
                <path d={orangeBubblePath} fill="#0B2B1E" />
              </g>
              <path
                d={orangeBubblePath}
                fill="url(#orangeBubbleGrad)"
                stroke="#14241C"
                strokeWidth={3.4}
              />
              {[
                {x: -44, y: -66, w: 68, at: 0.62},
                {x: 36, y: -66, w: 38, at: 0.7},
                {x: 0, y: -34, w: 146, at: 0.78},
                {x: 0, y: 2, w: 258, at: 0.88},
              ].map((b, i) => {
                const s = barIn(b.at);
                return (
                  <g key={i} transform={`translate(${b.x} ${b.y})`}>
                    <g transform="translate(6 6)">
                      <rect x={0} y={0} width={b.w} height={21} fill="#0B2B1E" />
                    </g>
                    <g transform={`scale(${s} 1)`}>
                      <rect
                        x={0}
                        y={0}
                        width={b.w}
                        height={21}
                        fill="#FFF3A2"
                        stroke="#14241C"
                        strokeWidth={2.2}
                      />
                    </g>
                  </g>
                );
              })}
            </g>

            {/* pink post card */}
            <g
              transform={`translate(1155 ${540 + Math.sin(t * 1.2) * 3}) rotate(${-2 + Math.sin(t * 1.1) * 0.8}) scale(${pinkPost})`}
              opacity={pinkPost > 0 ? 1 : 0}
            >
              <PinkPost />
            </g>

            {/* dots */}
            {[0, 1, 2].map((i) => {
              const s = pop(t, 1.4 + i * 0.05, 9, 220);
              return (
                <circle
                  key={i}
                  cx={787 + i * 36}
                  cy={590}
                  r={10 * s}
                  fill="#FF8FA8"
                  stroke="#14241C"
                  strokeWidth={2}
                />
              );
            })}

            {/* green capsule */}
            <g
              transform={`translate(790 ${680 + Math.sin(t * 1.5 + 0.7) * 4}) rotate(${-1.5 + Math.sin(t * 1.3) * 0.6}) scale(${greenPill})`}
              opacity={greenPill > 0 ? 1 : 0}
            >
              <rect x={-120 + 6} y={-55 + 7} width={240} height={110} rx={55} fill="#0B2B1E" />
              <rect
                x={-120}
                y={-55}
                width={240}
                height={110}
                rx={55}
                fill="#68D8A9"
                stroke="#14241C"
                strokeWidth={3.2}
              />
              <g transform="translate(-84 2)">
                <rect x={0} y={0} width={30} height={20} fill="#FFF3A2" stroke="#14241C" strokeWidth={2} />
                <rect x={38} y={0} width={48} height={20} fill="#FFF3A2" stroke="#14241C" strokeWidth={2} />
                <rect x={96} y={0} width={12} height={20} fill="#FFF3A2" stroke="#14241C" strokeWidth={2} />
                <rect x={114} y={0} width={8} height={20} fill="#FFF3A2" stroke="#14241C" strokeWidth={2} />
                <rect x={128} y={0} width={18} height={20} fill="#FFF3A2" stroke="#14241C" strokeWidth={2} />
              </g>
            </g>

            {/* hashtag */}
            <g
              transform={`translate(622 ${650 + Math.sin(t * 1.6 + 1.3) * 5}) rotate(${-5 + Math.sin(t * 1.2) * 1.5}) scale(${hashtag})`}
              opacity={hashtag > 0 ? 1 : 0}
            >
              <Hashtag size={0.95} />
            </g>

            {/* star burst */}
            <g
              transform={`translate(1256 ${680 + Math.sin(t * 1.7 + 0.3) * 4}) scale(${star})`}
              opacity={star > 0 ? 1 : 0}
            >
              <StarBurst
                points={11}
                outer={82}
                inner={33}
                rotation={8 + Math.sin(t * 0.9) * 4}
                shadow="#0B2B1E"
              />
            </g>

            {/* pink X bar */}
            <g
              transform={`translate(800 ${817 + Math.sin(t * 1.4 + 2) * 3}) scale(${xBar})`}
              opacity={xBar > 0 ? 1 : 0}
            >
              <rect x={-220 + 6} y={-29 + 7} width={440} height={58} fill="#0B2B1E" />
              <rect x={-220} y={-29} width={440} height={58} fill="#FBA6C7" stroke="#14241C" strokeWidth={2.8} />
              <g transform="translate(0 2)">
                <XMark size={110} strokeWidth={2.4} color="#4A2038" />
              </g>
            </g>

            {/* tiny typographic scribbles */}
            <g transform="translate(720 760)" opacity={tween(t, 1.9, 2.3, 0, 1)}>
              <NoteLines rows={3} width={150} gap={14} seed={9} opacity={0.65} color="#10251B" />
            </g>
            <g transform="translate(1212 962)" opacity={tween(t, 2.4, 2.8, 0, 0.8)}>
              <path d="M0 0 L26 0 L26 -12 L54 -12 L54 2 L84 2" fill="none" stroke="#0E2A1D" strokeWidth={2.4} />
              <path d="M6 16 L40 16" fill="none" stroke="#0E2A1D" strokeWidth={2.2} />
            </g>
          </g>

          {/* yellow bag card (base survives into the burst) */}
          <g
            transform={`translate(${1080 + explode * 30} ${805 - explode * 70 + Math.sin(t * 1.5) * 4}) rotate(${explode * -8}) scale(${bagCard})`}
            opacity={bagCard > 0 ? 1 : 0}
          >
            <BagCard t={t} detail={messageFade} />
          </g>

          {/* envelope */}
          <g
            transform={`translate(${838 + Math.sin(t * 1.3 + 2) * 4} ${1040 + Math.sin(t * 1.8) * 5 - explode * 80}) rotate(${Math.sin(t) * 1.5 - explode * 18}) scale(${envelope})`}
            opacity={envelope > 0 ? 1 : 0}
          >
            <g transform="translate(7 9)">
              <Envelope w={360} h={112} fill="#0B2B1E" flap="#0B2B1E" stroke="#0B2B1E" />
            </g>
            <Envelope w={360} h={112} />
          </g>

          {/* blue card */}
          <g
            transform={`translate(${1167 + explode * 50} ${1192 - explode * 110 + Math.sin(t * 1.4 + 0.6) * 4}) rotate(${-2 - explode * 16}) scale(${blueCard})`}
            opacity={blueCard > 0 ? 1 : 0}
          >
            <rect x={-178} y={-104} width={365} height={215} fill="#0B2B1E" opacity={0.8} />
            <rect x={-182} y={-108} width={365} height={215} fill="#00A6D6" stroke="#14241C" strokeWidth={3} />
          </g>

          {/* little purple stick + mint heart */}
          <MiniCapsule x={905} y={1190} w={16} h={54} fill="#9D79F0" rotate={3} appear={3.95} t={t} shadow={false} />
          <g
            transform={`translate(940 ${1178 + Math.sin(t * 2) * 3}) scale(${pop(t, 4.0, 9, 220) * 0.26})`}
            opacity={t > 4.0 ? 1 : 0}
          >
            <Heart size={1} fill="#F7F5EA" stroke={"#0B2B1E"} />
          </g>

          {/* cards growing down-screen */}
          <FlatCard x={1300} y={1320} w={210} h={100} fill="#9D79F0" rotate={3} appear={4.06} t={t} explode={explode} seed={3} />
          <FlatCard x={1017} y={1378} w={100} h={195} fill="#F4EA1E" rotate={-2} appear={4.02} t={t} explode={explode} seed={5} />
          <FlatCard x={1298} y={1100} w={190} h={64} fill="#A98BF5" rotate={-6} appear={4.2} t={t} explode={explode} seed={8} />
          <FlatCard
            x={1090}
            y={1315}
            w={150}
            h={250}
            fill="#69DBA0"
            rotate={4}
            appear={4.12}
            t={t}
            explode={explode}
            seed={12}
          />
          <FlatCard x={700} y={1330} w={220} h={180} fill="#FF4B00" rotate={-3} appear={4.14} t={t} explode={explode} seed={18} />
          <FlatCard x={823} y={1370} w={14} h={230} fill="#F8F5E8" rotate={0} appear={4.1} t={t} explode={explode} seed={21} shadow={false} />
          <FlatCard x={800} y={1470} w={200} h={100} fill="#FBA6C7" rotate={-5} appear={4.18} t={t} explode={explode} seed={24} />
          <FlatCard x={1173} y={1460} w={16} h={300} fill="#F6EE9A" rotate={3} appear={4.08} t={t} explode={explode} seed={28} />
          <FlatCard x={1110} y={1560} w={58} h={105} fill="#FF4B00" rotate={8} appear={4.3} t={t} explode={explode} seed={31} />
          <FlatCard x={1440} y={1420} w={140} h={150} fill="#FBA6C7" rotate={8} appear={4.32} t={t} explode={explode} seed={35} />
          <FlatCard x={860} y={1600} w={140} h={60} fill="#69DBA0" rotate={-8} appear={4.32} t={t} explode={explode} seed={38} />

          {/* hearts multiplying */}
          {[
            {x: 1127, y: 862, s: 0.5, at: 3.9, seed: 1},
            {x: 1080, y: 1105, s: 0.72, at: 4.02, seed: 2},
            {x: 1230, y: 1210, s: 0.95, at: 4.15, seed: 4},
            {x: 1080, y: 1385, s: 1.35, at: 4.28, seed: 6},
            {x: 760, y: 1500, s: 0.55, at: 4.34, seed: 7},
            {x: 1290, y: 1540, s: 0.8, at: 4.4, seed: 9},
            {x: 900, y: 1700, s: 0.9, at: 4.44, seed: 11},
          ].map((h, i) => {
            const s = pop(t, h.at, 9, 205);
            const grow = 1 + Math.max(0, t - 4.4) * 0.9;
            return (
              <g
                key={i}
                transform={`translate(${h.x + Math.sin(t * 1.6 + i) * 6} ${h.y - explode * (60 + i * 14)}) rotate(${Math.sin(t * 1.3 + i * 0.7) * 6}) scale(${s * h.s * grow})`}
                opacity={t > h.at ? 1 : 0}
              >
                <Heart size={1} fill="#FF4B3E" shadow="#0B2B1E" />
              </g>
            );
          })}

          {/* extra doodles drifting around */}
          <g opacity={tween(t, 4.25, 4.5, 0, 1)}>
            <g transform={`translate(${735 + explode * -40} ${1170 - explode * 40}) rotate(-8)`}>
              <rect x={-20} y={-22} width={40} height={44} fill="none" stroke="#0E2A1D" strokeWidth={2.2} />
            </g>
            <g transform={`translate(${1370 + explode * 80} ${1200 - explode * 70}) rotate(12)`}>
              <path d="M 0 0 L 60 -20 L 70 10 Z" fill="#0E2A1D" />
            </g>
            <circle cx={1480 + explode * 50} cy={1010 - explode * 90} r={10} fill="#FFB300" stroke="#0E2A1D" strokeWidth={2} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
