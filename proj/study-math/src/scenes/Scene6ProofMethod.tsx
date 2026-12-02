import React, { useMemo } from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH, SPRING_SNAPPY } from '../theme';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

const STEPS = [
  { num: '第一招', title: '反着查 · 盯住安全水位', accent: COLORS.primeCyan },
  { num: '第二招', title: '造放大镜 · 接力放大破绽', accent: COLORS.zetaViolet },
  { num: '第三招', title: '两头夹击 · 挤掉大怪兽', accent: COLORS.criticalGold },
  { num: '第四招', title: '找甜点 · 所有零点归队', accent: COLORS.harmonicGreen },
];

const ROGUE_DOTS = [
  { y: 58, initOffset: 54 },
  { y: 112, initOffset: -62 },
  { y: 168, initOffset: 44 },
  { y: 224, initOffset: -48 },
  { y: 280, initOffset: 58 },
];

export const Scene6ProofMethod: React.FC<SceneProps> = ({
  durationInFrames = 1800,
  globalStartFrame = 5500,
  totalDurationFrames = 8100,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;

  // Exact timings for the 6 plain-language narration lines in 'proofMethod':
  // 0: Step 1 - Don't chase infinite zeros; watch prime waves instead
  // 1: Step 1 - Keep waves inside safe water level -> no off-line zeros possible
  // 2: Step 2 - Curves can be sliced (differentiated), but integers are hard bricks
  // 3: Step 2 - Relay magnifying glasses: pass prime info through m stages -> amplify flaw m times
  // 4: Step 3 - Sandwich press: ceiling down + floor up -> giant unknown monster cancels out!
  // 5: Step 4 - Sweet spot slider: balance power vs wear at golden step -> lock all zeros onto 0.5!
  const lines = useMemo(() => getSceneLineTimings('proofMethod'), []);
  const l1Start = lines[1]?.startFrame ?? Math.round(durationInFrames * 0.16);
  const l2Start = lines[2]?.startFrame ?? Math.round(durationInFrames * 0.32);
  const l3Start = lines[3]?.startFrame ?? Math.round(durationInFrames * 0.48);
  const l4Start = lines[4]?.startFrame ?? Math.round(durationInFrames * 0.66);
  const l5Start = lines[5]?.startFrame ?? Math.round(durationInFrames * 0.83);

  const headerIn = spring({ frame, fps, config: SPRING_SMOOTH });

  const activeStep =
    frame >= l5Start - 8
      ? 3
      : frame >= l4Start - 8
        ? 2
        : frame >= l2Start - 8
          ? 1
          : 0;

  // Crossfade opacities for the 4 vivid stages
  const stage0Op = interpolate(frame, [0, 18, l2Start - 16, l2Start + 4], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stage1Op = interpolate(
    frame,
    [l2Start - 8, l2Start + 14, l4Start - 16, l4Start + 4],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const stage2Op = interpolate(
    frame,
    [l4Start - 8, l4Start + 14, l5Start - 16, l5Start + 4],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const stage3Op = interpolate(frame, [l5Start - 8, l5Start + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- STAGE 0 animations (Spotlight chasing stars + Ocean wave floodwall) ---
  const searchScroll = (frame * 1.9) % 52;
  const searchCount = Math.min(
    10,
    interpolate(frame, [10, l1Start], [0.1, 10], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const wavePanelIn = spring({ frame: frame - (l1Start - 10), fps, config: SPRING_SMOOTH });
  const wallDraw = interpolate(frame, [l1Start, l1Start + 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const wavePhase = frame * 0.14;
  const rogueReject = interpolate(frame, [l1Start + 55, l1Start + 110], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Live animated ocean wave inside safe floodwalls
  const liveWavePath = useMemo(() => {
    const pts: string[] = [];
    const n = 90;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = 44 + u * 540;
      const env = 16 + 70 * Math.sqrt(u);
      const ripple =
        Math.sin(u * 20 - wavePhase) * 0.48 +
        Math.cos(u * 34 + wavePhase * 0.7) * 0.25 +
        Math.sin(u * 52 - wavePhase * 1.2) * 0.14;
      const y = 168 - ripple * env * 0.72;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [wavePhase]);

  const floodwallPaths = useMemo(() => {
    const up: string[] = [];
    const down: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 44 + u * 540;
      const env = 16 + 70 * Math.sqrt(u);
      up.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(168 - env).toFixed(1)}`);
      down.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(168 + env).toFixed(1)}`);
    }
    const downRev = [...down]
      .reverse()
      .map((s) => s.replace(/^M/, 'L'))
      .join(' ');
    return {
      up: up.join(' '),
      down: down.join(' '),
      fill: `${up.join(' ')} L 584 254 ${downRev} Z`,
    };
  }, []);

  // --- STAGE 1 animations (Ribbon slice vs Brick bounce + Relay Magnifying Glass beam) ---
  const topCompareIn = spring({ frame: frame - (l2Start - 2), fps, config: SPRING_SMOOTH });
  const bladeSwing = Math.sin((frame - l2Start) * 0.16);
  const brickBounce = Math.abs(Math.sin((frame - l2Start) * 0.22));
  const relayIn = spring({ frame: frame - (l3Start - 6), fps, config: SPRING_SMOOTH });
  // Beam travels smoothly across 4 magnifying lenses from l3Start to l3Start + 210
  const beamT = interpolate(frame, [l3Start + 6, l3Start + 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const speckX = 110 + beamT * 1410;
  // Speck visibly grows as it crosses each lens at x = 350, 680, 1010, 1340
  const lensPositions = [350, 680, 1010, 1340];
  const passedLenses = lensPositions.reduce(
    (acc, lx) => acc + interpolate(speckX, [lx - 35, lx + 35], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    0,
  );
  const speckRadius = 8 + passedLenses * 7.5; // grows from 8px -> 38px!

  // --- STAGE 2 animations (Hydraulic Ceiling + Floor Crushing Giant Monster) ---
  const pressIn = spring({ frame: frame - (l4Start - 4), fps, config: SPRING_SMOOTH });
  const clampT = interpolate(frame, [l4Start + 35, l4Start + 145], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const poofT = interpolate(frame, [l4Start + 142, l4Start + 188], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const monsterShake =
    clampT > 0.45 && poofT < 0.25 ? Math.sin(frame * 2.4) * 6 * clampT : 0;
  const monsterOpacity = 1 - poofT;
  const payoffPop = spring({ frame: frame - (l4Start + 168), fps, config: SPRING_SNAPPY });

  // --- STAGE 3 animations (Sweet-Spot Slider + Rogue Zeros Snapping Home) ---
  // Slider sweeps smoothly: 0.15 -> 0.88 (too much wear!) -> snaps back to golden 0.62!
  const sliderVal = interpolate(
    frame,
    [l5Start + 6, l5Start + 70, l5Start + 125, l5Start + 160],
    [0.14, 0.88, 0.62, 0.62],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );
  const isLockedSweet = frame >= l5Start + 122;
  const sweetPop = spring({ frame: frame - (l5Start + 122), fps, config: SPRING_SNAPPY });
  const wallCloseT = interpolate(frame, [l5Start + 118, l5Start + 195], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Live power vs wear bar metrics driven by sliderVal
  const powerPct = Math.min(96, sliderVal * 102);
  const wearPct = Math.min(98, sliderVal * sliderVal * 116);
  const netMarginGood = sliderVal >= 0.48 && sliderVal <= 0.72;

  // Dual curve coordinates for Stage 3 mini-chart
  const dualCurve = useMemo(() => {
    const lin: string[] = [];
    const quad: string[] = [];
    const x0 = 64;
    const x1 = 790;
    const y0 = 248;
    const h = 196;
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const x = x0 + u * (x1 - x0);
      lin.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(y0 - u * 0.7 * h).toFixed(1)}`);
      quad.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(y0 - u * u * 0.96 * h).toFixed(1)}`);
    }
    return { lin: lin.join(' '), quad: quad.join(' '), x0, x1, y0, h };
  }, []);

  const markerX = dualCurve.x0 + sliderVal * (dualCurve.x1 - dualCurve.x0);
  const markerYLin = dualCurve.y0 - sliderVal * 0.7 * dualCurve.h;
  const markerYQuad = dualCurve.y0 - sliderVal * sliderVal * 0.96 * dualCurve.h;

  return (
    <MathStage
      chapterNumber="06"
      chapterTitle="大白话看懂证明：他们是怎么攻克黎曼猜想的？"
      globalProgress={Math.min(1, (globalStartFrame + frame) / totalDurationFrames)}
    >
      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 128 : 96,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * 16}px)`,
        }}
      >
        <div style={{ fontSize: isPortrait ? 46 : 42, fontWeight: 800, letterSpacing: 0.5, lineHeight: 1.25 }}>
          听起来高深，其实核心就四招：
          {isPortrait && <br />}
          <span style={{ color: COLORS.criticalGold }}>反着查 → 接力放大 → 两头夹击 → 找甜点</span>
        </div>
      </div>

      {/* 4-step Visual Progress Strip */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 266 : 168,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          display: 'grid',
          gridTemplateColumns: isPortrait ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          gap: isPortrait ? 12 : 16,
        }}
      >
        {STEPS.map((s, idx) => {
          const isActive = idx === activeStep;
          const isDone = idx < activeStep;
          return (
            <div
              key={s.num}
              style={{
                padding: isPortrait ? '13px 18px' : '13px 20px',
                borderRadius: 16,
                backgroundColor: isActive ? 'rgba(15, 23, 46, 0.95)' : COLORS.bgPanel,
                border: isActive
                  ? `1.5px solid ${s.accent}`
                  : `1px solid ${COLORS.borderSubtle}`,
                boxShadow: isActive ? `0 0 24px ${s.accent}33` : 'none',
                opacity: isActive ? 1 : isDone ? 0.72 : 0.4,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span
                style={{
                  fontSize: isPortrait ? 23 : 18,
                  fontWeight: 800,
                  color: isDone ? COLORS.harmonicGreen : s.accent,
                  flexShrink: 0,
                }}
              >
                {isDone ? '✓' : s.num}
              </span>
              <span
                style={{
                  fontSize: isPortrait ? 24 : 19,
                  fontWeight: isActive ? 800 : 600,
                  color: COLORS.textPrimary,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {s.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* STAGE 0 (Lines 0–1): 反着查 — 大海捞针 vs 盯住海浪「安全水位」           */}
      {/* ===================================================================== */}
      {stage0Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 418 : 254,
            left: isPortrait ? 34 : 64,
            right: isPortrait ? 34 : 64,
            height: isPortrait ? 1236 : 644,
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '0.86fr 210px 1.14fr',
            gridTemplateRows: isPortrait ? '0.96fr 88px 1.12fr' : undefined,
            alignItems: 'center',
            gap: isPortrait ? 12 : 18,
            opacity: stage0Op,
          }}
        >
          {/* Left: Endless Starry Zero Hunt */}
          <div
            style={{
              height: '100%',
              padding: isPortrait ? '22px 28px' : '28px 32px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1px solid ${COLORS.poleCoral}55`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-block',
                  padding: isPortrait ? '7px 18px' : '6px 14px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(251, 113, 133, 0.16)',
                  color: COLORS.poleCoral,
                  fontSize: isPortrait ? 24 : 17,
                  fontWeight: 800,
                }}
              >
                ✗ 老办法：硬查零点（行不通）
              </div>
              <div style={{ fontSize: isPortrait ? 38 : 32, fontWeight: 800, marginTop: 10 }}>
                大海捞针，永远数不到头
              </div>
            </div>

            <svg width="100%" height="360" viewBox="0 0 540 360">
              <defs>
                <clipPath id="starTubeClip">
                  <rect x="110" y="16" width="320" height="310" rx="18" />
                </clipPath>
                <radialGradient id="spotGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={COLORS.primeCyan} stopOpacity="0.32" />
                  <stop offset="100%" stopColor={COLORS.primeCyan} stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect
                x="110"
                y="16"
                width="320"
                height="310"
                rx="18"
                fill="rgba(10, 18, 40, 0.85)"
                stroke="rgba(148, 163, 184, 0.25)"
              />
              <g clipPath="url(#starTubeClip)">
                <line x1="270" y1="16" x2="270" y2="326" stroke={COLORS.criticalGold} strokeWidth="2.5" opacity="0.7" />
                {/* Scrolling endless zeros */}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                  const cy = 340 - ((i * 52 + searchScroll) % 380);
                  return (
                    <g key={i}>
                      <circle cx="270" cy={cy} r="13" fill="none" stroke={COLORS.criticalGold} opacity="0.35" />
                      <circle cx="270" cy={cy} r="6" fill={COLORS.criticalGold} />
                    </g>
                  );
                })}
                {/* Sweeping spotlight */}
                <circle
                  cx={270 + Math.sin(frame * 0.09) * 75}
                  cy={165 + Math.cos(frame * 0.07) * 80}
                  r="76"
                  fill="url(#spotGlow)"
                />
              </g>
              {/* Live hopeless counter */}
              <rect x={isPortrait ? 58 : 98} y="250" width={isPortrait ? 424 : 344} height={isPortrait ? 58 : 52} rx="12" fill="rgba(5, 8, 20, 0.92)" stroke={COLORS.poleCoral} strokeWidth="1.5" />
              <text x="270" y="287" textAnchor="middle" fill={COLORS.poleCoral} fontSize={isPortrait ? 25 : 19} fontWeight="800" fontFamily={FONTS.mono}>
                已查 {searchCount.toFixed(1)} 万亿个 → 还有 ∞ 个！
              </text>
            </svg>

            <div style={{ fontSize: isPortrait ? 25 : 19, color: COLORS.textSecondary, textAlign: 'center', fontWeight: isPortrait ? 600 : 400 }}>
              就算全球超算一起跑，也永远查不完无穷多个零点
            </div>
          </div>

          {/* Center Animated Direction Bridge */}
          <div
            style={{
              display: 'flex',
              flexDirection: isPortrait ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isPortrait ? 24 : 16,
              opacity: wavePanelIn,
              transform: `scale(${0.86 + 0.14 * wavePanelIn})`,
            }}
          >
            <div
              style={{
                padding: '12px 24px',
                borderRadius: 16,
                backgroundColor: 'rgba(56, 189, 248, 0.16)',
                border: `1.5px solid ${COLORS.primeCyan}`,
                color: COLORS.primeCyan,
                fontSize: isPortrait ? 28 : 22,
                fontWeight: 800,
                textAlign: 'center',
              }}
            >
              反着查！
            </div>
            {/* Flowing animated chevrons */}
            <div
              style={{
                display: 'flex',
                gap: 6,
                transform: isPortrait ? 'rotate(90deg)' : undefined,
              }}
            >
              {[0, 1, 2].map((i) => {
                const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.18 - i * 0.9));
                return (
                  <span
                    key={i}
                    style={{
                      fontSize: 38,
                      fontWeight: 900,
                      color: COLORS.harmonicGreen,
                      opacity: pulse,
                    }}
                  >
                    ❯
                  </span>
                );
              })}
            </div>
            <div style={{ fontSize: isPortrait ? 27 : 18, fontWeight: isPortrait ? 700 : 400, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 1.45 }}>
              {isPortrait ? '不追星星，改看海浪有多高！' : <>不追星星<br />改看海浪有多高！</>}
            </div>
          </div>

          {/* Right: Prime Ocean Wave + Safe Water Level Floodwall */}
          <div
            style={{
              height: '100%',
              padding: isPortrait ? '22px 28px' : '28px 34px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1.5px solid ${COLORS.harmonicGreen}88`,
              boxShadow: `0 18px 46px rgba(0, 0, 0, 0.45), 0 0 32px ${COLORS.harmonicGreenGlow}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: 0.25 + 0.75 * wavePanelIn,
              transform: `translateY(${(1 - wavePanelIn) * 20}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div
                  style={{
                    display: 'inline-block',
                    padding: isPortrait ? '7px 18px' : '6px 14px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(52, 211, 153, 0.16)',
                    color: COLORS.harmonicGreen,
                    fontSize: isPortrait ? 24 : 17,
                    fontWeight: 800,
                  }}
                >
                  ✓ 新思路：盯住素数「安全水位」
                </div>
                <div style={{ fontSize: isPortrait ? 36 : 32, fontWeight: 800, marginTop: 10 }}>
                  海浪冲不破防波堤 ＝ 外面绝无跑偏零点！
                </div>
              </div>
            </div>

            <svg width="100%" height={isPortrait ? 330 : 360} viewBox="0 0 640 360">
              {/* Calm centerline */}
              <line x1="44" y1="168" x2="594" y2="168" stroke={COLORS.gridAxis} strokeWidth="1.5" strokeDasharray="6 6" />

              {/* Safe floodwall fill */}
              <path d={floodwallPaths.fill} fill="rgba(52, 211, 153, 0.14)" opacity={wallDraw} />
              {/* Top & Bottom emerald floodwalls */}
              <path
                d={floodwallPaths.up}
                fill="none"
                stroke={COLORS.harmonicGreen}
                strokeWidth="4"
                strokeDasharray="900"
                strokeDashoffset={900 * (1 - wallDraw)}
              />
              <path
                d={floodwallPaths.down}
                fill="none"
                stroke={COLORS.harmonicGreen}
                strokeWidth="4"
                strokeDasharray="900"
                strokeDashoffset={900 * (1 - wallDraw)}
              />

              {/* Live rippling prime wave */}
              <path
                d={liveWavePath}
                fill="none"
                stroke={COLORS.primeCyan}
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Labels */}
              <text x="48" y="42" fill={COLORS.primeCyan} fontSize={isPortrait ? 24 : 20} fontWeight="800">
                ≈ 素数的真实起伏波浪
              </text>
              <text x="404" y="64" fill={COLORS.harmonicGreen} fontSize={isPortrait ? 25 : 21} fontWeight="800">
                安全水位天花板
              </text>
              <text x={isPortrait ? 446 : 412} y="294" fill={COLORS.harmonicGreen} fontSize={isPortrait ? 25 : 21} fontWeight="800">
                安全水位地板
              </text>

              {/* Rogue off-line zero trying to cause a tsunami -> blocked! */}
              <g opacity={rogueReject}>
                <rect x={isPortrait ? 24 : 44} y="290" width={isPortrait ? 386 : 320} height={isPortrait ? 54 : 50} rx="12" fill="rgba(5, 8, 20, 0.9)" stroke={COLORS.criticalGold} strokeWidth="1.5" />
                <circle cx={isPortrait ? 54 : 76} cy="317" r="10" fill={COLORS.poleCoral} />
                <line x1={isPortrait ? 42 : 64} y1="305" x2={isPortrait ? 66 : 88} y2="329" stroke="#FFFFFF" strokeWidth="3" />
                <text x={isPortrait ? 76 : 98} y="325" fill={COLORS.textPrimary} fontSize={isPortrait ? 22 : 18} fontWeight="800">
                  没有失控巨浪 → 绝无跑偏零点！
                </text>
              </g>
            </svg>

            <div style={{ fontSize: isPortrait ? 24 : 19, color: COLORS.textSecondary, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>呼应前面：零点跑偏就会掀巨浪</span>
              <span style={{ color: COLORS.textMuted, fontSize: isPortrait ? 20 : 16 }}>（朗道判别法）</span>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 1 (Lines 2–3): 造放大镜 — 砖头切不动 → 接力放大镜流水线！         */}
      {/* ===================================================================== */}
      {stage1Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 418 : 254,
            left: isPortrait ? 34 : 64,
            right: isPortrait ? 34 : 64,
            height: isPortrait ? 1236 : 644,
            display: 'flex',
            flexDirection: 'column',
            gap: isPortrait ? 16 : 20,
            opacity: stage1Op,
          }}
        >
          {/* Top Compact Visual Analogy: Ribbon vs Hard Bricks */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isPortrait ? '1fr' : '1fr 1fr',
              gap: isPortrait ? 14 : 24,
              height: isPortrait ? 336 : 174,
              opacity: topCompareIn,
              transform: `translateY(${(1 - topCompareIn) * 18}px)`,
            }}
          >
            {/* Soft Curve Ribbon */}
            <div
              style={{
                padding: isPortrait ? '18px 26px' : '20px 28px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1px solid ${COLORS.primeCyan}55`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 18,
              }}
            >
              <div>
                <div style={{ fontSize: isPortrait ? 32 : 24, fontWeight: 800, color: COLORS.primeCyan }}>
                  曲线世界：像柔软丝带
                </div>
                <div style={{ fontSize: isPortrait ? 25 : 19, color: COLORS.textSecondary, marginTop: 8, lineHeight: 1.4 }}>
                  可以反复「切片求导」，轻松把微小破绽放大抓现形！
                </div>
              </div>
              <svg width="210" height="110" viewBox="0 0 210 110" style={{ flexShrink: 0 }}>
                <path
                  d="M 12 65 Q 55 15, 105 55 T 198 48"
                  fill="none"
                  stroke={COLORS.primeCyan}
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* Animated slicing lines */}
                {[55, 105, 155].map((sx, idx) => (
                  <line
                    key={sx}
                    x1={sx}
                    y1={14 + Math.sin(bladeSwing + idx) * 6}
                    x2={sx}
                    y2={96 + Math.sin(bladeSwing + idx) * 6}
                    stroke={COLORS.harmonicGreen}
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                ))}
                <text x="105" y="106" textAnchor="middle" fill={COLORS.harmonicGreen} fontSize={isPortrait ? 19 : 15} fontWeight="800">
                  ✓ 轻松切开放大
                </text>
              </svg>
            </div>

            {/* Hard Integer Bricks */}
            <div
              style={{
                padding: isPortrait ? '18px 26px' : '20px 28px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1px solid ${COLORS.poleCoral}55`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 18,
              }}
            >
              <div>
                <div style={{ fontSize: isPortrait ? 32 : 24, fontWeight: 800, color: COLORS.poleCoral }}>
                  整数世界：像坚硬砖头
                </div>
                <div style={{ fontSize: isPortrait ? 25 : 19, color: COLORS.textSecondary, marginTop: 8, lineHeight: 1.4 }}>
                  2、3、5、7 是一块块孤立硬砖，刀切不动，卡了 167 年！
                </div>
              </div>
              <svg width="220" height="110" viewBox="0 0 220 110" style={{ flexShrink: 0 }}>
                {[2, 3, 5, 7].map((p, idx) => (
                  <g key={p} transform={`translate(${10 + idx * 52}, 44)`}>
                    <rect
                      width="42"
                      height="40"
                      rx="8"
                      fill="rgba(251, 113, 133, 0.16)"
                      stroke={COLORS.poleCoral}
                      strokeWidth="2"
                    />
                    <text
                      x="21"
                      y="27"
                      textAnchor="middle"
                      fill={COLORS.textPrimary}
                      fontSize="22"
                      fontWeight="800"
                      fontFamily={FONTS.mono}
                    >
                      {p}
                    </text>
                  </g>
                ))}
                {/* Bouncing red blade */}
                <g transform={`translate(110, ${22 - brickBounce * 12})`}>
                  <line x1="-18" y1="-8" x2="18" y2="12" stroke={COLORS.criticalGold} strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="0" cy="14" r={3 + brickBounce * 4} fill={COLORS.criticalGold} opacity={1 - brickBounce * 0.6} />
                </g>
                <text x="110" y="106" textAnchor="middle" fill={COLORS.poleCoral} fontSize={isPortrait ? 19 : 15} fontWeight="800">
                  ✗ 硬砖头切不动！
                </text>
              </svg>
            </div>
          </div>

          {/* Bottom Hero Animation: Relay Magnifying Glass Pipeline */}
          <div
            style={{
              flex: 1,
              padding: isPortrait ? '22px 28px' : '26px 36px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1.5px solid ${COLORS.zetaViolet}88`,
              boxShadow: `0 18px 50px rgba(0, 0, 0, 0.45), 0 0 36px ${COLORS.zetaVioletGlow}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: relayIn,
              transform: `translateY(${(1 - relayIn) * 22}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: isPortrait ? 'column' : 'row',
                justifyContent: 'space-between',
                alignItems: isPortrait ? 'flex-start' : 'center',
                gap: isPortrait ? 6 : 0,
              }}
            >
              <div>
                <div style={{ fontSize: isPortrait ? 35 : 30, fontWeight: 800, color: COLORS.textPrimary }}>
                  Alpöge × Claude 奇招：造一串
                  <span style={{ color: COLORS.criticalGold }}>「接力放大镜」</span>！
                </div>
              </div>
              <div style={{ fontSize: isPortrait ? 22 : 17, color: COLORS.textMuted }}>
                专业名词：链式西塔提升（Chaining Theta Lifts）
              </div>
            </div>

            {/* Portrait: Tall Vertical Optical Magnifying Pipeline SVG | Landscape: Horizontal */}
            {isPortrait ? (
              <svg width="100%" height="640" viewBox="0 0 900 690">
                {(() => {
                  const vLenses = [165, 300, 435, 570];
                  const vSpeckY = 58 + beamT * 585;
                  const vPassed = vLenses.reduce(
                    (acc, ly) =>
                      acc +
                      interpolate(vSpeckY, [ly - 28, ly + 28], [0, 1], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      }),
                    0,
                  );
                  const vRad = 10 + vPassed * 9;
                  const labels = ['第 1 级放大镜', '第 2 级放大镜', '第 3 级放大镜', '第 m 级放大镜'];
                  const mults = ['放大 ×1', '放大 ×2', '放大 ×3', '放大 ×m ！'];
                  return (
                    <>
                      <line x1="450" y1="50" x2="450" y2="655" stroke="rgba(167, 139, 250, 0.25)" strokeWidth="10" strokeLinecap="round" />
                      <line x1="450" y1="50" x2="450" y2={vSpeckY} stroke={COLORS.zetaViolet} strokeWidth="10" strokeLinecap="round" />

                      <text x="345" y="64" textAnchor="end" fill={COLORS.textSecondary} fontSize="29" fontWeight="800">
                        微小破绽（看不清）→
                      </text>

                      {vLenses.map((ly, idx) => {
                        const hit = vSpeckY >= ly - 8;
                        const hitPulse = hit ? Math.max(0, 1 - Math.abs(vSpeckY - ly) / 95) : 0;
                        const color = idx === 3 ? COLORS.harmonicGreen : COLORS.zetaViolet;
                        return (
                          <g key={ly}>
                            {hitPulse > 0.02 && (
                              <circle
                                cx="450"
                                cy={ly}
                                r={52 + (1 - hitPulse) * 44}
                                fill="none"
                                stroke={color}
                                strokeWidth="3.5"
                                opacity={hitPulse * 0.7}
                              />
                            )}
                            {/* Horizontal magnifying glass handle + elliptical lens */}
                            <line
                              x1="518"
                              y1={ly + 16}
                              x2="564"
                              y2={ly + 36}
                              stroke={hit ? COLORS.criticalGold : COLORS.textMuted}
                              strokeWidth="10"
                              strokeLinecap="round"
                            />
                            <ellipse
                              cx="450"
                              cy={ly}
                              rx="78"
                              ry="34"
                              fill={hit ? `${color}28` : 'rgba(15, 23, 46, 0.85)'}
                              stroke={hit ? color : COLORS.borderBright}
                              strokeWidth={hit ? '4.5' : '2.5'}
                            />
                            <text
                              x="335"
                              y={ly + 10}
                              textAnchor="end"
                              fill={hit ? COLORS.textPrimary : COLORS.textSecondary}
                              fontSize="31"
                              fontWeight="800"
                            >
                              {labels[idx]}
                            </text>
                            <rect
                              x="582"
                              y={ly - 25}
                              width="196"
                              height="52"
                              rx="12"
                              fill={hit ? 'rgba(5, 8, 20, 0.92)' : 'rgba(5, 8, 20, 0.45)'}
                              stroke={hit ? (idx === 3 ? COLORS.harmonicGreen : COLORS.criticalGold) : COLORS.borderSubtle}
                              strokeWidth="2"
                            />
                            <text
                              x="680"
                              y={ly + 11}
                              textAnchor="middle"
                              fill={hit ? (idx === 3 ? COLORS.harmonicGreen : COLORS.criticalGold) : COLORS.textMuted}
                              fontSize="29"
                              fontWeight="800"
                            >
                              {mults[idx]}
                            </text>
                          </g>
                        );
                      })}

                      {/* Growing Red Flaw Orb */}
                      <circle cx="450" cy={vSpeckY} r={vRad * 1.6} fill={COLORS.poleCoral} opacity={0.24} />
                      <circle cx="450" cy={vSpeckY} r={vRad} fill={COLORS.poleCoral} stroke="#FFF1F2" strokeWidth="3.5" />
                      {vPassed > 3.2 && (
                        <text x="530" y={Math.min(660, vSpeckY + 12)} fill={COLORS.poleCoral} fontSize="34" fontWeight="800">
                          ← 原形毕露！
                        </text>
                      )}
                    </>
                  );
                })()}
              </svg>
            ) : (
            <svg width="100%" height="295" viewBox="0 0 1680 295">
              {/* Glowing optical track */}
              <line x1="90" y1="138" x2="1560" y2="138" stroke="rgba(167, 139, 250, 0.25)" strokeWidth="8" strokeLinecap="round" />
              <line
                x1="90"
                y1="138"
                x2={speckX}
                y2="138"
                stroke={COLORS.zetaViolet}
                strokeWidth="8"
                strokeLinecap="round"
              />

              {/* Start label */}
              <text x="110" y="70" textAnchor="middle" fill={COLORS.textSecondary} fontSize="20" fontWeight="700">
                微小破绽
              </text>
              <text x="110" y="96" textAnchor="middle" fill={COLORS.textMuted} fontSize="16">
                （小到看不清）
              </text>

              {/* 4 Magnifying Glass Lenses */}
              {lensPositions.map((lx, idx) => {
                const hit = speckX >= lx - 10;
                const hitPulse = hit
                  ? Math.max(0, 1 - Math.abs(speckX - lx) / 140)
                  : 0;
                const labels = ['第 1 级放大镜', '第 2 级放大镜', '第 3 级放大镜', '第 m 级放大镜'];
                const mults = ['放大 ×1', '放大 ×2', '放大 ×3', '放大 ×m ！'];
                const color = idx === 3 ? COLORS.harmonicGreen : COLORS.zetaViolet;
                return (
                  <g key={lx}>
                    {/* Shockwave pulse on pass */}
                    {hitPulse > 0.02 && (
                      <circle
                        cx={lx}
                        cy={138}
                        r={54 + (1 - hitPulse) * 42}
                        fill="none"
                        stroke={color}
                        strokeWidth="3"
                        opacity={hitPulse * 0.7}
                      />
                    )}
                    {/* Magnifying glass handle */}
                    <line
                      x1={lx + 38}
                      y1={176}
                      x2={lx + 64}
                      y2={204}
                      stroke={hit ? COLORS.criticalGold : COLORS.textMuted}
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    {/* Magnifying glass lens */}
                    <ellipse
                      cx={lx}
                      cy={138}
                      rx="36"
                      ry="58"
                      fill={hit ? `${color}28` : 'rgba(15, 23, 46, 0.85)'}
                      stroke={hit ? color : COLORS.borderBright}
                      strokeWidth={hit ? '4' : '2.5'}
                    />
                    {/* Top label */}
                    <text
                      x={lx}
                      y="52"
                      textAnchor="middle"
                      fill={hit ? COLORS.textPrimary : COLORS.textSecondary}
                      fontSize="21"
                      fontWeight="800"
                    >
                      {labels[idx]}
                    </text>
                    {/* Bottom multiplier badge */}
                    <rect
                      x={lx - 62}
                      y="224"
                      width="124"
                      height="38"
                      rx="10"
                      fill={hit ? 'rgba(5, 8, 20, 0.92)' : 'rgba(5, 8, 20, 0.45)'}
                      stroke={hit ? (idx === 3 ? COLORS.harmonicGreen : COLORS.criticalGold) : COLORS.borderSubtle}
                      strokeWidth="1.5"
                    />
                    <text
                      x={lx}
                      y="249"
                      textAnchor="middle"
                      fill={hit ? (idx === 3 ? COLORS.harmonicGreen : COLORS.criticalGold) : COLORS.textMuted}
                      fontSize="19"
                      fontWeight="800"
                    >
                      {mults[idx]}
                    </text>
                  </g>
                );
              })}

              {/* Traveling Growing Flaw Orb! */}
              <g>
                <circle
                  cx={speckX}
                  cy={138}
                  r={speckRadius * 1.65}
                  fill={COLORS.poleCoral}
                  opacity={0.22}
                />
                <circle
                  cx={speckX}
                  cy={138}
                  r={speckRadius}
                  fill={COLORS.poleCoral}
                  stroke="#FFF1F2"
                  strokeWidth="3"
                />
                {passedLenses > 3.2 && (
                  <text
                    x={Math.min(1560, speckX)}
                    y="72"
                    textAnchor="middle"
                    fill={COLORS.poleCoral}
                    fontSize="24"
                    fontWeight="800"
                  >
                    原形毕露！
                  </text>
                )}
              </g>
            </svg>
            )}

            <div
              style={{
                padding: '12px 22px',
                borderRadius: 14,
                backgroundColor: 'rgba(5, 8, 20, 0.72)',
                border: `1px solid ${COLORS.borderSubtle}`,
                fontSize: isPortrait ? 24 : 20,
                color: COLORS.textSecondary,
                display: 'flex',
                flexDirection: isPortrait ? 'column' : 'row',
                justifyContent: 'space-between',
                gap: isPortrait ? 6 : 0,
              }}
            >
              <span>核心直觉：哪怕素数破绽小到肉眼看不见，连过 m 级放大镜也会滚成庞然大物！</span>
              <span style={{ color: COLORS.criticalGold, fontWeight: 700 }}>每多过一级 → 破绽放大 1 倍</span>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 2 (Line 4): 两头夹击 — 液压天花板 + 铁地板挤爆「超级大怪兽」！     */}
      {/* ===================================================================== */}
      {stage2Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 418 : 254,
            left: isPortrait ? 34 : 64,
            right: isPortrait ? 34 : 64,
            height: isPortrait ? 1236 : 644,
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '1.16fr 0.84fr',
            gridTemplateRows: isPortrait ? '1.12fr 0.88fr' : undefined,
            gap: isPortrait ? 18 : 28,
            opacity: stage2Op,
          }}
        >
          {/* Left: Dramatic Hydraulic Sandwich Press Animation */}
          <div
            style={{
              padding: isPortrait ? '22px 26px' : '24px 30px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1px solid ${COLORS.borderBright}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: pressIn,
            }}
          >
            <div style={{ fontSize: isPortrait ? 33 : 28, fontWeight: 800, color: COLORS.textPrimary }}>
              算不出中间的「超级大数」？上下一挤直接抵消！
            </div>

            <svg width="100%" height={isPortrait ? 560 : 520} viewBox="0 0 920 520">
              {/* Top Ceiling Hydraulic Piston descending */}
              <g transform={`translate(0, ${clampT * 88})`}>
                {/* Piston rods */}
                <rect x="240" y="-110" width="28" height="128" fill="#475569" />
                <rect x="652" y="-110" width="28" height="128" fill="#475569" />
                {/* Heavy ceiling beam */}
                <rect
                  x="30"
                  y="10"
                  width="860"
                  height="102"
                  rx="18"
                  fill="rgba(56, 189, 248, 0.18)"
                  stroke={COLORS.primeCyan}
                  strokeWidth="3"
                />
                <text x="64" y="54" fill={COLORS.primeCyan} fontSize={isPortrait ? 28 : 24} fontWeight="800">
                  ▼ 上压天花板（定理 1 &amp; 2）
                </text>
                <text x="64" y="92" fill={COLORS.textPrimary} fontSize={isPortrait ? 25 : 21} fontWeight="700">
                  上限 ＝【大怪兽】− m 倍破绽 + 小损耗
                </text>
                <text x="860" y="70" textAnchor="end" fill={COLORS.primeCyan} fontSize={isPortrait ? 24 : 20} fontWeight="800">
                  破绽越大压越低 ↓
                </text>
              </g>

              {/* Center Giant Unknown Monster (shakes & poofs away!) */}
              {monsterOpacity > 0.02 && (
                <g
                  opacity={monsterOpacity}
                  transform={`translate(${monsterShake}, 0) scale(${1 - poofT * 0.28})`}
                  style={{ transformOrigin: '460px 260px' }}
                >
                  <rect
                    x="150"
                    y="192"
                    width="620"
                    height="136"
                    rx="24"
                    fill="rgba(167, 139, 250, 0.22)"
                    stroke={COLORS.zetaViolet}
                    strokeWidth="3"
                    strokeDasharray="10 6"
                  />
                  <text x="460" y="248" textAnchor="middle" fill={COLORS.criticalGold} fontSize={isPortrait ? 38 : 34} fontWeight="800">
                    👾 算不出来的超级大怪兽
                  </text>
                  <text x="460" y="294" textAnchor="middle" fill={COLORS.textSecondary} fontSize={isPortrait ? 25 : 21}>
                    极其庞大的未知主项（h_main）— 根本不用算它！
                  </text>
                </g>
              )}

              {/* Poof / Cancel explosion burst */}
              {poofT > 0.02 && (
                <g>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const dist = 40 + poofT * 140;
                    return (
                      <circle
                        key={deg}
                        cx={460 + Math.cos(rad) * dist * 1.8}
                        cy={260 + Math.sin(rad) * dist * 0.55}
                        r={10 * (1 - poofT * 0.65)}
                        fill={COLORS.criticalGold}
                        opacity={Math.max(0, 1 - poofT * 0.9)}
                      />
                    );
                  })}
                  <rect
                    x="180"
                    y="218"
                    width="560"
                    height="84"
                    rx="18"
                    fill="rgba(5, 8, 20, 0.94)"
                    stroke={COLORS.harmonicGreen}
                    strokeWidth="2.5"
                    opacity={Math.min(1, poofT * 1.4)}
                  />
                  <text
                    x="460"
                    y="272"
                    textAnchor="middle"
                    fill={COLORS.harmonicGreen}
                    fontSize={isPortrait ? 34 : 30}
                    fontWeight="800"
                    opacity={Math.min(1, poofT * 1.4)}
                  >
                    ✨ 两边都有它 · 直接抵消消失！
                  </text>
                </g>
              )}

              {/* Bottom Floor Hydraulic Piston rising */}
              <g transform={`translate(0, ${-clampT * 88})`}>
                <rect x="240" y="504" width="28" height="128" fill="#475569" />
                <rect x="652" y="504" width="28" height="128" fill="#475569" />
                <rect
                  x="30"
                  y="408"
                  width="860"
                  height="102"
                  rx="18"
                  fill="rgba(167, 139, 250, 0.18)"
                  stroke={COLORS.zetaViolet}
                  strokeWidth="3"
                />
                <text x="64" y="452" fill={COLORS.zetaViolet} fontSize={isPortrait ? 28 : 24} fontWeight="800">
                  ▲ 下托铁地板（定理 3）
                </text>
                <text x="64" y="490" fill={COLORS.textPrimary} fontSize={isPortrait ? 25 : 21} fontWeight="700">
                  下限 ＝【大怪兽】− 小损耗
                </text>
                <text x="860" y="468" textAnchor="end" fill={COLORS.zetaViolet} fontSize={isPortrait ? 24 : 20} fontWeight="800">
                  好比「非零整数 ≥ 1」↑
                </text>
              </g>
            </svg>
          </div>

          {/* Right: Super Clean Plain-Language Cancellation Takeaway */}
          <div
            style={{
              padding: isPortrait ? '24px 30px' : '32px 34px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1.5px solid ${COLORS.criticalGold}88`,
              boxShadow: `0 20px 52px rgba(0, 0, 0, 0.48), 0 0 36px ${COLORS.criticalGoldGlow}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: isPortrait ? 18 : 24,
              opacity: 0.25 + 0.75 * payoffPop,
              transform: `scale(${0.92 + 0.08 * payoffPop})`,
            }}
          >
            <div style={{ fontSize: isPortrait ? 31 : 24, color: COLORS.criticalGold, fontWeight: 800 }}>
              就像两个人站在同一块巨石上比身高：
            </div>
            <div style={{ fontSize: isPortrait ? 26 : 21, color: COLORS.textSecondary, lineHeight: 1.5 }}>
              巨石到底有多高根本无所谓——只要把两边相同的<strong style={{ color: COLORS.poleCoral }}>「大怪兽」</strong>同时减掉，立刻就能看清真相！
            </div>

            {/* Visual pill equation */}
            <div
              style={{
                padding: isPortrait ? '18px 20px' : '20px 22px',
                borderRadius: 18,
                backgroundColor: 'rgba(5, 8, 20, 0.86)',
                border: `1px solid ${COLORS.borderBright}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: isPortrait ? 26 : 22,
                fontWeight: 800,
                textAlign: 'center',
              }}
            >
              <div>
                <span style={{ textDecoration: 'line-through', color: COLORS.poleCoral }}>大怪兽</span>
                {' − 小损耗  ≤  '}
                <span style={{ textDecoration: 'line-through', color: COLORS.poleCoral }}>大怪兽</span>
                {' − m倍破绽 + 小损耗'}
              </div>
            </div>

            <div style={{ textAlign: 'center', fontSize: isPortrait ? 32 : 28, color: COLORS.harmonicGreen, fontWeight: 800 }}>
              ⇓ 直接约掉大怪兽 ⇓
            </div>

            <div
              style={{
                padding: isPortrait ? '20px 26px' : '24px 26px',
                borderRadius: 20,
                backgroundColor: 'rgba(52, 211, 153, 0.16)',
                border: `2px solid ${COLORS.harmonicGreen}`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: isPortrait ? 44 : 34, fontWeight: 800, color: COLORS.harmonicGreen }}>
                m 倍破绽 ≤ 工具损耗
              </div>
              <div style={{ fontSize: isPortrait ? 26 : 20, color: COLORS.textPrimary, marginTop: 8, fontWeight: 600 }}>
                破绽被天花板和地板死死锁住了！
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 3 (Line 5): 找甜点 — 动态滑块找到最划算级数 → 所有零点乖乖归队！   */}
      {/* ===================================================================== */}
      {stage3Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 418 : 254,
            left: isPortrait ? 34 : 64,
            right: isPortrait ? 34 : 64,
            height: isPortrait ? 1236 : 644,
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '1.18fr 0.82fr',
            gridTemplateRows: isPortrait ? '1.10fr 0.90fr' : undefined,
            gap: isPortrait ? 18 : 28,
            opacity: stage3Op,
          }}
        >
          {/* Left: Live Animated Slider + Power vs Wear Tug-of-War */}
          <div
            style={{
              padding: isPortrait ? '22px 28px' : '26px 34px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1px solid ${COLORS.borderBright}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: isPortrait ? 34 : 28, fontWeight: 800, color: COLORS.textPrimary }}>
                放大镜串几级最划算？精准停在「黄金甜点」！
              </div>
              <div style={{ fontSize: isPortrait ? 24 : 19, color: COLORS.textSecondary, marginTop: 6 }}>
                串太少抓不住破绽；串太多损耗暴涨；停在中间最划算！
              </div>
            </div>

            {/* Live Twin Comparison Bars */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ width: isPortrait ? 276 : 204, whiteSpace: 'nowrap', fontSize: isPortrait ? 25 : 19, fontWeight: 800, color: COLORS.harmonicGreen }}>
                  抓破绽威力 (稳步涨)
                </span>
                <div style={{ flex: 1, height: isPortrait ? 26 : 22, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.14)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${powerPct}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${COLORS.primeCyan}, ${COLORS.harmonicGreen})`,
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ width: isPortrait ? 276 : 204, whiteSpace: 'nowrap', fontSize: isPortrait ? 25 : 19, fontWeight: 800, color: COLORS.poleCoral }}>
                  工具损耗 (滚雪球)
                </span>
                <div style={{ flex: 1, height: isPortrait ? 26 : 22, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.14)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${wearPct}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${COLORS.criticalGold}, ${COLORS.poleCoral})`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Clean Visual Curve + Live Sliding Knob */}
            <svg width="100%" height={isPortrait ? 278 : 290} viewBox="0 0 860 290">
              <line x1="64" y1="248" x2="800" y2="248" stroke={COLORS.gridAxis} strokeWidth="2" />
              <line x1="64" y1="28" x2="64" y2="248" stroke={COLORS.gridAxis} strokeWidth="2" />

              {/* Curves */}
              <path d={dualCurve.quad} fill="none" stroke={COLORS.poleCoral} strokeWidth="4.5" />
              <path d={dualCurve.lin} fill="none" stroke={COLORS.harmonicGreen} strokeWidth="4.5" />

              <text x="604" y="54" fill={COLORS.poleCoral} fontSize={isPortrait ? 26 : 20} fontWeight="800">
                损耗越往后越吃亏
              </text>
              <text x="600" y="204" fill={COLORS.harmonicGreen} fontSize={isPortrait ? 26 : 20} fontWeight="800">
                抓破绽威力稳步涨
              </text>

              {/* Moving vertical cursor line */}
              <line
                x1={markerX}
                y1={Math.min(markerYLin, markerYQuad)}
                x2={markerX}
                y2="248"
                stroke={netMarginGood ? COLORS.criticalGold : COLORS.textSecondary}
                strokeWidth="2.5"
                strokeDasharray="6 5"
              />
              <circle cx={markerX} cy={markerYLin} r="9" fill={COLORS.harmonicGreen} />
              <circle cx={markerX} cy={markerYQuad} r="9" fill={COLORS.poleCoral} />

              {/* Interactive Slider Track on X Axis */}
              <circle
                cx={markerX}
                cy="248"
                r="14"
                fill={netMarginGood ? COLORS.criticalGold : COLORS.textPrimary}
                stroke="#050814"
                strokeWidth="3"
              />
              <text x="80" y="282" fill={COLORS.textMuted} fontSize={isPortrait ? 23 : 17} fontWeight="700">
                级数太少
              </text>
              <text x="795" y="282" textAnchor="end" fill={COLORS.poleCoral} fontSize={isPortrait ? 23 : 17} fontWeight="700">
                级数太多（太亏）
              </text>

              {/* Golden Sweet Spot Pop Banner */}
              {isLockedSweet && (
                <g opacity={sweetPop}>
                  <rect
                    x={markerX - (isPortrait ? 195 : 165)}
                    y={Math.min(markerYLin, markerYQuad) - 78}
                    width={isPortrait ? 390 : 330}
                    height={isPortrait ? 58 : 52}
                    rx="14"
                    fill="rgba(5, 8, 20, 0.94)"
                    stroke={COLORS.criticalGold}
                    strokeWidth="2.5"
                  />
                  <text
                    x={markerX}
                    y={Math.min(markerYLin, markerYQuad) - 41}
                    textAnchor="middle"
                    fill={COLORS.criticalGold}
                    fontSize={isPortrait ? 28 : 22}
                    fontWeight="800"
                  >
                    ★ 黄金甜点（约 √x 级）
                  </text>
                </g>
              )}
            </svg>

            <div
              style={{
                padding: '13px 20px',
                borderRadius: 14,
                backgroundColor: 'rgba(251, 191, 36, 0.14)',
                border: `1px solid ${COLORS.criticalGold}77`,
                fontSize: isPortrait ? 26 : 21,
                fontWeight: 800,
                color: COLORS.textPrimary,
                textAlign: 'center',
              }}
            >
              卡准最佳级数 → 素数波浪被彻底压进「安全水位」！
            </div>
          </div>

          {/* Right: Mischievous Zeros Snapping Back Onto 0.5 Golden Line! */}
          <div
            style={{
              padding: isPortrait ? '20px 28px' : '26px 32px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1.5px solid ${COLORS.harmonicGreen}88`,
              boxShadow: `0 20px 50px rgba(0, 0, 0, 0.5), 0 0 34px ${COLORS.harmonicGreenGlow}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: isPortrait ? 24 : 20, color: COLORS.harmonicGreen, fontWeight: 800 }}>
                防波墙合拢 · 终极锁定
              </div>
              <div style={{ fontSize: isPortrait ? 36 : 30, fontWeight: 800, marginTop: 4 }}>
                所有零点乖乖归队 0.5 金线！
              </div>
            </div>

            <svg width="100%" height={isPortrait ? 340 : 390} viewBox="0 0 480 390">
              {/* Critical strip box */}
              <rect
                x="76"
                y="18"
                width="328"
                height="324"
                rx="16"
                fill="rgba(167, 139, 250, 0.08)"
                stroke={COLORS.borderSubtle}
              />

              {/* Closing emerald exclusion shields from both sides */}
              <rect
                x="76"
                y="18"
                width={156 * wallCloseT}
                height="324"
                fill="rgba(52, 211, 153, 0.15)"
              />
              <rect
                x={404 - 156 * wallCloseT}
                y="18"
                width={156 * wallCloseT}
                height="324"
                fill="rgba(52, 211, 153, 0.15)"
              />
              <line
                x1={76 + 156 * wallCloseT}
                y1="18"
                x2={76 + 156 * wallCloseT}
                y2="342"
                stroke={COLORS.harmonicGreen}
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <line
                x1={404 - 156 * wallCloseT}
                y1="18"
                x2={404 - 156 * wallCloseT}
                y2="342"
                stroke={COLORS.harmonicGreen}
                strokeWidth="3"
                strokeDasharray="6 4"
              />

              {/* Golden 0.5 Critical Line */}
              <line x1="240" y1="14" x2="240" y2="346" stroke={COLORS.criticalGold} strokeWidth="4.5" />

              {/* Animated Zeros: pushed smoothly onto x = 240 and turning gold! */}
              {ROGUE_DOTS.map((d, idx) => {
                const wiggle = Math.sin(frame * 0.25 + idx * 1.4) * 8 * (1 - wallCloseT);
                const curX = 240 + d.initOffset * (1 - wallCloseT) + wiggle;
                const locked = wallCloseT > 0.88;
                return (
                  <g key={d.y}>
                    <circle
                      cx={curX}
                      cy={d.y}
                      r={locked ? 16 : 11}
                      fill="none"
                      stroke={locked ? COLORS.criticalGold : COLORS.poleCoral}
                      strokeWidth="2"
                      opacity={locked ? 0.55 : 0.4}
                    />
                    <circle
                      cx={curX}
                      cy={d.y}
                      r="7.5"
                      fill={locked ? COLORS.criticalGold : COLORS.poleCoral}
                    />
                  </g>
                );
              })}

              <text x="76" y="374" textAnchor="middle" fill={COLORS.textMuted} fontSize={isPortrait ? 24 : 18} fontFamily={FONTS.mono} fontWeight="700">
                0
              </text>
              <text x="240" y="378" textAnchor="middle" fill={COLORS.criticalGold} fontSize={isPortrait ? 28 : 22} fontWeight="800" fontFamily={FONTS.mono}>
                0.5 金色中轴线
              </text>
              <text x="404" y="374" textAnchor="middle" fill={COLORS.textMuted} fontSize={isPortrait ? 24 : 18} fontFamily={FONTS.mono} fontWeight="700">
                1
              </text>
            </svg>

            <div
              style={{
                width: '100%',
                padding: '15px 20px',
                borderRadius: 16,
                backgroundColor: 'rgba(52, 211, 153, 0.16)',
                border: `1.5px solid ${COLORS.harmonicGreen}`,
                textAlign: 'center',
                fontSize: isPortrait ? 28 : 22,
                fontWeight: 800,
                color: COLORS.harmonicGreen,
              }}
            >
              ✓ 167 年悬案告破：一个零点也跑不掉！
            </div>
          </div>
        </div>
      )}
    </MathStage>
  );
};
