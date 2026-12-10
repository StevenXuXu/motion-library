import {AbsoluteFill, spring} from 'remotion';
import {C, RedDot, SvgStage, Void, clamp, display, inOut, mix, out, quint, ramp, rand, sans} from './visual';

/** 11 · 3D Flip: Full-screen red 3D flip into obsidian void + per-character 3D perspective flip */
export const Flip = ({f}: {f: number}) => {
  const redFlip = ramp(f, 0, 14, quint);
  const zhChars = ['三', '维', '翻', '转'];
  const enChars = '3D FLIP'.split('');
  const exitP = ramp(f, 54, 12, inOut);

  return (
    <Void>
      {/* Full-screen vermilion panel flipping away in 3D perspective */}
      {f < 16 && (
        <div style={{position: 'absolute', inset: 0, perspective: 1400, zIndex: 20}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: C.red,
              transformOrigin: 'left center',
              transform: `rotateY(${-redFlip * 95}deg)`,
              opacity: 1 - redFlip * 0.6,
            }}
          />
        </div>
      )}

      {/* Staggered 3D flipping typography */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1100,
          opacity: 1 - exitP,
        }}
      >
        <div style={{display: 'flex', gap: 18, transformStyle: 'preserve-3d'}}>
          {zhChars.map((ch, i) => {
            const s = spring({fps: 30, frame: Math.max(0, f - 10 - i * 3), config: {damping: 12, stiffness: 170}});
            const angleY = (1 - s) * -95;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontFamily: sans,
                  fontSize: 146,
                  fontWeight: 900,
                  color: C.white,
                  opacity: clamp(s * 1.4),
                  transform: `rotateY(${angleY}deg)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>

        <div style={{display: 'flex', gap: 10, marginTop: 22, transformStyle: 'preserve-3d'}}>
          {enChars.map((ch, i) => {
            const s = spring({fps: 30, frame: Math.max(0, f - 16 - i * 2.5), config: {damping: 11, stiffness: 185}});
            const angleX = (1 - s) * 110;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  minWidth: ch === ' ' ? 36 : undefined,
                  fontFamily: display,
                  fontSize: 102,
                  fontWeight: 900,
                  color: C.red,
                  opacity: clamp(s * 1.5),
                  transform: `rotateX(${angleX}deg)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      </div>
    </Void>
  );
};

/** 12 · Particles: Center red dot explodes into 580+ glowing particles that coalesce into crisp dot-matrix "粒子 / PARTICLES" */
// Clean 7x9 pixel bitmaps for crisp dot-matrix typography
const GLYPH_MAP: Record<string, string[]> = {
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
};

// Clean 11x11 bitmaps for 粒 and 子
const ZH_GLYPHS: string[][] = [
  // 粒 (米 + 立)
  [
    '00100000100',
    '10101000100',
    '01110011111',
    '11111000000',
    '00100001010',
    '01110001010',
    '10101001010',
    '00100000100',
    '00100011111',
  ],
  // 子
  [
    '00111111100',
    '00000001000',
    '00000010000',
    '00000100000',
    '11111111111',
    '00000100000',
    '00000100000',
    '00000100000',
    '00011100000',
  ],
];

type PSpec = {tx: number; ty: number; sx: number; sy: number; color: string; r: number; delay: number};

const particleTargets: PSpec[] = [];

// Sample "粒 子" in vermilion red
ZH_GLYPHS.forEach((rows, gIdx) => {
  const baseX = gIdx === 0 ? 645 : 1035;
  const baseY = 300;
  const cell = 22;
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx += 1) {
      if (row[rx] === '1') {
        // 2 micro-dots per pixel for rich shimmering density
        for (let k = 0; k < 2; k += 1) {
          const idx = particleTargets.length;
          const ang = rand(idx * 3 + 17) * Math.PI * 2;
          const dist = mix(220, 920, rand(idx * 5 + 31));
          particleTargets.push({
            tx: baseX + rx * cell + (rand(idx + 9) - 0.5) * 9,
            ty: baseY + ry * cell + (rand(idx + 13) - 0.5) * 9,
            sx: 960 + Math.cos(ang) * dist * 1.25,
            sy: 540 + Math.sin(ang) * dist * 0.72,
            color: C.red,
            r: mix(3.8, 5.6, rand(idx + 71)),
            delay: rand(idx + 101) * 12,
          });
        }
      }
    }
  });
});

// Sample "PARTICLES" in crisp white
'PARTICLES'.split('').forEach((ch, cIdx) => {
  const rows = GLYPH_MAP[ch];
  const baseX = 532 + cIdx * 98;
  const baseY = 610;
  const cell = 13;
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx += 1) {
      if (row[rx] === '1') {
        const idx = particleTargets.length;
        const ang = rand(idx * 7 + 41) * Math.PI * 2;
        const dist = mix(200, 900, rand(idx * 11 + 59));
        particleTargets.push({
          tx: baseX + rx * cell + (rand(idx + 23) - 0.5) * 4,
          ty: baseY + ry * cell + (rand(idx + 29) - 0.5) * 4,
          sx: 960 + Math.cos(ang) * dist * 1.25,
          sy: 540 + Math.sin(ang) * dist * 0.72,
          color: C.white,
          r: mix(3.2, 4.6, rand(idx + 89)),
          delay: rand(idx + 137) * 12,
        });
      }
    }
  });
});

// Ambient floating dust particles
for (let i = 0; i < 80; i += 1) {
  const ang = rand(i * 19 + 501) * Math.PI * 2;
  const dist = mix(280, 960, rand(i * 23 + 601));
  particleTargets.push({
    tx: 960 + Math.cos(ang) * dist * 1.2,
    ty: 540 + Math.sin(ang) * dist * 0.7,
    sx: 960 + Math.cos(ang + 0.5) * dist * 1.1,
    sy: 540 + Math.sin(ang + 0.5) * dist * 0.65,
    color: i % 2 === 0 ? C.red : C.muted,
    r: mix(1.4, 2.6, rand(i + 701)),
    delay: 0,
  });
}

export const Particles = ({f}: {f: number}) => {
  // f=0..8: center red dot pulses & explodes -> f=8..24: scatter -> f=24..54: coalesce into 粒子/PARTICLES -> hold
  const explode = ramp(f, 5, 16, out);
  const exitP = ramp(f, 68, 10, inOut);

  return (
    <Void>
      <SvgStage>
        {/* Center dot right before explosion */}
        {f < 10 && <RedDot x={960} y={540} r={mix(40, 12, ramp(f, 4, 6, out))} opacity={1 - ramp(f, 5, 5, out)} />}

        {/* 500+ deterministic particles */}
        <g opacity={1 - exitP}>
          {particleTargets.map((p, i) => {
            const gather = ramp(f, 22 + p.delay, 26, quint);
            const curX = mix(mix(960, p.sx, explode), p.tx, gather);
            const curY = mix(mix(540, p.sy, explode), p.ty, gather);
            const shimmer = 0.78 + 0.22 * Math.sin(f * 0.35 + i);
            return (
              <circle
                key={i}
                cx={curX}
                cy={curY}
                r={p.r}
                fill={p.color}
                opacity={clamp(explode * 1.4) * shimmer}
              />
            );
          })}
        </g>
      </SvgStage>
    </Void>
  );
};

/** 13 · Finale: 6-frame rapid beat flash-cut montage -> iconic "动效 / MOTION GRAPHICS" with red dot landing on 效 -> seamless loop to single dot */
const flashCards = [
  {zh: '挤压与拉伸', en: 'SQUASH & STRETCH', redBg: false},
  {zh: '遮罩揭示', en: 'MASK REVEAL', redBg: true},
  {zh: '三维翻转', en: '3D FLIP', redBg: false},
  {zh: '动态模糊', en: 'MOTION BLUR', redBg: false},
  {zh: '故障', en: 'GLITCH', redBg: true},
  {zh: '液态融合', en: 'METABALL', redBg: false},
];

export const Finale = ({f}: {f: number}) => {
  // Phase 1: f=0..35 -> rapid 6-frame flash-cut recap
  if (f < 36) {
    const idx = Math.floor(f / 6);
    const card = flashCards[idx];
    return (
      <Void bg={card.redBg ? C.red : C.bg}>
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div
            style={{
              fontFamily: sans,
              fontSize: 138,
              fontWeight: 900,
              color: card.redBg ? C.bg : C.white,
              letterSpacing: '0.04em',
            }}
          >
            {card.zh}
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: display,
              fontSize: 44,
              fontWeight: 800,
              color: card.redBg ? C.bg : C.red,
              letterSpacing: '0.18em',
            }}
          >
            {card.en}
          </div>
        </AbsoluteFill>
      </Void>
    );
  }

  // Phase 2: f=36..126 -> Iconic "动效 / MOTION GRAPHICS" + red dot landing on 效 + smooth blur to center dot
  const lf = f - 36; // 0..90
  const titleScale = spring({fps: 30, frame: lf, config: {damping: 14, stiffness: 180}});
  const dotDrop = spring({fps: 30, frame: Math.max(0, lf - 8), config: {damping: 10, stiffness: 165}});
  const fadeOut = ramp(lf, 62, 18, inOut);
  const centerDot = ramp(lf, 72, 16, inOut);

  // Red dot lands gracefully above the right character "效", then returns to dead-center for seamless loop!
  const dotX = mix(1070, 960, centerDot);
  const dotY = mix(mix(230, 380, dotDrop), 540, centerDot);
  const dotR = mix(24, 18, centerDot);

  return (
    <Void>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 1 - fadeOut,
          filter: fadeOut > 0.02 ? `blur(${fadeOut * 22}px)` : undefined,
          transform: `scale(${mix(0.92, 1, titleScale)})`,
        }}
      >
        <div
          style={{
            fontFamily: sans,
            fontSize: 210,
            fontWeight: 900,
            color: C.white,
            letterSpacing: '0.08em',
            lineHeight: 1.05,
          }}
        >
          动效
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: display,
            fontSize: 38,
            fontWeight: 700,
            color: C.white,
            letterSpacing: '0.32em',
            paddingLeft: '0.32em',
            opacity: ramp(lf, 6, 12, out),
          }}
        >
          MOTION GRAPHICS
        </div>
      </div>

      {/* The iconic glowing red dot landing right on top of 效 */}
      <SvgStage>
        <RedDot x={dotX} y={dotY} r={dotR} opacity={ramp(lf, 6, 6, out)} />
      </SvgStage>
    </Void>
  );
};
