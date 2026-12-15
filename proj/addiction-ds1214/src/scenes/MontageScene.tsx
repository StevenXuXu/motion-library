import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInCubic, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';
import {
  Ball,
  BigArrow,
  BlackBlob,
  CapsuleText,
  Cloud,
  GlassesFace,
  MiniStar,
  Pill,
  Smiley,
  SpeechBlob,
} from '../components/CollageBits';
import {Envelope, Heart, Hashtag, Sparkle4, StarBurst, StarGlyph} from '../components/Doodles';

const Float: React.FC<{
  x: number;
  y: number;
  rot?: number;
  s?: number;
  t: number;
  amp?: number;
  spin?: number;
  phase?: number;
  children: React.ReactNode;
}> = ({x, y, rot = 0, s = 1, t, amp = 14, spin = 0, phase = 0, children}) => (
  <g
    transform={`translate(${x + Math.sin(t * 1.7 + phase) * amp} ${y + Math.cos(t * 1.4 + phase) * amp * 0.7}) rotate(${rot + Math.sin(t * 1.2 + phase) * 3 + spin * t}) scale(${s})`}
  >
    {children}
  </g>
);

/* ------------------------------------------------------------------ */
/* Beat A: pink world of gradient blobs, hashtag and spheres           */
/* ------------------------------------------------------------------ */
const BeatA: React.FC<{t: number}> = ({t}) => {
  const lt = t - 28.98;
  return (
    <g>
      <defs>
        <radialGradient id="ma-bg" cx="0.46" cy="0.48" r="0.8">
          <stop offset="0%" stopColor="#FF68D2" />
          <stop offset="55%" stopColor="#FF35BA" />
          <stop offset="100%" stopColor="#F400A9" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#ma-bg)" />
      {/* huge soft blobs */}
      <g transform={`translate(${170 + Math.sin(lt * 0.6) * 30} ${420 + Math.cos(lt * 0.5) * 24})`}>
        <circle r={455} fill="url(#ma-blob1)" stroke="#141414" strokeWidth={3} />
        <defs>
          <linearGradient id="ma-blob1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A34BFF" />
            <stop offset="48%" stopColor="#7C5BE8" />
            <stop offset="76%" stopColor="#2AA7D9" />
            <stop offset="100%" stopColor="#0C9F6C" />
          </linearGradient>
        </defs>
      </g>
      <g transform={`translate(${420 + Math.sin(lt * 0.5 + 1) * 24} ${1070 + Math.cos(lt * 0.7) * 16})`}>
        <Ball r={360} c1="#FFD600" c2="#F27200" />
      </g>
      <g transform={`translate(${1640 + Math.sin(lt * 0.6 + 2) * 26} ${760 + Math.cos(lt * 0.5 + 1) * 20})`}>
        <Ball r={330} c1="#0F4BB8" c2="#160F80" />
      </g>
      <g transform={`translate(${1740 + Math.sin(lt * 0.7 + 0.4) * 18} ${1030 + Math.cos(lt * 0.6) * 14})`}>
        <Ball r={220} c1="#22B068" c2="#0C7FA8" />
      </g>

      {/* pink cloud top right */}
      <g transform={`translate(${1780 + Math.sin(lt * 0.8) * 18} ${270 + Math.cos(lt * 0.7) * 14}) rotate(${Math.sin(lt * 0.6) * 3})`}>
        <Cloud r={300} fill="#F4A2CF" seed={2} />
      </g>
      <g transform={`translate(${1260 + Math.sin(lt * 0.8 + 2) * 16} ${1010 + Math.cos(lt * 0.6 + 1) * 12})`}>
        <Cloud r={250} fill="#F6D3DA" seed={4} />
      </g>

      {/* dark star */}
      <g transform={`translate(${1120 + Math.sin(lt * 1.1) * 12} ${170 + Math.cos(lt * 0.9) * 10}) rotate(${lt * 8})`}>
        <StarBurst points={6} outer={230} inner={95} fill="#231427" stroke="#151515" strokeWidth={3} />
      </g>

      {/* hashtag, orb, small things */}
      <Float x={880} y={430} rot={9} t={t} amp={10} phase={1}>
        <Hashtag size={1.7} />
      </Float>
      <Float x={930} y={690} t={t} amp={14} phase={2}>
        <Ball r={118} c1="#FFB24A" c2="#FF5C1E" />
        <rect x={22} y={-18} width={34} height={12} rx={6} fill="#FFF5DE" transform="rotate(-22)" />
      </Float>
      <Float x={1430} y={260} t={t} amp={20} phase={3}>
        <Ball r={68} c1="#1ABE62" c2="#0E7C58" />
      </Float>
      <Float x={1620} y={565} t={t} amp={16} phase={4}>
        <MiniStar r={72} fill="#FFF6EA" points={4} />
      </Float>
      <Float x={790} y={935} t={t} amp={14} phase={5}>
        <Heart size={0.9} fill="#0D0B0E" stroke="#0D0B0E" strokeWidth={1} />
      </Float>
      <Float x={1280} y={600} t={t} amp={22} phase={6}>
        <Pill w={120} h={52} fill="#FFE24A" />
      </Float>
      <Float x={1180} y={760} t={t} amp={18} phase={7}>
        <Ball r={28} c1="#FF7A1A" c2="#E23200" />
      </Float>
      <Float x={1540} y={420} t={t} amp={20} phase={8}>
        <circle r={42} fill="#E8E8F4" opacity={0.65} />
      </Float>
      <Float x={1020} y={530} t={t} amp={10} phase={9}>
        <MiniStar r={34} fill="#FFED58" points={5} />
      </Float>
      <Float x={700} y={260} t={t} amp={24} phase={10}>
        <Pill w={96} h={40} fill="#FF9AC8" />
      </Float>
      <Float x={1420} y={880} t={t} amp={16} phase={11}>
        <Heart size={0.42} fill="#0D0B0E" stroke="#0D0B0E" strokeWidth={1} />
      </Float>
      <Float x={1080} y={900} t={t} amp={18} phase={12}>
        <circle r={26} fill="#22C9E0" />
      </Float>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Beat B: the big 00 capsule rolls in                                  */
/* ------------------------------------------------------------------ */
const BeatB: React.FC<{t: number}> = ({t}) => {
  const lt = t - 29.62;
  const roll = easeOutCubic(clamp01(lt / 0.45));
  return (
    <g>
      <defs>
        <radialGradient id="mb-bg" cx="0.45" cy="0.48" r="0.85">
          <stop offset="0%" stopColor="#FFB6DF" />
          <stop offset="55%" stopColor="#FF8CD0" />
          <stop offset="100%" stopColor="#FF6EC6" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#mb-bg)" />

      {/* yellow lightning spikes */}
      <g transform={`translate(1320 ${80 + Math.sin(lt * 3) * 14}) rotate(${Math.sin(lt * 2) * 4})`}>
        <polygon points="-420,420 460,40 380,380 760,150 280,640" fill="#FFD400" stroke="#141414" strokeWidth={3} />
        <polygon points="-160,380 420,230 300,600" fill="#FF4BC0" stroke="#141414" strokeWidth={3} transform="rotate(18 300 400)" />
        <polygon points="580,-20 760,-120 860,80 700,60" fill="#16BFE4" stroke="#141414" strokeWidth={3} />
      </g>
      {/* hot pink starburst */}
      <g transform={`translate(${1180 + Math.sin(lt * 2.2) * 10} ${470 + Math.cos(lt * 1.8) * 8}) rotate(${-lt * 12})`}>
        <StarBurst points={14} outer={460} inner={170} fill="#FF3FD2" stroke="#141414" strokeWidth={3} />
      </g>

      <g transform={`translate(${40 + Math.sin(lt * 1.2) * 20} ${200 + Math.cos(lt) * 16})`}>
        <Ball r={260} c1="#0FB6D8" c2="#0086B8" />
      </g>
      <g transform={`translate(${1840 + Math.sin(lt * 1.4 + 1) * 18} ${880 + Math.cos(lt * 1.1) * 14})`}>
        <Ball r={330} c1="#2A76C2" c2="#11206E" />
      </g>
      <Float x={1500} y={960} t={t} amp={18} phase={2}>
        <Ball r={84} c1="#46D06C" c2="#0F8B4D" />
      </Float>
      <Float x={1650} y={250} t={t} amp={16} phase={3}>
        <rect x={-80} y={-110} width={160} height={220} fill="#149A64" stroke="#141414" strokeWidth={3} transform="rotate(16)" />
      </Float>
      <Float x={860} y={130} t={t} amp={14} phase={4}>
        <rect x={-28} y={-28} width={56} height={56} fill="#FFD400" stroke="#141414" strokeWidth={3} transform="rotate(20)" />
      </Float>
      <Float x={1640} y={530} t={t} amp={16} phase={5}>
        <circle r={22} fill="#FF3A1C" />
      </Float>
      <Float x={760} y={260} t={t} amp={12} phase={6}>
        <rect x={-28} y={-62} width={56} height={124} fill="#FFE24A" stroke="#141414" strokeWidth={3} transform="rotate(24)" />
      </Float>

      {/* the capsule */}
      <g
        transform={`translate(${lerp(-680, 650, roll) + Math.sin(lt * 1.3) * 12} ${600 + Math.cos(lt * 1.1) * 8}) rotate(${lerp(-46, -15, roll) + Math.sin(lt * 1.6) * 2})`}
      >
        <defs>
          <linearGradient id="mb-cap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF7A1A" />
            <stop offset="55%" stopColor="#FF5A12" />
            <stop offset="100%" stopColor="#E23808" />
          </linearGradient>
        </defs>
        <rect x={-540} y={-215} width={1080} height={430} rx={215} fill="url(#mb-cap)" stroke="#141414" strokeWidth={5} />
        <rect x={-502} y={-188} width={1004} height={376} rx={188} fill="none" stroke="#FFE9D8" strokeWidth={26} />
        <rect x={-62} y={-162} width={132} height={46} rx={23} fill="#FF5A12" />
        <g transform="rotate(-15)">
          <text x={-290} y={110} textAnchor="middle" fill="#F8F3E7" fontSize={360} fontFamily="Arial Black, Arial, sans-serif" fontWeight={900}>
            0
          </text>
          <text x={270} y={110} textAnchor="middle" fill="#F8F3E7" fontSize={360} fontFamily="Arial Black, Arial, sans-serif" fontWeight={900}>
            0
          </text>
        </g>
        {/* dark dome shadow */}
        <ellipse cx={0} cy={-160} rx={430} ry={54} fill="#0B0B0B" opacity={0.75} />
      </g>
      <g transform={`translate(${lerp(500, 1330, roll)} ${350 + Math.sin(lt * 2) * 20}) rotate(${lerp(30, 8, roll)})`}>
        <path d="M -110 70 C -150 0 -100 -80 10 -80 C 120 -80 150 -10 130 60 C 60 100 -40 110 -110 70 Z" fill="#FFE24A" stroke="#141414" strokeWidth={4} />
        <path d="M -80 80 C -30 40 60 50 120 76 C 40 110 -20 110 -80 80 Z" fill="#0A0A0A" />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Beat C: big yellow smiling face                                      */
/* ------------------------------------------------------------------ */
const BeatC: React.FC<{t: number}> = ({t}) => {
  const lt = t - 30.45;
  const blinkT = ((lt % 1.6) + 1.6) % 1.6;
  const blink = blinkT > 1.45 ? 0.1 : 1;
  return (
    <g>
      <defs>
        <radialGradient id="mc-bg" cx="0.42" cy="0.5" r="0.8">
          <stop offset="0%" stopColor="#FF5FD2" />
          <stop offset="55%" stopColor="#FF2EC8" />
          <stop offset="100%" stopColor="#E600A6" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#mc-bg)" />
      <g transform={`translate(${310 + Math.sin(lt) * 20} ${80 + Math.cos(lt * 1.2) * 14})`}>
        <BlackBlob r={300} seed={7} />
      </g>
      <g transform={`translate(${1600 + Math.sin(lt * 1.2 + 1) * 18} ${900 + Math.cos(lt) * 16})`}>
        <BlackBlob r={370} seed={11} />
      </g>
      <g transform={`translate(${960 + Math.sin(lt * 1.2) * 16} ${620 + Math.cos(lt * 1.1) * 14})`}>
        <Smiley r={360} c1="#FFD600" c2="#FF7A00" blink={blink} mouth={1} />
      </g>
      <g transform={`translate(${1110 + Math.sin(lt * 1.4 + 0.4) * 16} ${650 + Math.cos(lt * 1.2) * 14}) rotate(${lt * 12})`}>
        <Hashtag size={0.9} fill="#38D06A" shadow="#141414" />
      </g>
      <Float x={1380} y={830} t={t} amp={20} phase={2}>
        <Ball r={210} c1="#9B6BFF" c2="#2A3BB8" />
      </Float>
      <Float x={1630} y={520} t={t} amp={18} phase={3}>
        <Cloud r={230} fill="#C39BF0" seed={3} />
      </Float>
      <Float x={720} y={250} t={t} amp={18} phase={4}>
        <Ball r={78} c1="#FFE24A" c2="#FFB000" />
      </Float>
      <Float x={1080} y={300} t={t} amp={14} phase={5}>
        <MiniStar r={42} fill="#FFED58" points={5} />
      </Float>
      <Float x={420} y={910} t={t} amp={16} phase={6}>
        <Pill w={120} h={50} fill="#FFD400" />
      </Float>
      <Float x={1500} y={260} t={t} amp={22} phase={7}>
        <circle r={28} fill="#FF3A1C" />
      </Float>
      <Float x={1210} y={320} t={t} amp={12} phase={8}>
        <MiniStar r={26} fill="#20C6E8" points={4} />
      </Float>
      <Float x={830} y={890} t={t} amp={16} phase={9}>
        <Heart size={0.4} fill="#0D0B0E" stroke="#0D0B0E" strokeWidth={1} />
      </Float>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Beat D: characters (speech bubble, star face, clouds)                */
/* ------------------------------------------------------------------ */
const BeatD: React.FC<{t: number}> = ({t}) => {
  const lt = t - 31.12;
  const blinkT = ((lt % 1.4) + 1.4) % 1.4;
  const blink = blinkT > 1.24 ? 0.1 : 1;
  const dotShift = Math.sin(lt * 4) * 10;
  return (
    <g>
      <defs>
        <radialGradient id="md-bg" cx="0.45" cy="0.48" r="0.85">
          <stop offset="0%" stopColor="#FF86D4" />
          <stop offset="60%" stopColor="#FF55C4" />
          <stop offset="100%" stopColor="#F02EB2" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#md-bg)" />
      {/* black hills */}
      <g transform={`translate(${260 + Math.sin(lt * 1.2) * 10} ${960 + Math.cos(lt) * 8})`}>
        <path d="M -260 160 C -240 20 -120 -60 20 -20 C 80 0 120 40 140 90 C 190 70 250 90 270 140 L 280 260 L -280 250 Z" fill="#0A0A0A" />
      </g>
      <g transform={`translate(${1780 + Math.sin(lt + 1) * 14} ${120 + Math.cos(lt * 1.1) * 10})`}>
        <BlackBlob r={190} seed={5} />
      </g>
      {/* blue ball right */}
      <g transform={`translate(${1470 + Math.sin(lt * 1.2) * 16} ${910 + Math.cos(lt * 1.1) * 12})`}>
        <Ball r={290} c1="#2A76C2" c2="#0B9C86" />
      </g>
      <g transform={`translate(${1240 + Math.sin(lt + 0.5) * 16} ${1010 + Math.cos(lt * 1.2) * 12})`}>
        <Ball r={190} c1="#FFB000" c2="#FF5A00" />
      </g>
      {/* lavender cloud character */}
      <g transform={`translate(${1520 + Math.sin(lt * 1.1 + 0.8) * 20} ${470 + Math.cos(lt * 0.9 + 0.4) * 16}) rotate(${Math.sin(lt) * 3})`}>
        <Cloud r={360} fill="#C4B2F2" seed={4} dots={3} dotColor="#7A63E0" />
      </g>
      <Float x={1620} y={180} t={t} amp={16} phase={3}>
        <circle r={36} fill="#7E6BE0" />
      </Float>
      {/* green speech bubble character */}
      <g transform={`translate(${1060 + Math.sin(lt * 1.2 + 0.3) * 18} ${560 + Math.cos(lt * 1.0 + 0.2) * 14}) rotate(${-8 + Math.sin(lt * 0.9) * 4})`}>
        <Cloud r={360} fill="#2ABE78" seed={9} dots={0} />
        <g stroke="#141414" strokeWidth={3} fill="#F8F6E8">
          <ellipse cx={-60 + dotShift} cy={40} rx={26} ry={18} />
          <ellipse cx={8 + dotShift * 0.6} cy={58} rx={26} ry={18} />
          <ellipse cx={78 + dotShift * 0.3} cy={74} rx={26} ry={18} />
        </g>
        <path d="M 60 250 L 130 360 L 170 240 Z" fill="#2ABE78" stroke="#141414" strokeWidth={3} />
      </g>
      <Float x={1010} y={210} t={t} amp={16} phase={5}>
        <circle r={42} fill="#FF3A1C" />
      </Float>
      {/* star-eyed sun character */}
      <g transform={`translate(${820 + Math.sin(lt * 1.3 + 0.5) * 18} ${430 + Math.cos(lt * 1.1 + 0.3) * 14}) rotate(${Math.sin(lt * 1.2) * 4})`}>
        <StarBurst points={9} outer={260} inner={130} fill="#FFD400" stroke="#141414" strokeWidth={3} />
        <GlassesFace r={165} fill="#FF6A1A" hat="#FFD400" blink={blink} />
      </g>
      <Float x={1560} y={800} t={t} amp={16} phase={7}>
        <MiniStar r={46} fill="#FFED58" points={5} />
      </Float>
      <Float x={460} y={350} t={t} amp={22} phase={8}>
        <Pill w={110} h={46} fill="#FFE24A" />
      </Float>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Beat E: giant envelope + teal waves                                  */
/* ------------------------------------------------------------------ */
const BeatE: React.FC<{t: number}> = ({t}) => {
  const lt = t - 31.62;
  const flap = Math.sin(lt * 2.1) * 0.5 + 0.5;
  return (
    <g>
      <rect width={1920} height={1080} fill="#FF5A00" />
      {/* teal wave background */}
      <path
        d={`M 1170 -40 C 1330 160 1560 240 1960 210 L 1960 1120 L 980 1120 C 940 ${880 + Math.sin(lt * 1.8) * 24} 1060 ${760 + Math.sin(lt * 1.6 + 1) * 20} 1240 ${700 + Math.sin(lt * 1.4) * 20} C 1390 650 1470 560 1450 440 C 1430 330 1310 210 1170 -40 Z`}
        fill="#10A99A"
        stroke="#141414"
        strokeWidth={3}
      />
      <path
        d={`M 1180 760 C 1340 690 1480 780 1500 920 C 1510 1010 1440 1100 1300 1120 L 900 1120 C 940 960 1050 820 1180 760 Z`}
        fill="#19B6C9"
        stroke="#141414"
        strokeWidth={3}
      />
      {/* black blobs */}
      <g transform={`translate(${230 + Math.sin(lt * 1.2) * 12} ${980 + Math.cos(lt) * 10})`}>
        <BlackBlob r={420} seed={2} />
      </g>
      <g transform={`translate(${1760 + Math.sin(lt + 1) * 16} ${160 + Math.cos(lt * 1.2) * 12})`}>
        <BlackBlob r={330} seed={9} />
      </g>
      <g transform={`translate(${290 + Math.sin(lt * 1.1 + 2) * 12} ${760 + Math.cos(lt * 0.8) * 10})`}>
        <BlackBlob r={150} seed={4} />
      </g>
      {/* yellow sun / ball */}
      <g transform={`translate(${360 + Math.sin(lt * 1.2 + 0.4) * 16} ${230 + Math.cos(lt) * 12})`}>
        <Ball r={165} c1="#FFE24A" c2="#FFAE00" />
      </g>
      {/* left pink envelope */}
      <g transform={`translate(${20 + Math.sin(lt * 1.1 + 1) * 10} ${470 + Math.cos(lt * 0.9) * 8}) rotate(-12)`}>
        <Envelope w={560} h={210} fill="#FFA6C8" stroke="#141414" flap="#FFC6DC" />
      </g>
      {/* red capsule */}
      <g transform={`translate(${1110 + Math.sin(lt * 1.4) * 12} ${180 + Math.cos(lt * 1.1) * 10}) rotate(20)`}>
        <CapsuleText w={360} h={130} fill="#F63A22" inner={false} />
        <rect x={-150} y={-50} width={300} height={100} rx={50} fill="none" stroke="#141414" strokeWidth={2} opacity={0.4} />
      </g>
      {/* the big envelope */}
      <g transform={`translate(${1000 + Math.sin(lt * 1.2 + 0.5) * 18} ${590 + Math.cos(lt * 1.0 + 0.4) * 12}) rotate(${12 + Math.sin(lt * 0.9) * 2})`}>
        <g transform={`translate(10 16)`}>
          <Envelope w={940} h={520} fill="#0A0A0A" stroke="#0A0A0A" flap="#0A0A0A" />
        </g>
        <Envelope w={940} h={520} fill="#F4F0E4" stroke="#141414" flap="#F7DCE6" />
        <g transform={`translate(0 ${-260 + flap * 26})`}>
          <path d="M -470 -0 L 0 250 L 470 0 Z" fill="#F7E8EE" stroke="#141414" strokeWidth={3} />
        </g>
        <path d="M -300 -60 L 60 90 L 330 -40" fill="none" stroke="#141414" strokeWidth={3} opacity={0.5} />
      </g>
      {/* little face */}
      <g transform={`translate(${1140 + Math.sin(lt * 2) * 20} ${770 + Math.cos(lt * 1.4) * 14}) rotate(-18) scale(0.65)`}>
        <GlassesFace r={120} fill="#FF6A1A" hat="#FFD400" />
      </g>
      <Float x={640} y={140} t={t} amp={16} phase={4}>
        <circle r={26} fill="#FF3A1C" />
      </Float>
      <Float x={1780} y={600} t={t} amp={16} phase={5}>
        <Pill w={120} h={44} fill="#FFE24A" />
      </Float>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Beat F: big pink blob creature, sun, gradient balls                  */
/* ------------------------------------------------------------------ */
const BeatF: React.FC<{t: number}> = ({t}) => {
  const lt = t - 32.38;
  const blinkT = ((lt % 1.7) + 1.7) % 1.7;
  const blink = blinkT > 1.5 ? 0.1 : 1;
  return (
    <g>
      <defs>
        <linearGradient id="mf-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF6A00" />
          <stop offset="45%" stopColor="#FFB400" />
          <stop offset="100%" stopColor="#FFD100" />
        </linearGradient>
        <linearGradient id="mf-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0E9C60" />
          <stop offset="100%" stopColor="#0A8858" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#mf-bg)" />
      <path d="M 1420 -20 L 1960 -20 L 1960 1120 L 1120 1120 C 1200 860 1320 660 1420 380 C 1460 260 1450 100 1420 -20 Z" fill="url(#mf-green)" stroke="#141414" strokeWidth={3} />
      <g transform={`translate(${40 + Math.sin(lt * 1.2) * 16} ${310 + Math.cos(lt * 1.1) * 12})`}>
        <Ball r={230} c1="#12B6D8" c2="#0880B4" />
      </g>
      <g transform={`translate(${180 + Math.sin(lt + 0.6) * 16} ${960 + Math.cos(lt * 1.2 + 0.4) * 12})`}>
        <Ball r={240} c1="#0FBAD0" c2="#0A6EB0" />
      </g>
      {/* purple ball with three teal dots */}
      <g transform={`translate(${480 + Math.sin(lt * 1.2 + 0.3) * 18} ${980 + Math.cos(lt * 1.0) * 14})`}>
        <Ball r={290} c1="#B762F0" c2="#7A2AE0" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={-80 + i * 80} cy={40 + Math.sin(lt * 3 + i) * 10} r={22} fill="#20B6A8" stroke="#141414" strokeWidth={2.5} />
        ))}
      </g>
      <g transform={`translate(${1740 + Math.sin(lt * 1.1 + 0.9) * 18} ${790 + Math.cos(lt * 0.9) * 14})`}>
        <Ball r={430} c1="#20B6E8" c2="#1C4FD8" />
      </g>
      {/* black back shape + white card */}
      <g transform={`translate(${620 + Math.sin(lt + 2) * 10} ${760 + Math.cos(lt * 0.8) * 8})`}>
        <BlackBlob r={250} seed={6} />
      </g>
      <g transform={`translate(${1220 + Math.sin(lt * 1.3 + 0.7) * 16} ${660 + Math.cos(lt * 1.1) * 12})`}>
        <BlackBlob r={200} seed={12} />
      </g>
      <g transform={`translate(${920 + Math.sin(lt * 1.1 + 1.4) * 16} ${770 + Math.cos(lt * 0.9 + 0.6) * 12}) rotate(${8 + Math.sin(lt) * 2})`}>
        <rect x={-170} y={-190} width={340} height={380} fill="#F7E6EA" stroke="#141414" strokeWidth={3} />
        <rect x={-250} y={-140} width={150} height={170} fill="#F7E6EA" stroke="#141414" strokeWidth={3} />
        <path d="M -260 -140 L -90 -120" stroke="#F7E6EA" strokeWidth={6} />
      </g>
      {/* big pink blob creature */}
      <g transform={`translate(${860 + Math.sin(lt * 1.0) * 20} ${760 + Math.cos(lt * 1.2) * 14}) rotate(${Math.sin(lt * 0.8) * 3})`}>
        <path
          d="M -430 40 C -470 -90 -360 -220 -200 -250 C -80 -272 30 -232 90 -150 C 160 -238 300 -260 420 -180 C 520 -112 560 40 470 160 C 400 254 250 250 160 200 C 80 280 -80 290 -180 210 C -290 250 -400 170 -430 40 Z"
          fill="#FF8EC8"
          stroke="#141414"
          strokeWidth={4}
          transform={`scale(1 ${1 + Math.sin(lt * 2) * 0.015})`}
        />
        {/* face */}
        <g transform={`translate(0 -120) rotate(${Math.sin(lt * 1.2) * 3}) scale(0.95)`}>
          <GlassesFace r={140} fill="#FF7A1A" hat="#FFD400" blink={blink} />
        </g>
        {/* little hands/eyes on the top */}
        <g transform={`translate(-260 -220)`} opacity={0.9}>
          <circle r={22} fill="#FF8EC8" stroke="#141414" strokeWidth={2.5} />
          <circle r={16} fill="#FF8EC8" stroke="#141414" strokeWidth={2.5} transform="translate(34 20)" />
        </g>
      </g>
      <Float x={1480} y={190} t={t} amp={16} phase={5}>
        <Pill w={200} h={64} fill="#FFE24A" />
      </Float>
      <Float x={510} y={160} t={t} amp={18} phase={6}>
        <circle r={34} fill="none" stroke="#8C7A2A" strokeWidth={5} />
      </Float>
      <Float x={1630} y={410} t={t} amp={18} phase={7}>
        <rect x={-70} y={-26} width={140} height={52} rx={26} fill="#FF5AC8" />
      </Float>
      <Float x={1180} y={940} t={t} amp={16} phase={8}>
        <rect x={-90} y={-30} width={180} height={60} fill="#FFE24A" stroke="#141414" strokeWidth={3} transform="rotate(-12)" />
      </Float>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Beat G: the SSSS capsule                                             */
/* ------------------------------------------------------------------ */
const BeatG: React.FC<{t: number}> = ({t}) => {
  const lt = t - 32.95;
  return (
    <g>
      <defs>
        <linearGradient id="mg-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF8A00" />
          <stop offset="45%" stopColor="#FFB000" />
          <stop offset="100%" stopColor="#FFD400" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#mg-bg)" />
      <path d="M 1150 0 L 1960 0 L 1960 1120 L 1060 1120 C 1150 840 1240 560 1240 300 C 1240 170 1200 70 1150 0 Z" fill="#0B8F5B" stroke="#141414" strokeWidth={3} />
      <g transform={`translate(${120 + Math.sin(lt * 1.2) * 16} ${760 + Math.cos(lt * 1.0) * 12})`}>
        <Ball r={270} c1="#14B4DC" c2="#0B7FC0" />
      </g>
      <g transform={`translate(${500 + Math.sin(lt * 1.3 + 0.5) * 16} ${120 + Math.cos(lt) * 12}) rotate(${lt * 12})`}>
        <Hashtag size={1.1} fill="#FFE24A" shadow="#E88A00" />
      </g>
      <g transform={`translate(${1780 + Math.sin(lt * 1.1 + 0.7) * 16} ${880 + Math.cos(lt * 0.9) * 12})`}>
        <Ball r={250} c1="#F6E24A" c2="#F0A200" />
      </g>
      {/* black hill */}
      <g transform={`translate(${230 + Math.sin(lt * 1.1) * 12} ${1050 + Math.cos(lt) * 10})`}>
        <BlackBlob r={430} seed={3} />
      </g>
      {/* small floats */}
      <Float x={820} y={180} t={t} amp={16} phase={2}>
        <Pill w={230} h={84} fill="#EC68F2" transform="rotate(-18)" />
      </Float>
      <Float x={640} y={240} t={t} amp={16} phase={3}>
        <circle r={36} fill="#FF3A1C" />
      </Float>
      <Float x={1730} y={560} t={t} amp={16} phase={4}>
        <Pill w={150} h={46} fill="#B96AF5" transform="rotate(20)" />
      </Float>
      {/* pink capsule with SSSS */}
      <g transform={`translate(${990 + Math.sin(lt * 1.1) * 18} ${600 + Math.cos(lt * 1.0) * 14}) rotate(${8 + Math.sin(lt * 0.9) * 2})`}>
        <rect x={-270} y={-470} width={540} height={940} rx={270} fill="#FF6C9C" stroke="#141414" strokeWidth={4} />
        <rect x={-210} y={-400} width={420} height={800} rx={210} fill="none" stroke="#FFD0DE" strokeWidth={3} opacity={0.6} />
        {['S', 'S', 'S', 'S'].map((ch, i) => (
          <text
            key={i}
            x={0}
            y={-250 + i * 170 + Math.sin(lt * 4 + i) * 6}
            textAnchor="middle"
            fill="#F8E8EE"
            fontSize={165}
            fontFamily="Arial Black, Arial, sans-serif"
            fontWeight={900}
          >
            {ch}
          </text>
        ))}
      </g>
      <Float x={1500} y={320} t={t} amp={16} phase={5}>
        <circle r={26} fill="#FF3A1C" />
      </Float>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Beat H: the icon pile bursting into the black hole                   */
/* ------------------------------------------------------------------ */
const BeatH: React.FC<{t: number}> = ({t}) => {
  const lt = t - 33.36;
  const rush = easeInCubic(clamp01((t - 33.82) / 0.28));
  const zoom = 1 + 1.5 * rush;
  const spin = Math.sin(lt * 1.3) * 4 + rush * 14;
  return (
    <g>
      <defs>
        <radialGradient id="mh-bg" cx="0.45" cy="0.5" r="0.8">
          <stop offset="0%" stopColor="#FF7DD2" />
          <stop offset="60%" stopColor="#FF4BC4" />
          <stop offset="100%" stopColor="#F02CB2" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#mh-bg)" />
      <g transform={`translate(${960 - 520 * rush} ${560 + 40 * rush}) rotate(${spin}) scale(${zoom}) translate(-960 -560)`}>
        {/* black backdrop blobs */}
        <g transform={`translate(${420 + Math.sin(lt * 1.2) * 12} ${560 + Math.cos(lt) * 10})`}>
          <BlackBlob r={430} seed={7} />
        </g>
        <g transform={`translate(${1080 + Math.sin(lt + 1) * 14} ${640 + Math.cos(lt * 1.2) * 10})`}>
          <BlackBlob r={250} seed={11} />
        </g>

        <Float x={330} y={330} rot={-24} t={t} amp={16} phase={1}>
          <Ball r={210} c1="#12B6DC" c2="#0B6EC4" />
        </Float>
        <Float x={1120} y={600} rot={18} t={t} amp={18} phase={2}>
          <Arrow />
        </Float>
        <Float x={620} y={280} rot={-22} t={t} amp={16} phase={3}>
          <Envelope w={470} h={210} fill="#F8E3DE" stroke="#141414" flap="#F6CFD8" />
          <rect x={-30} y={-100} width={150} height={44} rx={22} fill="#F65A4A" transform="rotate(-18)" />
        </Float>
        <Float x={470} y={560} rot={-8} t={t} amp={14} phase={4}>
          <SpeechBlob w={400} h={290} fill="#B48BF2" dots={3} dotFill="#BBF58E" />
        </Float>
        <Float x={840} y={580} rot={44} t={t} amp={10} phase={5}>
          <CapsuleText w={600} h={170} fill="#FF8D9E" text="SSSS" fontSize={105} textFill="#F7E6EA" />
        </Float>
        <Float x={380} y={690} rot={-6} t={t} amp={14} phase={6}>
          <Smiley r={190} c1="#FFC200" c2="#FF7A00" />
          <g>
            <circle cx={-190} cy={-80} r={62} fill="none" stroke="#14B6D6" strokeWidth={8} />
            <path d="M -250 -90 C -220 -140 -140 -160 -110 -110" fill="none" stroke="#14B6D6" strokeWidth={8} />
          </g>
        </Float>
        <Float x={170} y={430} rot={-8} t={t} amp={10} phase={7}>
          <Hashtag size={1.35} fill="#FFE24A" shadow="#E7A800" />
        </Float>
        <Float x={760} y={300} rot={16} t={t} amp={16} phase={8}>
          <Heart size={0.9} fill="#8E6BF2" stroke="#141414" />
        </Float>
        <Float x={1380} y={230} rot={8} t={t} amp={20} phase={9}>
          <Smiley r={74} c1="#FFC200" c2="#FF7A00" />
        </Float>
        <Float x={590} y={860} rot={-14} t={t} amp={18} phase={10}>
          <Ball r={110} c1="#FFC200" c2="#FF8A00" />
        </Float>
        <Float x={980} y={320} rot={12} t={t} amp={18} phase={11}>
          <rect x={-120} y={-80} width={260} height={150} rx={10} fill="#F7E6EA" stroke="#141414" strokeWidth={3} />
        </Float>
        <Float x={1000} y={900} rot={-6} t={t} amp={14} phase={12}>
          <Pill w={230} h={84} fill="#FF8FC8" />
        </Float>
        <Float x={690} y={940} rot={8} t={t} amp={16} phase={13}>
          <MiniThree />
        </Float>
        <Float x={880} y={200} rot={-30} t={t} amp={20} phase={14}>
          <Sparkle4 size={40} fill="#FFE24A" />
        </Float>
        <Float x={310} y={860} rot={0} t={t} amp={20} phase={15}>
          <Sparkle4 size={30} fill="#F7E6EA" />
        </Float>
      </g>
    </g>
  );
};

const Arrow: React.FC = () => (
  <g>
    <g transform="translate(12 14)" opacity={0.28}>
      <BigArrow size={520} fill="#141414" />
    </g>
    <BigArrow size={520} fill="#FF5A00" />
  </g>
);

const MiniThree: React.FC = () => (
  <text x={0} y={70} textAnchor="middle" fill="#FFE24A" fontSize={190} fontFamily="Arial Black, Arial, sans-serif" fontWeight={900}>
    3
  </text>
);

export const MontageScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 28.98 + frame / FPS;

  let content: React.ReactNode = null;
  if (t < 29.62) content = <BeatA t={t} />;
  else if (t < 30.45) content = <BeatB t={t} />;
  else if (t < 31.12) content = <BeatC t={t} />;
  else if (t < 31.62) content = <BeatD t={t} />;
  else if (t < 32.38) content = <BeatE t={t} />;
  else if (t < 32.95) content = <BeatF t={t} />;
  else if (t < 33.36) content = <BeatG t={t} />;
  else content = <BeatH t={t} />;

  const out = 1 - tween(t, 34.04, 34.12, 0, 1, easeInCubic);

  return (
    <AbsoluteFill style={{backgroundColor: '#FF23E0', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <g opacity={out}>{content}</g>
      </svg>
    </AbsoluteFill>
  );
};
