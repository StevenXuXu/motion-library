import {velocityAt} from './motion';
import {C, RedDot, SvgStage, Void, clamp, display, expoOut, inOut, mix, out, quint, ramp, rand, sans} from './visual';

/** 07 · Motion Blur: Red screen collapses to laser line; MOTION BLUR & 动态模糊 whip in with velocity-driven blur */
const titleX = (f: number) => ({
  x: mix(-780, 960, ramp(f, 8, 18, expoOut)),
  y: 495,
});
const subX = (f: number) => ({
  x: mix(2700, 960, ramp(f, 12, 18, expoOut)),
  y: 635,
});

export const Blur = ({f}: {f: number}) => {
  const redCollapse = ramp(f, 0, 8, quint);
  const tPos = titleX(f);
  const sPos = subX(f);
  const tVel = velocityAt(titleX, f, 0.5);
  const sVel = velocityAt(subX, f, 0.5);
  const tBlur = clamp(tVel.speed / 110) * 58;
  const sBlur = clamp(sVel.speed / 110) * 58;

  return (
    <Void>
      <SvgStage>
        <defs>
          <filter id="mb-title" x="-40%" y="-20%" width="180%" height="140%">
            <feGaussianBlur stdDeviation={`${tBlur.toFixed(1)} 0`} />
          </filter>
          <filter id="mb-sub" x="-40%" y="-20%" width="180%" height="140%">
            <feGaussianBlur stdDeviation={`${sBlur.toFixed(1)} 0`} />
          </filter>
        </defs>

        {/* Collapsing red flash -> razor-thin laser line */}
        {f < 16 && (
          <rect
            x={0}
            y={540 - (1 - redCollapse) * 540 - 1.5}
            width={1920}
            height={Math.max(3, (1 - redCollapse) * 1080)}
            fill={C.red}
            opacity={1 - ramp(f, 8, 8, out)}
          />
        )}

        {/* MOTION BLUR whipping in from left */}
        <g filter={tBlur > 0.5 ? 'url(#mb-title)' : undefined} opacity={ramp(f, 7, 4, out)}>
          <text
            x={tPos.x}
            y={tPos.y}
            textAnchor="middle"
            fill={C.white}
            fontFamily={display}
            fontSize={164}
            fontWeight={900}
            letterSpacing="0.02em"
          >
            MOTION BLUR
          </text>
        </g>

        {/* 动态模糊 whipping in from right */}
        <g filter={sBlur > 0.5 ? 'url(#mb-sub)' : undefined} opacity={ramp(f, 11, 4, out)}>
          <text
            x={sPos.x}
            y={sPos.y}
            textAnchor="middle"
            fill={C.red}
            fontFamily={sans}
            fontSize={86}
            fontWeight={900}
            letterSpacing="0.08em"
          >
            动态模糊
          </text>
        </g>
      </SvgStage>
    </Void>
  );
};

/** 08 · Glitch: Direct match-cut glitching MOTION BLUR / 动态模糊 into GLITCH / 故障 */
export const Glitch = ({f}: {f: number}) => {
  // Intense glitch burst during f=2..22, brief aftershock at f=34..40, then razor sharp
  const burst1 = f >= 2 && f <= 22 ? Math.sin(((f - 2) / 20) * Math.PI) : 0;
  const burst2 = f >= 34 && f <= 40 ? 0.45 * Math.sin(((f - 34) / 6) * Math.PI) : 0;
  const g = Math.max(burst1, burst2);
  const bucket = Math.floor(f / 2);

  // Swap words right in the middle of the glitch storm!
  const swapped = f >= 12;
  const mainWord = swapped ? 'GLITCH' : 'MOTION BLUR';
  const subWord = swapped ? '故 障' : '动态模糊';

  const jx = (rand(bucket * 7 + 3) - 0.5) * g * 68;
  const jy = (rand(bucket * 11 + 5) - 0.5) * g * 22;
  const slice1Y = 390 + rand(bucket * 5 + 1) * 140;
  const slice1H = 26 + rand(bucket * 13 + 2) * 44;
  const tear1X = (rand(bucket * 17 + 4) - 0.5) * g * 260;

  const slice2Y = 565 + rand(bucket * 19 + 8) * 100;
  const slice2H = 22 + rand(bucket * 23 + 9) * 32;
  const tear2X = (rand(bucket * 29 + 6) - 0.5) * g * 220;

  const exitP = ramp(f, 52, 8, inOut);

  const renderGroup = (dx: number, dy: number, mainFill: string, subFill: string, opacity = 1) => (
    <g transform={`translate(${jx + dx} ${jy + dy})`} opacity={opacity * (1 - exitP)}>
      <text
        x={960}
        y={495}
        textAnchor="middle"
        fill={mainFill}
        fontFamily={display}
        fontSize={164}
        fontWeight={900}
        letterSpacing="0.04em"
      >
        {mainWord}
      </text>
      <text
        x={960}
        y={635}
        textAnchor="middle"
        fill={subFill}
        fontFamily={sans}
        fontSize={92}
        fontWeight={900}
        letterSpacing="0.18em"
      >
        {subWord}
      </text>
    </g>
  );

  return (
    <Void>
      <SvgStage>
        <defs>
          <clipPath id="gl-s1">
            <rect x={0} y={slice1Y} width={1920} height={slice1H} />
          </clipPath>
          <clipPath id="gl-s2">
            <rect x={0} y={slice2Y} width={1920} height={slice2H} />
          </clipPath>
          <clipPath id="gl-rest">
            <rect x={0} y={0} width={1920} height={slice1Y} />
            <rect x={0} y={slice1Y + slice1H} width={1920} height={Math.max(0, slice2Y - (slice1Y + slice1H))} />
            <rect x={0} y={slice2Y + slice2H} width={1920} height={1080 - (slice2Y + slice2H)} />
          </clipPath>
        </defs>

        {/* Main body with RGB chromatic split */}
        <g clipPath={g > 0.15 ? 'url(#gl-rest)' : undefined}>
          {g > 0.04 && renderGroup(g * 24, -g * 4, C.cyan, C.cyan, 0.8)}
          {g > 0.04 && renderGroup(-g * 24, g * 4, C.magenta, C.red, 0.8)}
          {renderGroup(0, 0, C.white, C.red, 1)}
        </g>

        {/* Torn horizontal slice 1 */}
        {g > 0.15 && (
          <g clipPath="url(#gl-s1)">
            {renderGroup(tear1X + 18, 0, C.cyan, C.cyan, 0.85)}
            {renderGroup(tear1X - 18, 0, C.red, C.magenta, 0.85)}
            {renderGroup(tear1X, 0, C.white, C.red, 1)}
          </g>
        )}

        {/* Torn horizontal slice 2 */}
        {g > 0.15 && (
          <g clipPath="url(#gl-s2)">
            {renderGroup(tear2X - 16, 0, C.cyan, C.cyan, 0.85)}
            {renderGroup(tear2X + 16, 0, C.red, C.magenta, 0.85)}
            {renderGroup(tear2X, 0, C.white, C.red, 1)}
          </g>
        )}

        {/* Random glitch interference bars */}
        {g > 0.25 &&
          Array.from({length: 12}, (_, i) => (
            <rect
              key={i}
              x={rand(i + bucket * 7) * 1650}
              y={320 + rand(i * 13 + bucket) * 440}
              width={60 + rand(i + bucket * 19) * 320}
              height={4 + (i % 3) * 5}
              fill={i % 3 === 0 ? C.cyan : i % 3 === 1 ? C.red : C.white}
              opacity={g * 0.65}
            />
          ))}
      </SvgStage>
    </Void>
  );
};

/** 09 · Path Animation: edge-to-edge thin red sine curve with curved <textPath> riding the red dot */
const sineY = (t: number) => 560 - 210 * Math.sin(t * Math.PI * 2.15 - 0.15);
const sinePathD = Array.from({length: 141}, (_, i) => {
  const t = i / 140;
  return `${i === 0 ? 'M' : 'L'}${(t * 1920).toFixed(1)} ${sineY(t).toFixed(1)}`;
}).join(' ');

export const PathShot = ({f}: {f: number}) => {
  const drawP = ramp(f, 0, 20, out);
  const travel = ramp(f, 6, 56, inOut);
  const dotX = travel * 1920;
  const dotY = sineY(travel);
  const exitP = ramp(f, 60, 12, inOut);

  return (
    <Void>
      <SvgStage>
        <defs>
          <path id="hero-sine-path" d={sinePathD} />
        </defs>

        <g opacity={1 - exitP}>
          {/* Edge-to-edge razor-thin glowing red curve */}
          <path
            d={sinePathD}
            fill="none"
            stroke={C.red}
            strokeWidth={3.5}
            strokeDasharray={2600}
            strokeDashoffset={2600 * (1 - drawP)}
          />

          {/* Self-referential curved text riding directly along the SVG path! */}
          <text
            fill={C.white}
            fontFamily={display}
            fontSize={34}
            fontWeight={700}
            letterSpacing="0.12em"
            dy={-24}
          >
            <textPath href="#hero-sine-path" startOffset={`${(travel * 100).toFixed(2)}%`} textAnchor="middle">
              PATH ANIMATION →
            </textPath>
          </text>

          <RedDot x={dotX} y={dotY} r={24} />
        </g>
      </SvgStage>

      {/* Clean Chinese title centered above */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: sans,
          fontSize: 108,
          fontWeight: 900,
          color: C.white,
          letterSpacing: '0.06em',
          opacity: ramp(f, 12, 14, out) * (1 - exitP),
          transform: `translateY(${(1 - ramp(f, 12, 14, out)) * 20}px)`,
        }}
      >
        路径动画
      </div>
    </Void>
  );
};

/** 10 · Parallax: centered red dot + shallow-DoF blurred bokeh spheres sweeping past crisp background rings */
const farStars = Array.from({length: 48}, (_, i) => ({
  x: rand(i + 11) * 2200 - 140,
  y: rand(i + 71) * 1080,
  r: mix(1.2, 2.8, rand(i + 131)),
}));

const midRings = [
  {x: 340, y: 290, r: 95},
  {x: 920, y: 740, r: 120},
  {x: 1460, y: 260, r: 135},
  {x: 1840, y: 720, r: 90},
  {x: 680, y: 820, r: 78},
];

const fgBokeh = [
  {x: 1580, y: 310, r: 105, fill: C.red, op: 0.85},
  {x: 1920, y: 810, r: 150, fill: C.white, op: 0.62},
  {x: 2480, y: 520, r: 125, fill: C.red, op: 0.78},
  {x: 2950, y: 820, r: 140, fill: C.muted, op: 0.55},
];

export const Parallax = ({f}: {f: number}) => {
  const pan = ramp(f, 0, 72, inOut);
  const enter = ramp(f, 4, 14, out);
  const exit = ramp(f, 60, 12, inOut);
  const vis = enter * (1 - exit);

  return (
    <Void>
      <SvgStage>
        {/* Layer 1 (0.15x): faint far starfield */}
        <g transform={`translate(${-120 * pan} 0)`} opacity={0.45 * vis}>
          {farStars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={C.white} />
          ))}
        </g>

        {/* Layer 2 (0.55x): delicate mid-ground outline circles */}
        <g transform={`translate(${-420 * pan} 0)`} opacity={0.22 * vis}>
          {midRings.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="none" stroke={C.white} strokeWidth={2} />
          ))}
        </g>

        {/* Center anchor hero dot */}
        <RedDot x={960} y={540} r={42} opacity={vis} />
      </SvgStage>

      {/* Center crisp typography */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: vis,
        }}
      >
        <div
          style={{
            fontFamily: sans,
            fontSize: 120,
            fontWeight: 900,
            color: C.white,
            letterSpacing: '0.16em',
            marginBottom: 175,
          }}
        >
          视差
        </div>
        <div
          style={{
            fontFamily: display,
            fontSize: 48,
            fontWeight: 700,
            color: C.white,
            letterSpacing: '0.48em',
            paddingLeft: '0.48em',
          }}
        >
          PARALLAX
        </div>
      </div>

      {/* Layer 3 (2.4x): fast blurred foreground bokeh spheres sweeping IN FRONT of text! */}
      <SvgStage>
        <g transform={`translate(${-1850 * pan} 0)`} filter="url(#soft-blur)" opacity={vis}>
          {fgBokeh.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.fill} opacity={b.op} />
          ))}
        </g>
      </SvgStage>
    </Void>
  );
};
