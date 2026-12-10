import {spring} from 'remotion';
import {C, RedDot, SvgStage, Void, clamp, display, ease, expoOut, inOut, mix, mono, out, quint, ramp, sans} from './visual';

/** 01 · Squash & Stretch: red dot slams onto "挤压与拉伸", literally squashing the characters like a trampoline */
export const Squash = ({f}: {f: number}) => {
  const impactF = 24;
  const hitY = 472;

  let dotY = 120;
  let sy = 1;
  let sx = 1;

  if (f < impactF) {
    const t = clamp(f / impactF);
    dotY = mix(110, hitY, t * t);
    sy = 1 + 0.42 * t * t;
    sx = 1 / Math.sqrt(sy);
  } else if (f < impactF + 6) {
    const t = (f - impactF) / 6;
    const sq = Math.sin(t * Math.PI);
    sy = 1 - 0.56 * sq;
    sx = 1 / sy;
    dotY = hitY + 34 * sq;
  } else {
    const u = clamp((f - (impactF + 6)) / 36);
    const arc = Math.sin(u * Math.PI);
    dotY = hitY - 260 * arc + (f > 56 ? -180 * ramp(f, 56, 16, inOut) : 0);
    const stretch = Math.abs(Math.cos(u * Math.PI));
    sy = 1 + 0.24 * stretch * (1 - u * 0.5);
    sx = 1 / Math.sqrt(sy);
  }

  // Trampoline depression of the 5 characters upon impact!
  const textSpring =
    f < impactF
      ? 0
      : Math.sin((f - impactF) * 0.55) * Math.exp(-(f - impactF) * 0.14);

  const chars = ['挤', '压', '与', '拉', '伸'];
  const exitP = ramp(f, 56, 14, inOut);

  return (
    <Void>
      <SvgStage>
        {/* Subtle impact ripple right where dot hits text */}
        {f >= impactF && f < impactF + 22 && (
          <ellipse
            cx={960}
            cy={526}
            rx={30 + 170 * ramp(f, impactF, 22, out)}
            ry={6 + 24 * ramp(f, impactF, 22, out)}
            fill="none"
            stroke={C.red}
            strokeWidth={3 * (1 - ramp(f, impactF, 22, out))}
            opacity={0.75 * (1 - ramp(f, impactF, 22, out))}
          />
        )}
        <RedDot x={960} y={dotY} r={46} sx={sx} sy={sy} opacity={1 - exitP * 0.4} />
      </SvgStage>

      {/* Self-referential elastic Chinese title */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 150,
          opacity: 1 - exitP,
          filter: exitP > 0.05 ? `blur(${exitP * 14}px)` : undefined,
        }}
      >
        <div style={{display: 'flex', gap: 10}}>
          {chars.map((ch, i) => {
            const distFromCenter = Math.abs(i - 2);
            const weight = distFromCenter === 0 ? 1 : distFromCenter === 1 ? 0.58 : 0.22;
            const dy = textSpring * 68 * weight + exitP * (distFromCenter === 0 ? 48 : 18);
            const rot = (i - 2) * textSpring * -9;
            const chScaleY = 1 - Math.max(0, textSpring) * 0.22 * weight;
            const chScaleX = 1 + Math.max(0, textSpring) * 0.14 * weight;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontFamily: sans,
                  fontSize: 138,
                  fontWeight: 900,
                  color: C.white,
                  letterSpacing: '0.02em',
                  transform: `translateY(${dy}px) rotate(${rot}deg) scale(${chScaleX}, ${chScaleY})`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: display,
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: '0.32em',
            color: C.muted,
            opacity: ramp(f, 18, 16, out) * (1 - exitP),
          }}
        >
          SQUASH &amp; STRETCH
        </div>
      </div>
    </Void>
  );
};

/** 02 · Stagger: 23 red dots + mirrored white harmonic wave + staggered blurred characters */
export const Stagger = ({f}: {f: number}) => {
  const N = 23;
  const x0 = 240;
  const x1 = 1680;
  const cy = 540;
  const fanOut = ramp(f, 0, 14, quint);
  const exitP = ramp(f, 58, 14, inOut);
  const wavePhase = (f - 10) * 0.22;

  const titleChars = ['交', '错'];
  const subChars = 'STAGGER'.split('');

  return (
    <Void>
      <SvgStage>
        {Array.from({length: N}, (_, i) => {
          const u = i / (N - 1);
          const targetX = mix(x0, x1, u);
          const x = mix(960, targetX, fanOut);
          // Traveling localized wave packet
          const waveCenter = mix(-0.25, 1.35, ramp(f, 8, 52, inOut));
          const env = Math.exp(-((u - waveCenter) ** 2) / 0.045);
          const waveY = -125 * env * Math.sin(u * Math.PI * 1.4 - wavePhase * 0.2 + 1.2);
          const r = 10 + 7 * env;

          return (
            <g key={i} opacity={1 - exitP}>
              {/* Mirrored white echo dot */}
              {env > 0.05 && (
                <circle cx={x} cy={cy - waveY * 0.65} r={5 * env + 2} fill={C.white} opacity={0.78 * env} />
              )}
              {/* Glowing red main dot */}
              <circle cx={x} cy={cy + waveY} r={r} fill={C.red} filter={env > 0.4 ? 'url(#red-glow)' : undefined} />
            </g>
          );
        })}
      </SvgStage>

      {/* Staggered blurred Chinese title above */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 32,
        }}
      >
        {titleChars.map((ch, i) => {
          const enter = ramp(f, 4 + i * 7, 16, out);
          const leave = ramp(f, 50 + i * 6, 14, inOut);
          const vis = enter * (1 - leave);
          const blur = (1 - vis) * 16;
          return (
            <span
              key={i}
              style={{
                fontFamily: sans,
                fontSize: 122,
                fontWeight: 900,
                color: C.white,
                opacity: vis,
                filter: blur > 0.5 ? `blur(${blur}px)` : undefined,
                transform: `translateY(${(1 - enter) * 26 - leave * 20}px)`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>

      {/* Staggered English letters below */}
      <div
        style={{
          position: 'absolute',
          bottom: 210,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        {subChars.map((ch, i) => {
          const enter = ramp(f, 14 + i * 2.5, 14, out);
          const leave = ramp(f, 48 + i * 2.5, 12, inOut);
          const vis = enter * (1 - leave);
          return (
            <span
              key={i}
              style={{
                fontFamily: display,
                fontSize: 56,
                fontWeight: 800,
                color: C.white,
                opacity: vis,
                transform: `translateY(${(1 - enter) * 32 + leave * 24}px) rotate(${leave * -10}deg)`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    </Void>
  );
};

/** 03 · Easing: 3 pure void tracks (linear / ease-in-out / expo.out) with hollow ring trail dots */
const tracks = [
  {label: 'linear', fn: (t: number) => t, y: 310},
  {label: 'ease-in-out', fn: inOut, y: 480},
  {label: 'expo.out', fn: expoOut, y: 650},
];

export const EasingShot = ({f}: {f: number}) => {
  const x0 = 420;
  const x1 = 1520;
  const startF = 12;
  const dur = 42;
  const rawT = clamp((f - startF) / dur);
  const exitP = ramp(f, 60, 12, inOut);

  return (
    <Void>
      <SvgStage>
        <g opacity={1 - exitP}>
          {tracks.map((tr) => {
            const px = mix(x0, x1, tr.fn(rawT));
            return (
              <g key={tr.label}>
                <text
                  x={x0 - 18}
                  y={tr.y - 38}
                  fill={C.muted}
                  fontFamily={mono}
                  fontSize={22}
                  fontWeight={500}
                >
                  {tr.label}
                </text>

                {/* Equal-time interval hollow rings prove velocity spacing */}
                {Array.from({length: 11}, (_, k) => {
                  const st = k / 10;
                  if (st > rawT) return null;
                  const rx = mix(x0, x1, tr.fn(st));
                  return (
                    <circle
                      key={k}
                      cx={rx}
                      cy={tr.y}
                      r={11}
                      fill="none"
                      stroke={C.red}
                      strokeWidth={1.8}
                      opacity={0.34}
                    />
                  );
                })}

                <RedDot x={px} y={tr.y} r={24} />
              </g>
            );
          })}
        </g>
      </SvgStage>

      {/* Clean bottom title */}
      <div
        style={{
          position: 'absolute',
          bottom: 145,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: 24,
          opacity: ramp(f, 8, 14, out) * (1 - exitP),
        }}
      >
        <span style={{fontFamily: sans, fontSize: 78, fontWeight: 900, color: C.white}}>缓动</span>
        <span style={{fontFamily: display, fontSize: 58, fontWeight: 800, color: C.white, letterSpacing: '0.06em'}}>
          EASING
        </span>
      </div>
    </Void>
  );
};

/** 04 · Liquid / Metaball: gooey red droplet fusion + gooey metaball text materialization */
const blobs = [
  {a: 0.4, dist: 108, r: 48, speed: 1.0},
  {a: 1.9, dist: 96, r: 42, speed: -1.2},
  {a: 3.2, dist: 112, r: 52, speed: 0.85},
  {a: 4.9, dist: 92, r: 40, speed: -0.95},
];

export const Liquid = ({f}: {f: number}) => {
  const cx = 960;
  const cy = 540;
  // Split outward -> orbit with viscous bridges -> merge into single orb
  const spread = Math.sin(Math.PI * ramp(f, 6, 56, inOut));
  const textGoo = Math.max(0, 1 - ramp(f, 6, 20, out)) * 12;

  return (
    <Void>
      <SvgStage>
        <defs>
          <filter id="goo-red" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
          </filter>
          <filter id="goo-text" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={textGoo.toFixed(1)} result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
          </filter>
        </defs>

        {/* Central red metaball cluster */}
        <g filter="url(#goo-red)">
          <circle cx={cx} cy={cy} r={mix(48, 86, 1 - spread * 0.45)} fill={C.red} />
          {blobs.map((b, i) => {
            const ang = b.a + f * 0.055 * b.speed;
            const d = b.dist * spread;
            return (
              <circle
                key={i}
                cx={cx + Math.cos(ang) * d}
                cy={cy + Math.sin(ang) * d}
                r={b.r * (0.55 + 0.55 * spread)}
                fill={C.red}
              />
            );
          })}
        </g>

        {/* Self-referential gooey title above & below */}
        <g filter={textGoo > 0.6 ? 'url(#goo-text)' : undefined} opacity={ramp(f, 4, 12, out) * (1 - ramp(f, 60, 12, inOut))}>
          <text
            x={960}
            y={255}
            textAnchor="middle"
            fill={C.white}
            fontFamily={sans}
            fontSize={114}
            fontWeight={900}
            letterSpacing="0.06em"
          >
            液态融合
          </text>
          <text
            x={960}
            y={895}
            textAnchor="middle"
            fill={C.white}
            fontFamily={display}
            fontSize={62}
            fontWeight={800}
            letterSpacing="0.14em"
          >
            METABALL
          </text>
        </g>
      </SvgStage>
    </Void>
  );
};

/** 05 · Morph: Rounded Diamond -> Organic 6-lobe Star -> Perfect Circle + thin wireframe echo */
const MPTS = 12;
const makePolygon = (radii: number[]) =>
  Array.from({length: MPTS}, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI * 2 * i) / MPTS;
    return [Math.cos(a) * radii[i], Math.sin(a) * radii[i]] as [number, number];
  });

const diamondShape = makePolygon([175, 118, 118, 175, 118, 118, 175, 118, 118, 175, 118, 118]);
const starShape = makePolygon([188, 102, 188, 102, 188, 102, 188, 102, 188, 102, 188, 102]);
const circleShape = makePolygon(Array(MPTS).fill(135));

const smoothClosedD = (pts: [number, number][], round: number) => {
  const lp = (a: [number, number], b: [number, number], t: number) =>
    `${mix(a[0], b[0], t).toFixed(1)} ${mix(a[1], b[1], t).toFixed(1)}`;
  return (
    pts
      .map((pt, i) => {
        const prev = pts[(i + pts.length - 1) % pts.length];
        const next = pts[(i + 1) % pts.length];
        return `${i === 0 ? 'M' : 'L'}${lp(pt, prev, round)} Q${pt[0].toFixed(1)} ${pt[1].toFixed(1)} ${lp(pt, next, round)}`;
      })
      .join(' ') + ' Z'
  );
};

export const Morph = ({f}: {f: number}) => {
  const m1 = ramp(f, 10, 22, inOut); // Diamond -> Star
  const m2 = ramp(f, 38, 20, inOut); // Star -> Circle
  const centerShift = ramp(f, 44, 18, inOut); // Moves from left-center to dead-center for Shot 06 iris!
  const cx = mix(700, 960, centerShift);
  const cy = 540;
  const rot = mix(0, 48, m1) + mix(0, 32, m2);

  const pts: [number, number][] = Array.from({length: MPTS}, (_, i) => {
    const x1 = mix(diamondShape[i][0], starShape[i][0], m1);
    const y1 = mix(diamondShape[i][1], starShape[i][1], m1);
    return [mix(x1, circleShape[i][0], m2), mix(y1, circleShape[i][1], m2)];
  });

  const round = mix(0.28, 0.36, m1) * (1 - m2) + 0.44 * m2;
  const d = smoothClosedD(pts, round);

  const textIn = ramp(f, 8, 14, out);
  const textOut = ramp(f, 42, 12, inOut);
  const textVis = textIn * (1 - textOut);

  return (
    <Void>
      <SvgStage>
        <g transform={`translate(${cx} ${cy})`}>
          {/* Thin wireframe echo outline rotating slightly behind */}
          <g transform={`rotate(${rot * 1.35 + 18}) scale(1.12)`} opacity={0.55 * (1 - centerShift)}>
            <path d={d} fill="none" stroke={C.red} strokeWidth={2.5} />
          </g>
          {/* Solid vermilion morphing hero */}
          <g transform={`rotate(${rot})`}>
            <path d={d} fill={C.red} />
          </g>
        </g>
      </SvgStage>

      <div
        style={{
          position: 'absolute',
          left: 980,
          top: 430,
          opacity: textVis,
          filter: textVis < 0.95 ? `blur(${(1 - textVis) * 18}px)` : undefined,
        }}
      >
        <div style={{fontFamily: sans, fontSize: 132, fontWeight: 900, color: C.white, lineHeight: 1.05}}>形变</div>
        <div
          style={{
            marginTop: 10,
            fontFamily: display,
            fontSize: 64,
            fontWeight: 800,
            color: C.white,
            letterSpacing: '0.1em',
          }}
        >
          MORPH
        </div>
      </div>
    </Void>
  );
};

/** 06 · Mask Reveal: Red circle expands to flood screen solid red; black typography slices out of clip masks */
export const Mask = ({f}: {f: number}) => {
  const expand = ramp(f, 0, 14, quint);
  const r = mix(135, 1300, expand);
  const chars = ['遮', '罩', '揭', '示'];
  const subReveal = ramp(f, 24, 24, ease);
  const cursorBlink = Math.floor(f / 6) % 2 === 0 || subReveal < 1;

  return (
    <Void>
      {/* Expanding solid vermilion red circle floods entire canvas */}
      <SvgStage>
        <circle cx={960} cy={540} r={r} fill={C.red} />
      </SvgStage>

      {/* Bold obsidian black masked typography */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: expand > 0.35 ? 1 : 0,
        }}
      >
        {/* Per-character directional clip mask reveal */}
        <div style={{display: 'flex', gap: 18}}>
          {chars.map((ch, i) => {
            const p = ramp(f, 12 + i * 4, 16, quint);
            const fromTop = i % 2 === 1;
            return (
              <div key={i} style={{overflow: 'hidden', padding: '6px 4px'}}>
                <div
                  style={{
                    fontFamily: sans,
                    fontSize: 156,
                    fontWeight: 900,
                    color: C.bg,
                    lineHeight: 1.08,
                    transform: `translateY(${(1 - p) * (fromTop ? -180 : 180)}px)`,
                  }}
                >
                  {ch}
                </div>
              </div>
            );
          })}
        </div>

        {/* Horizontal mask reveal + blinking terminal bar */}
        <div style={{marginTop: 32, position: 'relative', display: 'inline-flex', alignItems: 'center'}}>
          <div style={{overflow: 'hidden', width: `${subReveal * 760}px`, whiteSpace: 'nowrap'}}>
            <span
              style={{
                fontFamily: display,
                fontSize: 82,
                fontWeight: 900,
                color: C.bg,
                letterSpacing: '0.06em',
              }}
            >
              MASK REVEAL
            </span>
          </div>
          {f >= 22 && f < 64 && (
            <div
              style={{
                width: 8,
                height: 82,
                background: C.bg,
                marginLeft: 6,
                opacity: cursorBlink ? 1 : 0,
              }}
            />
          )}
        </div>
      </div>
    </Void>
  );
};
