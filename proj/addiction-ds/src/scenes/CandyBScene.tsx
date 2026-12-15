import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  BlackLeaf,
  CloudCharacter,
  RoundOrangeFace,
  Sparkle,
  Sphere,
  Starburst,
  TinyHead,
} from '../components/CandyArt';
import {clamp, easeInOut, easeOut} from '../lib/anim';

/* ------------------------------------------------------------------ */
/*  B0 — orange / teal paper-fold world                                */
/* ------------------------------------------------------------------ */

const ZoneB0: React.FC<{t: number}> = ({t}) => {
  const wobble = Math.sin(t * 3.1) * 1.4;
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#0fa99d" />
      <path d="M 0 0 H 1080 C 900 298 885 692 1136 1080 H 0 Z" fill="#ff4b13" />
      <path d="M 960 0 H 1260 C 1090 300 1080 640 1210 880 L 1080 1080 C 880 720 890 300 960 0 Z" fill="#079f8f" opacity={0.45} />
      <BlackLeaf x={1730} y={160} scale={1.85} rotation={-8} />
      <BlackLeaf x={130} y={1040} scale={1.65} rotation={12} />
      <BlackLeaf x={850} y={1170} scale={1.1} rotation={-14} />
      <g transform={`rotate(${wobble} 960 540)`}>
        {/* egg with a little blue face */}
        <g transform={`translate(0 ${Math.sin(t * 3) * 7})`}>
          <Sphere id="b0-egg" cx={674} cy={282} r={165} a="#ffe26a" b="#ffc218" />
          <g transform="rotate(-18 674 282)">
            <ellipse cx={632} cy={274} rx={22} ry={15} fill="#12aebd" />
            <ellipse cx={720} cy={248} rx={20} ry={14} fill="#0fa6ba" />
            <path d="M 676 300 Q 700 286 722 298" fill="none" stroke="#1a1210" strokeWidth={5} />
          </g>
        </g>
        {/* pink envelope on the left */}
        <g transform="rotate(-9 140 370)">
          <rect x={26} y={302} width={252} height={150} fill="#ffa1cc" stroke="#1c0c18" strokeWidth={5} />
          <path d="M 26 302 L 152 388 L 278 302" fill="none" stroke="#2a1725" strokeWidth={4} />
          <path d="M 26 452 L 112 382 M 278 452 L 194 382" fill="none" stroke="#2a1725" strokeWidth={3} opacity={0.6} />
        </g>
        {/* folded-paper explosion */}
        <g>
          <polygon points="738,304 1140,438 1116,832 676,658" fill="#f5eedf" stroke="#1c0c17" strokeWidth={6} />
          <polygon points="1140,438 1348,660 1116,832" fill="#f6f0e2" stroke="#1c0c17" strokeWidth={6} />
          <polygon points="1140,438 1146,566 1010,704 738,304" fill="#f1e8d5" opacity={0.6} />
          <polyline points="1140,438 1116,632 1348,660" fill="none" stroke="#1c0c17" strokeWidth={2.6} opacity={0.65} />
          <polyline points="738,304 882,494 676,658" fill="none" stroke="#1c0c17" strokeWidth={2.6} opacity={0.65} />
          <polygon points="739,304 1140,438 1116,832 676,658" fill="none" stroke="#fff" strokeWidth={3} opacity={0.35} />
        </g>
        {/* pink window on the folded paper */}
        <g transform="rotate(8 940 500)">
          <rect x={802} y={370} width={278} height={270} fill="#f264d9" stroke="#1c0c17" strokeWidth={7} />
          <rect x={802} y={370} width={278} height={270} fill="none" stroke="#ffb1f1" strokeWidth={3} opacity={0.4} />
          <Starburst cx={940} cy={474} rx={130} ry={118} color="#9d51ef" points={12} inner={0.44} rotation={14} shadow={false} stroke="#1c0c17" strokeWidth={6} />
          <circle cx={930} cy={566} r={29} fill="#ffd539" stroke="#1b0b16" strokeWidth={5} />
          <circle cx={850} cy={598} r={18} fill="#100a12" />
          <path d="M 842 356 L 829 300 M 1018 345 L 1044 292" stroke="#1c0c17" strokeWidth={10} strokeLinecap="round" />
        </g>
        {/* needles */}
        <polygon points="544,618 692,546 690,626" fill="#56dd79" stroke="#1a0c1a" strokeWidth={5} />
        <polygon points="1178,606 1668,498 1500,660" fill="#f9f1df" stroke="#1a0c1a" strokeWidth={4} />
        <g transform="rotate(27 1535 750)">
          <rect x={1455} y={694} width={160} height={110} rx={30} fill="#ff4a22" stroke="#1a0b16" strokeWidth={5} />
          <circle cx={1500} cy={742} r={18} fill="#f7f0df" stroke="#1a0b16" strokeWidth={3} />
          <circle cx={1564} cy={738} r={18} fill="#f7f0df" stroke="#1a0b16" strokeWidth={3} />
          <path d="M 1486 786 Q 1548 812 1610 778" fill="none" stroke="#f5eddc" strokeWidth={7} />
        </g>
        <TinyHead x={1288} y={752} scale={0.44} color="#f0572c" rotation={-18} />
        <path d="M 1268 706 L 1322 690 L 1364 716" fill="none" stroke="#f8f3e4" strokeWidth={6} strokeLinecap="round" />
        <Sparkle x={1584} y={474} size={22} color="#f6efdd" />
        <Sparkle x={1164} y={268} size={17} color="#f6efdd" />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/*  B1 — pink whale / notification "1"                                 */
/* ------------------------------------------------------------------ */

const PinkWhale: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="b1-whale-body" x1="0.1" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#ffd2d8" />
        <stop offset="0.42" stopColor="#ff9cbd" />
        <stop offset="1" stopColor="#ff6fa8" />
      </linearGradient>
    </defs>
    {/* black base and little feet */}
    <path d="M -280 96 C -334 256 -170 362 32 344 C 212 336 330 246 328 104 Z" fill="#08070b" />
    <rect x={-206} y={286} width={92} height={78} rx={16} fill="#171019" />
    <rect x={102} y={292} width={92} height={78} rx={16} fill="#171019" />
    {/* tail / ear on the right */}
    <path d="M 270 44 C 356 34 414 94 418 170 C 352 192 288 152 254 104 Z" fill="#ff80af" stroke="#1b0c18" strokeWidth={6} />
    {/* body */}
    <path
      d="M -300 24 C -338 -92 -254 -188 -128 -186 C -86 -272 82 -278 144 -184 C 268 -190 346 -92 320 24 C 306 132 202 202 72 198 L -78 202 C -208 216 -282 128 -300 24 Z"
      fill="url(#b1-whale-body)"
      stroke="#1c0c18"
      strokeWidth={8}
    />
    <path d="M -220 -92 C -170 -168 -62 -184 16 -148" fill="none" stroke="#fff" strokeWidth={14} opacity={0.26} strokeLinecap="round" />
    <path d="M -270 70 C -190 130 -18 142 90 124" fill="none" stroke="#d94f83" strokeWidth={4} opacity={0.3} />
    {/* red spectacle loops on top */}
    <g transform="translate(14 -250)">
      <ellipse cx={-56} cy={0} rx={64} ry={42} fill="#f8f0dd" stroke="#ff4a19" strokeWidth={17} />
      <ellipse cx={68} cy={0} rx={64} ry={42} fill="#f8f0dd" stroke="#ff4a19" strokeWidth={17} />
      <path d="M 4 -4 H 8" stroke="#ff4a19" strokeWidth={16} strokeLinecap="round" />
      <path d="M -96 -10 C -138 -34 -174 -34 -207 -10" fill="none" stroke="#ff4a19" strokeWidth={14} strokeLinecap="round" />
    </g>
    {/* white label square */}
    <g transform="rotate(-2 -28 -44)">
      <rect x={-162} y={-152} width={274} height={230} fill="#f7efdb" stroke="#1b0c17" strokeWidth={7} />
      <path d="M 112 -152 L 68 -152 L 112 -106 Z" fill="#ffc1ca" stroke="#1b0c17" strokeWidth={5} />
      <rect x={-102} y={-108} width={150} height={18} fill="#d7a9c7" opacity={0.5} />
    </g>
  </g>
);

const ZoneB1: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 3.2) * 8;
  const oneOpacity = interpolate(t, [0.68, 0.7, 0.75, 0.82], [0, 1, 1, 0], clamp);
  const oneScale = interpolate(t, [0.69, 0.82], [1.12, 0.86], clamp);
  return (
    <g>
      <defs>
        <linearGradient id="b1-bg" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#ffc228" />
          <stop offset="0.55" stopColor="#ff8110" />
          <stop offset="1" stopColor="#ff4e0b" />
        </linearGradient>
        <radialGradient id="b1-sun" cx="0.38" cy="0.3" r="0.82">
          <stop offset="0" stopColor="#fff07a" />
          <stop offset="0.48" stopColor="#ffd22e" />
          <stop offset="1" stopColor="#ff9500" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#b1-bg)" />
      <path d="M 1040 0 H 1920 V 654 C 1640 532 1360 252 1450 0 Z" fill="#0b9e61" />
      <path d="M 1030 1080 H 1920 V 640 C 1640 752 1320 918 1030 1080 Z" fill="#0797c6" />
      {/* huge yellow-orange planet */}
      <circle cx={386} cy={338} r={584} fill="url(#b1-sun)" stroke="#1b0b12" strokeWidth={8} />
      <path d="M 8 356 C 128 170 300 72 524 32" fill="none" stroke="#fff4a0" strokeWidth={18} opacity={0.25} strokeLinecap="round" />
      {/* dotted pill on the giant sun */}
      <g transform="rotate(-23 336 242)">
        <rect x={216} y={206} width={250} height={76} rx={38} fill="none" stroke="#ff7c3e" strokeWidth={6} strokeDasharray="4 15" strokeLinecap="round" />
      </g>
      <BlackLeaf x={166} y={1014} scale={1.52} rotation={12} />
      <BlackLeaf x={1020} y={1080} scale={1.05} rotation={-16} />
      {/* purple blob */}
      <g transform={`translate(0 ${Math.sin(t * 2.7 + 0.8) * 7})`}>
        <CloudCharacter idPrefix="b1-purple" x={382} y={812} scale={0.74} color="#c08af4" shadowColor="#8e51d4" eyes={3} rotation={-8} />
      </g>
      {/* pink whale */}
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 2.1) * 1.6} 900 700)`}>
        <g transform="translate(880 666) scale(1.09)">
          <PinkWhale />
        </g>
      </g>
      {/* teal cloud monster on the right */}
      <g transform={`translate(0 ${Math.sin(t * 2.3 + 1) * 8})`}>
        <CloudCharacter idPrefix="b1-cyan" x={1552} y={720} scale={0.94} color="#2bc7e2" shadowColor="#0a84b4" eyes={2} rotation={9} />
        <path d="M 1728 660 C 1816 604 1888 660 1878 758" fill="none" stroke="#1b0c18" strokeWidth={26} strokeLinecap="round" />
        <polygon points="1740,790 1846,756 1834,864" fill="#f5ec64" stroke="#1b0c18" strokeWidth={6} />
      </g>
      <TinyHead x={1520} y={276} scale={0.64} color="#ff4d1a" rotation={-10} />
      {/* notification 9 blocks */}
      <g transform="rotate(18 1712 430)">
        <rect x={1676} y={380} width={104} height={104} rx={12} fill="#f7f1de" stroke="#1b0c18" strokeWidth={5} />
        <text x={1728} y={466} textAnchor="middle" fontSize={98} fontFamily="'Arial Black', sans-serif" fill="#131015">9</text>
      </g>
      <g transform="rotate(8 1624 534)">
        <rect x={1578} y={488} width={92} height={92} rx={12} fill="#f7f1de" stroke="#1b0c18" strokeWidth={5} />
        <text x={1624} y={562} textAnchor="middle" fontSize={86} fontFamily="'Arial Black', sans-serif" fill="#131015">9</text>
      </g>
      <g transform="rotate(12 1724 654)">
        <rect x={1682} y={612} width={88} height={102} rx={12} fill="#f7f1de" stroke="#1b0c18" strokeWidth={5} />
        <text x={1726} y={690} textAnchor="middle" fontSize={92} fontFamily="'Arial Black', sans-serif" fill="#131015">9</text>
      </g>
      <circle cx={1048} cy={310} r={24} fill="#f45a94" stroke="#1b0c18" strokeWidth={4} />
      <Sparkle x={1228} y={416} size={22} color="#fff6de" />
      <Sparkle x={678} y={730} size={17} color="#fff6de" />
      <Pill x={1482} y={522} width={70} height={38} color="#1a0d18" />
      {/* notification “1” that snaps into the whale */}
      {oneOpacity > 0.01 ? (
        <g style={{opacity: oneOpacity}} transform={`translate(960 610) scale(${oneScale})`}>
          <defs>
            <radialGradient id="b1-one" cx="0.35" cy="0.25" r="0.82">
              <stop offset="0" stopColor="#ffd9df" />
              <stop offset="0.55" stopColor="#ffa1be" />
              <stop offset="1" stopColor="#ff6ba7" />
            </radialGradient>
          </defs>
          <circle cx={10} cy={18} r={370} fill="#1b0715" opacity={0.25} />
          <circle r={370} fill="url(#b1-one)" stroke="#1b0c17" strokeWidth={8} />
          <rect x={-64} y={-126} width={146} height={272} fill="#f9f1dd" stroke="#1b0c17" strokeWidth={8} />
          <path d="M -46 -126 L 14 -126 L 14 -66 Z" fill="#ffc3cd" stroke="#1b0c17" strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

const Pill: React.FC<{x: number; y: number; width: number; height: number; color: string}> = ({
  x,
  y,
  width,
  height,
  color,
}) => <rect x={x - width / 2} y={y - height / 2} width={width} height={height} rx={height / 2} fill={color} stroke="#1a0b17" strokeWidth={4} />;

/* ------------------------------------------------------------------ */
/*  B2 — diagonal 99999+ capsule                                       */
/* ------------------------------------------------------------------ */

const ZoneB2: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 3.3) * 7;
  return (
    <g>
      <defs>
        <linearGradient id="b2-bg" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffd642" />
          <stop offset="0.5" stopColor="#ffb21a" />
          <stop offset="1" stopColor="#ff7f00" />
        </linearGradient>
        <linearGradient id="b2-capsule" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff93a8" />
          <stop offset="0.45" stopColor="#ff5e86" />
          <stop offset="1" stopColor="#ff3b2e" />
        </linearGradient>
        <radialGradient id="b2-orb" cx="0.34" cy="0.27" r="0.82">
          <stop offset="0" stopColor="#ffd7e2" />
          <stop offset="0.58" stopColor="#ff6b99" />
          <stop offset="1" stopColor="#ff2e2e" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#b2-bg)" />
      <path d="M 1120 0 H 1920 V 1080 H 1320 C 1160 760 1128 344 1370 0 Z" fill="#0aa06d" />
      <BlackLeaf x={1160} y={290} scale={1.25} rotation={-16} />
      <BlackLeaf x={100} y={1010} scale={1.7} rotation={14} />
      <Sphere id="b2-orb-pink" cx={1760} cy={142} r={174} a="#ffd4e3" b="#ff77b1" />
      <path d="M -120 520 C 80 590 110 780 -40 900 L 340 1080 L -120 1080 Z" fill="#07050a" />
      {/* bright pieces under the capsule */}
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 2.2) * 1.6} 950 560)`}>
        <g transform="translate(930 566) rotate(-58)">
          <rect x={-548} y={-120} width={1096} height={344} rx={172} fill="#16070d" opacity={0.35} transform="translate(24 28)" />
          <rect x={-548} y={-148} width={1096} height={330} rx={165} fill="url(#b2-capsule)" stroke="#1b0b12" strokeWidth={8} />
          <rect x={-440} y={-112} width={880} height={34} rx={17} fill="#ffc1c3" opacity={0.4} />
          <text
            x={0}
            y={64}
            textAnchor="middle"
            fontSize={198}
            fontFamily="'Arial Black', 'Helvetica Neue', Helvetica, sans-serif"
            fontWeight={900}
            fill="#fbf2dd"
            stroke="#1a0c13"
            strokeWidth={8}
            paintOrder="stroke"
            letterSpacing={-4}
          >
            99999+
          </text>
          <text
            x={0}
            y={64}
            textAnchor="middle"
            fontSize={198}
            fontFamily="'Arial Black', 'Helvetica Neue', Helvetica, sans-serif"
            fontWeight={900}
            fill="#fbf2dd"
            letterSpacing={-4}
          >
            99999+
          </text>
        </g>
      </g>
      <Sparkle x={1448} y={880} size={28} color="#fff5d7" />
      <Sparkle x={290} y={276} size={22} color="#fff5d7" />
      <circle cx={1638} cy={914} r={32} fill="#ffd13b" stroke="#1b0b15" strokeWidth={4} />
      <circle cx={306} cy={738} r={46} fill="#ffcc3e" stroke="#1b0b15" strokeWidth={4} />
      <Pill x={1600} y={606} width={190} height={82} color="#f7efcc" />
      <TinyHead x={1688} y={700} scale={0.44} color="#ff5b28" rotation={22} />
      <path d="M 1482 676 L 1624 646" stroke="#f6f0de" strokeWidth={8} strokeLinecap="round" />
      <path d="M 430 196 L 540 224 L 462 268" fill="none" stroke="#f6efdb" strokeWidth={7} />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/*  B3 — app-store collage                                             */
/* ------------------------------------------------------------------ */

const ZoneB3: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 3) * 7;
  return (
    <g>
      <defs>
        <linearGradient id="b3-bg" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#ffa3d4" />
          <stop offset="0.5" stopColor="#ff7dcc" />
          <stop offset="1" stopColor="#ff3fc0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#b3-bg)" />
      <path d="M 1200 0 H 1920 V 1080 H 1500 C 1340 800 1280 400 1500 0 Z" fill="#ff16c9" opacity={0.22} />
      <g transform={`translate(0 ${bob})`}>
        {/* blue cloud, top left */}
        <CloudCharacter idPrefix="b3-blue" x={194} y={300} scale={0.72} color="#6b90f5" shadowColor="#2d4fca" eyes={2} rotation={-10} />
        <BlackLeaf x={60} y={1040} scale={1.3} rotation={12} />
        <BlackLeaf x={1320} y={1060} scale={1.08} rotation={-8} />
        {/* black rectangle with chalk lines */}
        <g transform="rotate(-6 880 520)">
          <rect x={664} y={366} width={386} height={314} fill="#09070c" />
          <path d="M 690 402 H 950 M 728 436 H 984 M 694 470 H 900" stroke="#f6f0df" strokeWidth={5} opacity={0.65} />
        </g>
        {/* cream envelope */}
        <g transform="rotate(-12 526 296)">
          <rect x={338} y={210} width={358} height={184} fill="#f3ead7" stroke="#1b0b16" strokeWidth={6} />
          <path d="M 338 210 L 518 344 L 696 210" fill="none" stroke="#1b0b16" strokeWidth={4} />
          <circle cx={522} cy={310} r={26} fill="#ff4b36" stroke="#1b0b16" strokeWidth={4} />
        </g>
        {/* purple character */}
        <g transform={`translate(0 ${Math.sin(t * 2.5 + 0.8) * 8})`}>
          <CloudCharacter idPrefix="b3-purple" x={1022} y={502} scale={0.55} color="#b06ff2" shadowColor="#783bd0" eyes={2} rotation={8} />
        </g>
        {/* orange arrow pointing up-right */}
        <g transform="rotate(-21 1278 398)">
          <rect x={1006} y={362} width={444} height={122} rx={22} fill="#1a0b14" opacity={0.35} transform="translate(14 16)" />
          <path d="M 1004 366 H 1364 V 310 L 1532 420 L 1364 530 V 474 H 1004 Z" fill="#ff5e1d" stroke="#1b0b14" strokeWidth={7} />
          <text x={1210} y={434} textAnchor="middle" fontSize={76} fontFamily="'Arial Black', sans-serif" fontWeight={900} fill="#f6efdf">99+</text>
        </g>
        {/* yellow shopping cart with red numbers */}
        <g transform="rotate(15 614 700)">
          <rect x={448} y={604} width={356} height={214} rx={38} fill="#1a0b13" opacity={0.3} transform="translate(16 18)" />
          <rect x={434} y={590} width={356} height={214} rx={38} fill="#f4df37" stroke="#1b0b14" strokeWidth={7} />
          <text x={614} y={748} textAnchor="middle" fontSize={160} fontFamily="'Arial Black', sans-serif" fontWeight={900} fill="#ff4e33" stroke="#1b0b14" strokeWidth={4}>9999</text>
          <path d="M 458 590 C 446 542 486 532 512 548 M 798 590 C 812 546 778 532 754 548" fill="none" stroke="#1b0b14" strokeWidth={9} strokeLinecap="round" />
          <circle cx={502} cy={818} r={24} fill="#0a080d" />
          <circle cx={716} cy={818} r={24} fill="#0a080d" />
        </g>
        <RoundOrangeFace idPrefix="b3-orange" x={544} y={898} scale={0.44} rotation={10} />
        <TinyHead x={1038} y={704} scale={0.48} color="#ff4e1a" rotation={-14} />
        {/* giant teal planet and green blob */}
        <Sphere id="b3-teal" cx={1574} cy={846} r={214} a="#52d2f1" b="#0b7fc0" />
        <Sphere id="b3-green" cx={1190} cy={930} r={154} a="#b3f68c" b="#31c16a" />
        {/* 9 blocks */}
        <g transform="rotate(16 1452 436)">
          <rect x={1392} y={374} width={120} height={120} rx={14} fill="#f5efdd" stroke="#1b0b14" strokeWidth={6} />
          <text x={1452} y={470} textAnchor="middle" fontSize={110} fontFamily="'Arial Black', sans-serif" fill="#161117">9</text>
        </g>
        <g transform="rotate(-10 1598 348)">
          <rect x={1540} y={286} width={120} height={120} rx={14} fill="#f5efdd" stroke="#1b0b14" strokeWidth={6} />
          <text x={1600} y={382} textAnchor="middle" fontSize={110} fontFamily="'Arial Black', sans-serif" fill="#161117">9</text>
        </g>
        <g transform="rotate(22 806 792)">
          <rect x={754} y={734} width={104} height={102} rx={12} fill="#f4df37" stroke="#1b0b14" strokeWidth={6} />
          <text x={806} y={818} textAnchor="middle" fontSize={96} fontFamily="'Arial Black', sans-serif" fill="#161117">9</text>
        </g>
        {/* cream curved line */}
        <path d="M 1060 826 C 1144 782 1224 826 1250 902 C 1310 872 1372 888 1402 934" fill="none" stroke="#f5eedb" strokeWidth={8} strokeLinecap="round" />
        <Sparkle x={870} y={250} size={23} color="#fff4db" />
        <Sparkle x={1430} y={660} size={20} color="#fff4db" />
        <circle cx={1150} cy={334} r={21} fill="#ffe15a" stroke="#1b0b15" strokeWidth={4} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/*  Coloured-bar collapse                                              */
/* ------------------------------------------------------------------ */

const BAR_COLORS = ['#b35ef4', '#08c5d3', '#f3df38', '#f7f0dd', '#ff5a1c', '#ff83c8', '#17c66e', '#ff00d8', '#0b0910', '#e6e0cc', '#ffbd2f', '#11cbd9', '#c47bf2', '#ff5a1c'];

const CollapseBars: React.FC<{t: number}> = ({t}) => {
  const intro = interpolate(t, [2.02, 2.16], [0, 1], {...clamp, easing: easeOut});
  const pull = interpolate(t, [2.12, 2.3], [0, 1], {...clamp, easing: easeInOut});
  return (
    <AbsoluteFill style={{opacity: intro, overflow: 'hidden'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="b-collapse-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff7dce" />
            <stop offset="1" stopColor="#f21fc1" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#b-collapse-bg)" />
        <g transform={`translate(960 540) rotate(${-14 - pull * 26}) scale(${1.2 - pull * 0.6}) translate(-960 -540)`}>
          {BAR_COLORS.map((color, i) => {
            const angle = -28 + i * 14 + pull * 22 * (i % 2 === 0 ? 1 : -1);
            const length = 650 + (i % 3) * 240;
            const thick = 34 + (i % 4) * 20;
            const x = 150 + (i % 5) * 220 - pull * (i - 7) * 34;
            const y = 130 + i * 68 - pull * (i - 7) * 28;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
                <rect x={-length / 2 + 14} y={-thick / 2 + 17} width={length} height={thick} rx={thick / 2} fill="#26091e" opacity={0.28} />
                <rect x={-length / 2} y={-thick / 2} width={length} height={thick} rx={thick / 2} fill={color} stroke="#1a0b14" strokeWidth={3.5} />
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */

/**
 * 31.63 – 33.92s
 * A second, faster strand of the candy universe: paper-fold world, whale with
 * a notification "1", diagonal 99999+ capsule, app-store junk collage, then a
 * storm of bars folding into the black hole.
 */
export const CandyBScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const zone = t < 0.76 ? 0 : t < 1.34 ? 1 : t < 1.61 ? 2 : 3;
  const camX = 960 + zone * 1920;
  const zoom = interpolate(t, [0, 0.1, 2.1, 2.3], [1.02, 1.04, 1.07, 1.14], clamp);
  const viewX = camX - 960 / zoom;
  const viewY = 540 - 540 / zoom;
  const viewW = 1920 / zoom;
  const viewH = 1080 / zoom;

  return (
    <AbsoluteFill style={{backgroundColor: '#ff4ac7', overflow: 'hidden'}}>
      <svg
        width={1920}
        height={1080}
        viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
        preserveAspectRatio="xMidYMid slice"
        style={{position: 'absolute', inset: 0}}
      >
        <g transform="translate(0 0)">
          <ZoneB0 t={t} />
        </g>
        <g transform="translate(1920 0)">
          <ZoneB1 t={t} />
        </g>
        <g transform="translate(3840 0)">
          <ZoneB2 t={t} />
        </g>
        <g transform="translate(5760 0)">
          <ZoneB3 t={t} />
        </g>
      </svg>
      {t >= 2.0 ? <CollapseBars t={t} /> : null}
    </AbsoluteFill>
  );
};
