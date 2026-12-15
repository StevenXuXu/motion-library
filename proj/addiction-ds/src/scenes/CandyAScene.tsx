import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  BlackLeaf,
  BlackMirrorStar,
  BlackStar,
  CapsuleCharacter,
  CloudCharacter,
  GreenBlobGuy,
  HashBlock,
  OrangeSunCharacter,
  Pill,
  PurpleCloudGuy,
  RoundOrangeFace,
  Sparkle,
  Sphere,
  Starburst,
  TinyHead,
} from '../components/CandyArt';
import {clamp, easeInOut, easeOut} from '../lib/anim';

/* ------------------------------------------------------------------ */
/*  Inside each of the four candy neighbourhoods                       */
/* ------------------------------------------------------------------ */

const Zone0: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 2.4) * 10;
  const bob2 = Math.sin(t * 2 + 1.3) * 12;
  return (
    <g>
      {/* huge gradient planet */}
      <g transform={`translate(0 ${bob * 0.6})`}>
        <Sphere id="a0-green" cx={315} cy={515} r={392} a="#8cf0c2" b="#752fc9" />
      </g>
      <g transform={`translate(0 ${bob2})`}>
        <Sphere id="a0-orange" cx={435} cy={1005} r={300} a="#ffd66b" b="#f07800" />
      </g>
      <BlackStar x={1135} y={205} size={138} rotation={8} />
      <g transform={`translate(0 ${bob * 0.8})`}>
        <CloudCharacter
          idPrefix="a0-cloud"
          x={1475}
          y={130}
          scale={0.5}
          color="#c58ff5"
          shadowColor="#9352d6"
          eyes={0}
          rotation={9}
        />
      </g>
      <g transform={`translate(0 ${bob2 * 0.5})`}>
        <Sphere id="a0-blue" cx={1715} cy={608} r={304} a="#356bff" b="#031c98" />
        {/* green arm curling over the blue planet */}
        <Pill cx={1728} cy={778} w={290} h={118} rotation={-34} color="#4edc8b" />
        <Pill cx={1810} cy={672} w={72} h={72} rotation={0} color="#60e5a3" />
      </g>
      {/* flower-cloud at bottom right */}
      <g transform={`translate(0 ${Math.sin(t * 2.2 + 2) * 8})`}>
        <CloudCharacter
          idPrefix="a0-cream"
          x={1665}
          y={860}
          scale={0.58}
          color="#f6ead1"
          shadowColor="#e7c7c7"
          eyes={0}
          rotation={-4}
        />
      </g>
      {/* orange halo behind the hash character */}
      <Sphere id="a0-tiny" cx={1090} cy={488} r={100} a="#ffcb66" b="#ff7b4c" />
      <g transform={`rotate(${Math.sin(t * 1.8) * 2.5} 1060 405)`}>
        <HashBlock x={1058} y={390} size={218} color="#f2e847" rotation={-9} eyes />
      </g>
      <TinyHead x={1020} y={562} scale={0.62} color="#ff5b84" rotation={-7} />
      <Pill cx={1224} cy={640} w={160} h={68} rotation={-30} color="#f3ee75" />
      <Pill cx={1302} cy={680} w={82} h={62} rotation={20} color="#f6a7d4" />
      <path
        d="M 1110 686 C 1092 664 1100 640 1122 634 C 1140 628 1156 638 1162 654 C 1170 638 1188 630 1206 638 C 1226 646 1232 670 1212 690 L 1162 724 Z"
        fill="#0b080e"
      />
      {/* tiny candies */}
      <Sparkle x={858} y={748} size={28} color="#fff4d7" rotate={18} />
      <Sparkle x={1258} y={302} size={22} color="#fff4d7" />
      <Sparkle x={1530} y={430} size={34} color="#fff4d7" rotate={20} />
      <Sparkle x={672} y={326} size={20} color="#ffe88e" />
      <Pill cx={1468} cy={476} w={48} h={24} rotation={25} color="#111" shadow={false} />
      <Pill cx={1362} cy={612} w={56} h={28} rotation={-16} color="#0d0b13" shadow={false} />
      <Pill cx={1520} cy={780} w={54} h={24} rotation={40} color="#0d0b13" shadow={false} />
      <RoundOrangeFace
        idPrefix="a0-littleface"
        x={1156}
        y={755}
        scale={0.24}
        colorA="#ffd547"
        colorB="#ff8d35"
      />
      <circle cx={1210} cy={850} r={24} fill="#f7d74e" stroke="#1a0c1c" strokeWidth={4} />
      <circle cx={1396} cy={520} r={18} fill="#f7d74e" stroke="#1a0c1c" strokeWidth={4} />
      {/* small yellow rings */}
      <circle cx={975} cy={790} r={33} fill="none" stroke="#f1d83c" strokeWidth={12} />
    </g>
  );
};

const Zone1: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 2.9) * 9;
  return (
    <g>
      {/* sparse staging area between neighbourhoods */}
      <g transform="rotate(-12 60 520)">
        <rect x={-70} y={470} width={246} height={160} fill="#f3e947" stroke="#1a0c1c" strokeWidth={5} />
      </g>
      <g transform="rotate(4 170 360)">
        <rect x={74} y={168} width={136} height={408} fill="#18ab70" stroke="#1a0c1c" strokeWidth={6} />
      </g>
      <path d="M -40 650 L 218 632 M 60 706 L 298 676" stroke="#a83cd3" strokeWidth={8} />
      <path d="M 264 110 L 300 162 L 336 116 L 374 162" fill="none" stroke="#1b0c1d" strokeWidth={4} />
      <TinyHead x={208} y={468} scale={0.58} color="#ff4969" rotation={16} />
      <g transform={`translate(0 ${Math.sin(t * 2.5 + 1) * 10})`}>
        <Sparkle x={150} y={730} size={25} color="#fff2b4" />
        <Sparkle x={1520} y={300} size={22} color="#fff4d7" />
      </g>
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 1.8) * 1.2} 1110 610)`}>
        <CapsuleCharacter x={430} y={40} scale={0.9} />
      </g>
      {/* small bits around the capsule */}
      <g transform="rotate(28 1640 690)">
        <rect x={1580} y={640} width={125} height={130} fill="#f6ec9d" stroke="#1b0c1c" strokeWidth={5} />
      </g>
      <circle cx={1650} cy={394} r={25} fill="#f1d736" stroke="#1b0c1c" strokeWidth={4} />
      <circle cx={1440} cy={840} r={15} fill="#ff9cd2" stroke="#1b0c1c" strokeWidth={3} />
      <path d="M 300 760 L 450 744 L 442 792 L 292 806 Z" fill="#f4e952" stroke="#1b0c1c" strokeWidth={4} />
    </g>
  );
};

const Zone2: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 2.6 + 0.6) * 9;
  return (
    <g>
      {/* black cloud that starts the orange-sun tableau */}
      <g transform={`translate(0 ${bob})`}>
        <BlackLeaf x={150} y={150} scale={1.35} rotation={-12} />
        <BlackLeaf x={1640} y={1080} scale={1.3} rotation={32} />
      </g>
      <g transform={`translate(0 ${Math.sin(t * 2.3) * 8})`}>
        <Sphere id="a2-blue" cx={178} cy={760} r={250} a="#87eaf3" b="#0a5ad8" />
      </g>
      <Pill cx={182} cy={462} w={168} h={120} rotation={-18} color="#06867d" />
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 1.7) * 1.3} 650 560)`}>
        <OrangeSunCharacter x={650} y={548} scale={0.9} />
        {/* thin black arm / leaf to the right */}
        <path d="M 1020 300 C 1138 322 1210 420 1234 558" fill="none" stroke="#07050a" strokeWidth={34} strokeLinecap="round" />
        <path d="M 980 780 C 1050 790 1100 830 1120 882" fill="none" stroke="#07050a" strokeWidth={25} strokeLinecap="round" />
      </g>
      {/* disc of the sun behind anything dragged in from the sides */}
      <g transform={`translate(0 ${Math.sin(t * 2.2 + 1) * 7})`}>
        <Sphere id="a2-pink" cx={1560} cy={294} r={180} a="#ffd3e2" b="#ff8bbb" />
        <CloudCharacter
          idPrefix="a2-cloud"
          x={1455}
          y={548}
          scale={0.67}
          color="#cb8ef5"
          shadowColor="#9653d9"
          eyes={3}
          rotation={-8}
        />
        <CloudCharacter
          idPrefix="a2-cream"
          x={1582}
          y={846}
          scale={0.55}
          color="#f4e9d2"
          shadowColor="#dfc5c6"
          eyes={0}
          rotation={8}
        />
      </g>
      {/* striped candy stick */}
      <g transform="rotate(-27 1210 706)">
        <rect x={1140} y={466} width={130} height={430} rx={60} fill="#f7ee99" stroke="#1b0c1c" strokeWidth={6} />
        <rect x={1140} y={512} width={130} height={70} fill="#ff9dcc" />
        <rect x={1140} y={628} width={130} height={70} fill="#0eb8ce" />
        <rect x={1140} y={744} width={130} height={68} fill="#55e177" />
        <path d="M 1160 468 L 1184 700" stroke="#fff" strokeWidth={18} opacity={0.22} />
      </g>
      <TinyHead x={1135} y={248} scale={0.64} color="#ff4f1a" rotation={12} />
      <HashBlock x={910} y={742} size={152} color="#95e94a" rotation={-20} eyes={false} />
      <Sparkle x={1078} y={286} size={26} color="#fff6d6" />
      <Sparkle x={1252} y={808} size={22} color="#fff3c8" />
      <Sparkle x={286} y={666} size={22} color="#fff3c8" />
      <Pill cx={794} cy={302} w={86} h={40} rotation={12} color="#ff7d4a" />
      <Pill cx={1020} cy={660} w={56} h={28} rotation={-28} color="#0b0910" shadow={false} />
      <Pill cx={1450} cy={742} w={54} h={28} rotation={32} color="#0b0910" shadow={false} />
    </g>
  );
};

const Zone3: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 2.5 + 1.4) * 9;
  return (
    <g>
      {/* black leaves rolling up from the bottom */}
      <g transform={`translate(0 ${bob * 0.8})`}>
        <BlackLeaf x={80} y={1020} scale={1.65} rotation={8} />
        <BlackLeaf x={1420} y={980} scale={1.45} rotation={-12} />
        <BlackLeaf x={420} y={1180} scale={1.2} rotation={18} />
      </g>
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 2) * 1.5} 740 520)`}>
        <GreenBlobGuy x={742} y={498} scale={1.1} />
      </g>
      <g transform={`translate(0 ${Math.sin(t * 2.7 + 0.2) * 10}) rotate(${Math.sin(t * 1.5) * 2} 1280 440)`}>
        <PurpleCloudGuy x={1300} y={420} scale={0.9} />
      </g>
      <RoundOrangeFace idPrefix="a3-orange" x={852} y={906} scale={0.62} rotation={8} />
      <g transform={`translate(0 ${Math.sin(t * 2.2 + 1) * 8})`}>
        <Sphere id="a3-teal" cx={1430} cy={806} r={214} a="#7df1b4" b="#0eb693" />
        <g fill="#f7f2df" stroke="#1b0c19" strokeWidth={5}>
          <circle cx={1375} cy={742} r={13} />
          <circle cx={1440} cy={784} r={13} />
          <circle cx={1495} cy={742} r={13} />
        </g>
      </g>
      <BlackMirrorStar x={336} y={424} size={140} />
      <TinyHead x={652} y={252} scale={0.7} color="#ff4c1b" rotation={-12} />
      <Pill cx={1090} cy={292} w={150} h={80} rotation={-14} color="#f5eb92" />
      <circle cx={1180} cy={300} r={42} fill="#f4e9c9" stroke="#1b0c1b" strokeWidth={4} />
      <Pill cx={1030} cy={820} w={230} h={80} rotation={26} color="#0eb5c9" />
      <Sparkle x={530} y={266} size={26} color="#fff5d9" />
      <Sparkle x={1150} y={640} size={20} color="#fff5d9" />
      <Sparkle x={1620} y={374} size={24} color="#fff5d9" />
      <circle cx={950} cy={196} r={24} fill="#f5eb6a" stroke="#1b0c1c" strokeWidth={4} />
      <path d="M 1166 400 l 26 22 -22 28 32 8" fill="none" stroke="#1a0b1c" strokeWidth={5} />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */

/**
 * 28.67 – 31.75s
 * The tunnel bursts into a sideways-pop-art candy universe: gradient planets,
 * a # block, an enormous capsule with white goggles, an orange sun with a
 * # tooth, a green blob and its purple cloud friend.
 */
export const CandyAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const camX = interpolate(
    t,
    [0, 0.3, 0.86, 1.03, 1.7, 1.93, 2.4, 2.62, 3.15],
    [960, 960, 960, 2880, 2880, 4800, 4800, 6720, 6720],
    {...clamp, easing: easeInOut},
  );
  const zoom = interpolate(
    t,
    [0, 0.3, 0.9, 1.03, 1.72, 1.95, 2.42, 2.64, 3.15],
    [1.02, 1.04, 1.04, 1.1, 1.12, 1.02, 1.06, 1.03, 1.12],
    {...clamp, easing: easeInOut},
  );
  const driftX = Math.sin(t * 1.8) * 8;
  const driftY = Math.sin(t * 2.3) * 6;
  const camY = 540 + driftY;

  const viewX = camX - 960 / zoom + driftX;
  const viewY = camY - 540 / zoom;
  const viewW = 1920 / zoom;
  const viewH = 1080 / zoom;

  // Tunnel-burst overlay at the very start.
  const burst = interpolate(t, [0, 0.12, 0.2], [1, 1, 0], clamp);
  const burstScale = interpolate(t, [0, 0.38], [1.15, 0.92], {...clamp, easing: easeOut});

  return (
    <AbsoluteFill style={{backgroundColor: '#ff49ce', overflow: 'hidden'}}>
      <svg
        width={1920}
        height={1080}
        viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
        preserveAspectRatio="xMidYMid slice"
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <linearGradient id="candyA-base" x1="0" y1="0" x2="0.25" y2="1">
            <stop offset="0" stopColor="#ff15d1" />
            <stop offset="0.45" stopColor="#ff4ece" />
            <stop offset="1" stopColor="#ff8ed3" />
          </linearGradient>
          <radialGradient id="candyA-light">
            <stop offset="0" stopColor="#ffa9d8" stopOpacity={0.96} />
            <stop offset="0.62" stopColor="#ff90d0" stopOpacity={0.72} />
            <stop offset="1" stopColor="#ff8acf" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="candyA-hot">
            <stop offset="0" stopColor="#ff06d6" stopOpacity={0.92} />
            <stop offset="0.55" stopColor="#ff1ed6" stopOpacity={0.62} />
            <stop offset="1" stopColor="#ff45d2" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={-200} y={-200} width={8200} height={1500} fill="url(#candyA-base)" />
        {/* neighbourhood glows (no hard seams) */}
        <ellipse cx={2880} cy={510} rx={1350} ry={860} fill="url(#candyA-light)" />
        <ellipse cx={4930} cy={560} rx={1250} ry={780} fill="url(#candyA-hot)" />
        <ellipse cx={6720} cy={500} rx={1300} ry={800} fill="url(#candyA-light)" />
        <ellipse cx={960} cy={540} rx={1200} ry={780} fill="url(#candyA-light)" opacity={0.3} />

        <g transform="translate(0 0)">
          <Zone0 t={t} />
        </g>
        <g transform="translate(1920 0)">
          <Zone1 t={t} />
        </g>
        <g transform="translate(3840 0)">
          <Zone2 t={t} />
        </g>
        <g transform="translate(5760 0)">
          <Zone3 t={t} />
        </g>

        {/* extra small decals scattered across the seams */}
        <g>
          {[
            {x: 760, y: 770, r: 30, c: '#f6ec5f'},
            {x: 1850, y: 250, r: 22, c: '#f8f0dc'},
            {x: 3920, y: 186, r: 28, c: '#f3e551'},
            {x: 5580, y: 380, r: 34, c: '#fff4dd'},
            {x: 5810, y: 660, r: 22, c: '#0e0a13'},
            {x: 7490, y: 320, r: 26, c: '#f6ea62'},
          ].map((dot, i) => (
            <circle key={i} cx={dot.x} cy={dot.y} r={dot.r} fill={dot.c} stroke="#1a0b1d" strokeWidth={4} />
          ))}
          <g transform="rotate(-18 1680 300)">
            <rect x={1560} y={280} width={240} height={42} fill="#f6ec54" stroke="#1b0c1c" strokeWidth={4} opacity={0.85} />
          </g>
        </g>
      </svg>

      {/* radial speed burst from the tunnel */}
      {burst > 0.01 ? (
        <AbsoluteFill style={{opacity: burst, overflow: 'hidden', pointerEvents: 'none'}}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{position: 'absolute', inset: 0, transform: `scale(${burstScale})`, transformOrigin: '86% 28%'}}
          >
            <rect width={1920} height={1080} fill="#ff20d4" />
            {[
              {a: 2.55, w: 0.2, c: '#ffe83f'},
              {a: 2.8, w: 0.24, c: '#16d2d5'},
              {a: 3.05, w: 0.22, c: '#55e26d'},
              {a: 3.27, w: 0.18, c: '#ffe83f'},
              {a: 3.48, w: 0.26, c: '#a752f2'},
              {a: 3.7, w: 0.16, c: '#ff8dcd'},
              {a: 3.88, w: 0.14, c: '#0cb8ce'},
            ].map((ray, i) => {
              const x0 = 2070;
              const y0 = 330;
              const p1 = `${x0 + Math.cos(ray.a - ray.w) * 2800} ${y0 + Math.sin(ray.a - ray.w) * 2800}`;
              const p2 = `${x0 + Math.cos(ray.a + ray.w) * 2800} ${y0 + Math.sin(ray.a + ray.w) * 2800}`;
              return <polygon key={i} points={`${x0},${y0} ${p1} ${p2}`} fill={ray.c} />;
            })}
            <Sphere id="burst-orange" cx={430} cy={330} r={300} a="#ff9f31" b="#e62312" />
            <Starburst cx={420} cy={300} rx={520} color="#ff1b48" points={9} inner={0.6} shadow={false} stroke="none" />
            <Sphere id="burst-orange2" cx={450} cy={300} r={250} a="#ffc441" b="#ed3b16" />
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
