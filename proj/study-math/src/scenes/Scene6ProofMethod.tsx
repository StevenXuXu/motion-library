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
  { num: '01', title: '问题转化 · 朗道判别法', accent: COLORS.primeCyan },
  { num: '02', title: '核心奇招 · 链式西塔提升', accent: COLORS.zetaViolet },
  { num: '03', title: '上下夹击 · 抵消主项 h_main', accent: COLORS.criticalGold },
  { num: '04', title: '黄金平衡 · m ≈ √x 锁死零点', accent: COLORS.harmonicGreen },
];

const LIFT_NODES = [
  { label: '模形式 f₀', sub: '复乘初始态', gain: '' },
  { label: 'θ 提升 #1', sub: '高维自守映射', gain: '+1·rem' },
  { label: 'θ 提升 #2', sub: '素数整除叠加', gain: '+2·rem' },
  { label: '···', sub: '迭代串联', gain: '···' },
  { label: 'θ 提升 #m', sub: '整除红利放大', gain: '+m·rem' },
];

export const Scene6ProofMethod: React.FC<SceneProps> = ({
  durationInFrames = 1739,
  globalStartFrame = 5500,
  totalDurationFrames = 8065,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exact timings for the 6 narration lines in 'proofMethod':
  // 0: Step 1 - Change track: bound prime distribution error instead of chasing infinite zeros
  // 1: Step 1 - Landau's criterion: square-root error bound rules out zeros off 0.5 line
  // 2: Step 2 - Function field Stepanov multiplicity via differentiation vs integers cannot differentiate
  // 3: Step 2 - Chaining m theta lifts: each step extracts a linear prime-divisibility gain
  // 4: Step 3 - 3-theorem sandwich: Thm 1 & 2 upper bound vs Thm 3 lower bound -> h_main cancels!
  // 5: Step 4 - Linear gain m vs quadratic cost m^2 balances at m ≈ √x -> locks all zeros on 0.5!
  const lines = useMemo(() => getSceneLineTimings('proofMethod'), []);
  const l1Start = lines[1]?.startFrame ?? Math.round(durationInFrames * 0.16);
  const l2Start = lines[2]?.startFrame ?? Math.round(durationInFrames * 0.32);
  const l3Start = lines[3]?.startFrame ?? Math.round(durationInFrames * 0.48);
  const l4Start = lines[4]?.startFrame ?? Math.round(durationInFrames * 0.66);
  const l5Start = lines[5]?.startFrame ?? Math.round(durationInFrames * 0.83);

  const headerIn = spring({ frame, fps, config: SPRING_SMOOTH });

  // Active stage index: 0..3
  const activeStep =
    frame >= l5Start - 8
      ? 3
      : frame >= l4Start - 8
        ? 2
        : frame >= l2Start - 8
          ? 1
          : 0;

  // Stage crossfades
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

  // Stage 0 animations
  const landauReveal = spring({ frame: frame - (l1Start - 8), fps, config: SPRING_SMOOTH });
  const envDraw = interpolate(frame, [l1Start, l1Start + 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Stage 1 animations
  const compareIn = spring({ frame: frame - (l2Start - 2), fps, config: SPRING_SMOOTH });
  const chainIn = spring({ frame: frame - (l3Start - 6), fps, config: SPRING_SMOOTH });
  const chainProgress = interpolate(frame, [l3Start + 6, l3Start + 165], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Stage 2 animations (Sandwich cancellation)
  const upperIn = spring({ frame: frame - (l4Start + 4), fps, config: SPRING_SMOOTH });
  const lowerIn = spring({ frame: frame - (l4Start + 52), fps, config: SPRING_SMOOTH });
  const cancelT = interpolate(frame, [l4Start + 135, l4Start + 185], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const resultPop = spring({ frame: frame - (l4Start + 180), fps, config: SPRING_SNAPPY });

  // Stage 3 animations (Linear m vs Quadratic m^2 balance + 0.5 line lock)
  const curveDraw = interpolate(frame, [l5Start + 4, l5Start + 95], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const sweetSpotPop = spring({ frame: frame - (l5Start + 95), fps, config: SPRING_SNAPPY });
  const lockClamp = interpolate(frame, [l5Start + 110, l5Start + 175], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Precompute prime error oscillation path for Stage 0
  const errorCurvePath = useMemo(() => {
    const pts: string[] = [];
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = 44 + u * 520;
      const maxAmp = 14 + 78 * Math.sqrt(u);
      const wave =
        Math.sin(u * 26) * 0.48 +
        Math.cos(u * 43 + 0.8) * 0.28 +
        Math.sin(u * 67 + 1.4) * 0.14;
      const y = 145 - wave * maxAmp * 0.72;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const upperEnvPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const x = 44 + u * 520;
      const y = 145 - (14 + 78 * Math.sqrt(u));
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const lowerEnvPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const x = 44 + u * 520;
      const y = 145 + (14 + 78 * Math.sqrt(u));
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  // Precompute Stage 3 chart curves (m from 0..1 -> linear gain vs quadratic cost)
  const balanceCurves = useMemo(() => {
    const linPts: string[] = [];
    const quadPts: string[] = [];
    const x0 = 84;
    const x1 = 830;
    const y0 = 390;
    const yTop = 62;
    const h = y0 - yTop;
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const x = x0 + u * (x1 - x0);
      const yLin = y0 - u * 0.62 * h;
      const yQuad = y0 - u * u * 0.96 * h;
      linPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yLin.toFixed(1)}`);
      quadPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yQuad.toFixed(1)}`);
    }
    const sweetU = 0.62 / 0.96; // exact intersection: 0.62*u = 0.96*u^2 -> u ≈ 0.646
    return {
      linPath: linPts.join(' '),
      quadPath: quadPts.join(' '),
      sweetX: x0 + sweetU * (x1 - x0),
      sweetY: y0 - sweetU * 0.62 * h,
    };
  }, []);

  return (
    <MathStage
      chapterNumber="06"
      chapterTitle="证明原理：他们究竟是怎么证出来的？"
      globalProgress={Math.min(1, (globalStartFrame + frame) / totalDurationFrames)}
    >
      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * 16}px)`,
        }}
      >
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: 1 }}>
          四步拆解核心思路：
          <span style={{ color: COLORS.criticalGold }}>换赛道 → 链式提升 → 上下夹击 → 黄金平衡</span>
        </div>
        <div style={{ fontSize: 19, color: COLORS.textSecondary }}>
          广义黎曼猜想（GRH）一并获证
        </div>
      </div>

      {/* 4-step Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 168,
          left: 64,
          right: 64,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
        }}
      >
        {STEPS.map((s, idx) => {
          const isActive = idx === activeStep;
          const isDone = idx < activeStep;
          return (
            <div
              key={s.num}
              style={{
                padding: '14px 20px',
                borderRadius: 16,
                backgroundColor: isActive ? 'rgba(15, 23, 46, 0.94)' : COLORS.bgPanel,
                border: isActive
                  ? `1.5px solid ${s.accent}`
                  : `1px solid ${COLORS.borderSubtle}`,
                boxShadow: isActive ? `0 0 24px ${s.accent}33` : 'none',
                opacity: isActive ? 1 : isDone ? 0.72 : 0.4,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 20,
                  fontWeight: 800,
                  color: isDone ? COLORS.harmonicGreen : s.accent,
                }}
              >
                {isDone ? '✓' : s.num}
              </span>
              <span
                style={{
                  fontSize: 19,
                  fontWeight: isActive ? 700 : 500,
                  color: COLORS.textPrimary,
                }}
              >
                {s.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* STAGE 0 (Lines 0–1): Change Track + Landau's Criterion */}
      {stage0Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 256,
            left: 64,
            right: 64,
            height: 640,
            display: 'grid',
            gridTemplateColumns: '0.88fr 220px 1.12fr',
            alignItems: 'center',
            gap: 20,
            opacity: stage0Op,
          }}
        >
          {/* Left: Old Hard Track */}
          <div
            style={{
              height: '100%',
              padding: '32px 34px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1px solid ${COLORS.borderSubtle}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-block',
                  padding: '6px 14px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(251, 113, 133, 0.14)',
                  border: `1px solid ${COLORS.poleCoral}66`,
                  color: COLORS.poleCoral,
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                传统直面硬算 · 难以穷举
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, marginTop: 16 }}>
                直接去抓无穷多个零点
              </div>
              <div style={{ fontSize: 21, color: COLORS.textSecondary, marginTop: 10, lineHeight: 1.55 }}>
                零点沿 0.5 线一直延伸到无穷远，哪怕超算验算 10 万亿个，也永远无法穷尽所有零点。
              </div>
            </div>

            <svg width="100%" height="310" viewBox="0 0 540 310">
              <rect x="145" y="16" width="250" height="278" rx="12" fill="rgba(167, 139, 250, 0.08)" stroke="rgba(167,139,250,0.35)" strokeDasharray="6 6" />
              <line x1="270" y1="16" x2="270" y2="294" stroke={COLORS.criticalGold} strokeWidth="2.5" />
              {[255, 210, 168, 128, 92, 58].map((cy, i) => (
                <g key={cy}>
                  <circle cx="270" cy={cy} r="7" fill={COLORS.criticalGold} />
                  <circle cx="270" cy={cy} r="14" fill="none" stroke={COLORS.criticalGold} opacity={0.35} />
                  {i === 5 && (
                    <text x="292" y={cy + 6} fill={COLORS.textSecondary} fontSize="18" fontFamily={FONTS.mono}>
                      → ∞ 永无止境
                    </text>
                  )}
                </g>
              ))}
              {/* Hypothetical rogue zero */}
              <circle cx="348" cy="148" r="9" fill={COLORS.poleCoral} opacity={0.75} />
              <text x="366" y="154" fill={COLORS.poleCoral} fontSize="18" fontWeight="700">
                会跑偏吗？
              </text>
              <text x="270" y="308" textAnchor="middle" fill={COLORS.criticalGold} fontSize="17" fontFamily={FONTS.mono}>
                Re(s) = 0.5
              </text>
            </svg>
          </div>

          {/* Center Bridge Arrow */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              opacity: landauReveal,
              transform: `scale(${0.88 + 0.12 * landauReveal})`,
            }}
          >
            <div
              style={{
                padding: '10px 18px',
                borderRadius: 14,
                backgroundColor: 'rgba(56, 189, 248, 0.16)',
                border: `1.5px solid ${COLORS.primeCyan}`,
                color: COLORS.primeCyan,
                fontSize: 20,
                fontWeight: 800,
                textAlign: 'center',
              }}
            >
              朗道判别法
              <div style={{ fontSize: 14, fontFamily: FONTS.mono, color: COLORS.textSecondary, marginTop: 2 }}>
                Landau&apos;s Criterion
              </div>
            </div>
            <svg width="160" height="44" viewBox="0 0 160 44">
              <defs>
                <linearGradient id="bridgeGrad" gradientUnits="userSpaceOnUse" x1="8" y1="22" x2="132" y2="22">
                  <stop offset="0%" stopColor={COLORS.primeCyan} />
                  <stop offset="100%" stopColor={COLORS.harmonicGreen} />
                </linearGradient>
              </defs>
              <rect x="8" y="19" width="122" height="6" rx="3" fill="url(#bridgeGrad)" />
              <polygon points="154,22 124,8 124,36" fill={COLORS.harmonicGreen} />
            </svg>
            <div style={{ fontSize: 17, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 1.4 }}>
              把「抓零点」
              <br />
              等价转化为「压误差」
            </div>
          </div>

          {/* Right: New Track — Prime Sum Square-Root Error Bound */}
          <div
            style={{
              height: '100%',
              padding: '32px 34px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1.5px solid ${COLORS.primeCyan}77`,
              boxShadow: `0 18px 46px rgba(0, 0, 0, 0.45), 0 0 32px ${COLORS.primeCyanGlow}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: 0.25 + 0.75 * landauReveal,
              transform: `translateY(${(1 - landauReveal) * 20}px)`,
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-block',
                  padding: '6px 14px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(52, 211, 153, 0.16)',
                  border: `1px solid ${COLORS.harmonicGreen}88`,
                  color: COLORS.harmonicGreen,
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                新赛道 · 单侧误差上界
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, marginTop: 16 }}>
                只要锁死素数分布的「平方根级误差」
              </div>
              <div style={{ fontSize: 21, color: COLORS.textSecondary, marginTop: 10, lineHeight: 1.55 }}>
                证明素数幂加权和的误差始终不超过 <strong style={{ color: COLORS.harmonicGreen, fontFamily: FONTS.mono }}>y^(-1/2 + ε)</strong> 级别，就能彻底封杀 0.5 金线外的任何零点！
              </div>
            </div>

            <svg width="100%" height="310" viewBox="0 0 600 310">
              {/* Zero baseline */}
              <line x1="44" y1="145" x2="572" y2="145" stroke={COLORS.gridAxis} strokeWidth="1.5" strokeDasharray="5 5" />
              {/* Shaded square-root envelope */}
              <path
                d={`${upperEnvPath} L 564 237 ${lowerEnvPath.replace(/^M/, 'L').split(' L ').reverse().join(' L ')} Z`}
                fill="rgba(52, 211, 153, 0.12)"
                opacity={envDraw}
              />
              <path
                d={upperEnvPath}
                fill="none"
                stroke={COLORS.harmonicGreen}
                strokeWidth="3"
                strokeDasharray="1000"
                strokeDashoffset={1000 * (1 - envDraw)}
              />
              <path
                d={lowerEnvPath}
                fill="none"
                stroke={COLORS.harmonicGreen}
                strokeWidth="3"
                strokeDasharray="1000"
                strokeDashoffset={1000 * (1 - envDraw)}
              />
              <path
                d={errorCurvePath}
                fill="none"
                stroke={COLORS.primeCyan}
                strokeWidth="3"
                strokeDasharray="1400"
                strokeDashoffset={1400 * (1 - envDraw)}
              />
              <text x="415" y="42" fill={COLORS.harmonicGreen} fontSize="20" fontWeight="700" fontFamily={FONTS.mono}>
                上界：+√x 级误差带
              </text>
              <text x="415" y="272" fill={COLORS.harmonicGreen} fontSize="20" fontWeight="700" fontFamily={FONTS.mono}>
                下界：−√x 级误差带
              </text>
              <text x="52" y="42" fill={COLORS.primeCyan} fontSize="19" fontWeight="700">
                素数和剩余误差 rem
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* STAGE 1 (Lines 2–3): Stepanov Multiplicity Analogy -> Chaining Theta Lifts */}
      {stage1Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 256,
            left: 64,
            right: 64,
            height: 640,
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            opacity: stage1Op,
          }}
        >
          {/* Top Row: Function Field vs Integers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 24,
              opacity: compareIn,
              transform: `translateY(${(1 - compareIn) * 20}px)`,
            }}
          >
            <div
              style={{
                padding: '26px 32px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1px solid ${COLORS.primeCyan}55`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 26, fontWeight: 800, color: COLORS.primeCyan }}>
                  函数域版本（Stepanov 方法 · 已证）
                </span>
                <span style={{ fontSize: 17, color: COLORS.harmonicGreen, fontWeight: 700 }}>
                  ✓ 可反复求导
                </span>
              </div>
              <div style={{ fontSize: 20, color: COLORS.textSecondary, marginTop: 12, lineHeight: 1.55 }}>
                在多项式函数世界里，可以通过<strong style={{ color: COLORS.textPrimary }}>反复求导</strong>构造高「重数（Multiplicity）」——像高精度放大镜一样把微小误差放大并压垮。
              </div>
            </div>

            <div
              style={{
                padding: '26px 32px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1px solid ${COLORS.poleCoral}55`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 26, fontWeight: 800, color: COLORS.poleCoral }}>
                  整数世界（经典黎曼猜想 · 百年死胡同）
                </span>
                <span style={{ fontSize: 17, color: COLORS.poleCoral, fontWeight: 700 }}>
                  ✗ 整数没法求导
                </span>
              </div>
              <div style={{ fontSize: 20, color: COLORS.textSecondary, marginTop: 12, lineHeight: 1.55 }}>
                自然数与素数是离散的，没法直接像函数那样“求导”——数学界一直苦寻整数世界里的「重数替代品」。
              </div>
            </div>
          </div>

          {/* Bottom Breakthrough Box: Chaining m Theta Lifts */}
          <div
            style={{
              flex: 1,
              padding: '30px 36px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1.5px solid ${COLORS.zetaViolet}88`,
              boxShadow: `0 18px 50px rgba(0, 0, 0, 0.45), 0 0 36px ${COLORS.zetaVioletGlow}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: chainIn,
              transform: `translateY(${(1 - chainIn) * 24}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 18, color: COLORS.zetaViolet, fontWeight: 700 }}>
                  Alpöge × Claude 突破性灵感 · 源自傅里叶分析与自守形式
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, marginTop: 6 }}>
                  链式西塔提升（Chaining Theta Lifts）：用串联抬升模拟「重数放大镜」
                </div>
              </div>
              <div
                style={{
                  padding: '10px 20px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(167, 139, 250, 0.16)',
                  border: `1px solid ${COLORS.zetaViolet}`,
                  fontFamily: FONTS.mono,
                  fontSize: 21,
                  fontWeight: 800,
                  color: COLORS.zetaViolet,
                }}
              >
                抬升 m 次 → 整除红利 m · rem
              </div>
            </div>

            {/* Animated 5-node lift chain */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginTop: 12,
              }}
            >
              {LIFT_NODES.map((node, idx) => {
                const nodeThreshold = idx * 0.18;
                const nodeAlpha = interpolate(
                  chainProgress,
                  [nodeThreshold, nodeThreshold + 0.18],
                  [0.2, 1],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                );
                const isLast = idx === LIFT_NODES.length - 1;
                return (
                  <React.Fragment key={node.label}>
                    <div
                      style={{
                        flex: 1,
                        opacity: nodeAlpha,
                        transform: `translateY(${(1 - nodeAlpha) * 14}px)`,
                        padding: '20px 18px',
                        borderRadius: 18,
                        backgroundColor: isLast
                          ? 'rgba(52, 211, 153, 0.14)'
                          : 'rgba(15, 23, 46, 0.9)',
                        border: `1.5px solid ${
                          isLast
                            ? COLORS.harmonicGreen
                            : idx === 0
                              ? COLORS.primeCyan
                              : COLORS.zetaViolet
                        }`,
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 24,
                          fontWeight: 800,
                          color: isLast ? COLORS.harmonicGreen : COLORS.textPrimary,
                        }}
                      >
                        {node.label}
                      </div>
                      <div style={{ fontSize: 16, color: COLORS.textSecondary, marginTop: 6 }}>
                        {node.sub}
                      </div>
                      {node.gain && (
                        <div
                          style={{
                            marginTop: 12,
                            padding: '5px 10px',
                            borderRadius: 8,
                            backgroundColor: 'rgba(5, 8, 20, 0.72)',
                            fontFamily: FONTS.mono,
                            fontSize: 17,
                            fontWeight: 700,
                            color: isLast ? COLORS.harmonicGreen : COLORS.criticalGold,
                          }}
                        >
                          {node.gain}
                        </div>
                      )}
                    </div>
                    {idx < LIFT_NODES.length - 1 && (
                      <div
                        style={{
                          fontSize: 28,
                          fontWeight: 800,
                          color: COLORS.zetaViolet,
                          opacity: nodeAlpha,
                        }}
                      >
                        →
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div
              style={{
                padding: '14px 22px',
                borderRadius: 14,
                backgroundColor: 'rgba(5, 8, 20, 0.7)',
                border: `1px solid ${COLORS.borderSubtle}`,
                fontSize: 20,
                color: COLORS.textSecondary,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>
                核心机制：每次西塔提升把模形式搬到更高维空间，迫使导数被大量惰性素数高次整除
              </span>
              <span style={{ color: COLORS.harmonicGreen, fontWeight: 700 }}>
                每多走一步，整除红利线性 +1 份！
              </span>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2 (Line 4): Three-Theorem Sandwich Cancelling h_main */}
      {stage2Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 256,
            left: 64,
            right: 64,
            height: 640,
            display: 'grid',
            gridTemplateColumns: '1.15fr 0.85fr',
            gap: 28,
            opacity: stage2Op,
          }}
        >
          {/* Left: Upper Bound + Lower Bound Sandwich */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            {/* Upper Bound Card (Theorems 1 & 2) */}
            <div
              style={{
                opacity: upperIn,
                transform: `translateY(${(1 - upperIn) * -24 + cancelT * 10}px)`,
                padding: '26px 32px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1.5px solid ${COLORS.primeCyan}88`,
                boxShadow: '0 14px 36px rgba(0, 0, 0, 0.4)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: COLORS.primeCyan }}>
                  ▼ 定理 1 & 定理 2：压出空间体积「上界」
                </span>
                <span style={{ fontSize: 16, color: COLORS.textSecondary }}>
                  链式西塔提升 + 平移铺满空间
                </span>
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontFamily: FONTS.mono,
                  fontSize: 32,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span>空间体积 ≤</span>
                <span
                  style={{
                    position: 'relative',
                    color: COLORS.poleCoral,
                    opacity: 1 - cancelT * 0.65,
                    textDecoration: cancelT > 0.5 ? 'line-through' : 'none',
                  }}
                >
                  h_main
                </span>
                <span style={{ color: COLORS.harmonicGreen }}>− m · rem</span>
                <span style={{ color: COLORS.textSecondary }}>+ 误差</span>
              </div>
              <div style={{ fontSize: 18, color: COLORS.textSecondary, marginTop: 8 }}>
                因素数整除红利压低了范数，高维空间的归一化体积被压在主项 <code style={{ color: COLORS.poleCoral }}>h_main</code> 下方。
              </div>
            </div>

            {/* Center Middle Target */}
            <div
              style={{
                padding: '16px 28px',
                borderRadius: 16,
                backgroundColor: 'rgba(251, 191, 36, 0.1)',
                border: `1px dashed ${COLORS.criticalGold}99`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.criticalGold }}>
                ⚡ 神秘巨兽 <span style={{ fontFamily: FONTS.mono }}>h_main</span>：根本不需要算出来！
              </div>
              <div
                style={{
                  padding: '6px 16px',
                  borderRadius: 999,
                  backgroundColor: cancelT > 0.4 ? 'rgba(52, 211, 153, 0.2)' : 'rgba(251, 113, 133, 0.18)',
                  color: cancelT > 0.4 ? COLORS.harmonicGreen : COLORS.poleCoral,
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                {cancelT > 0.4 ? '✓ 上下碰撞 · 直接抵消！' : '上下夹击合拢中…'}
              </div>
            </div>

            {/* Lower Bound Card (Theorem 3) */}
            <div
              style={{
                opacity: lowerIn,
                transform: `translateY(${(1 - lowerIn) * 24 - cancelT * 10}px)`,
                padding: '26px 32px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1.5px solid ${COLORS.zetaViolet}88`,
                boxShadow: '0 14px 36px rgba(0, 0, 0, 0.4)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: COLORS.zetaViolet }}>
                  ▲ 定理 3：托住空间体积「下界」
                </span>
                <span style={{ fontSize: 16, color: COLORS.textSecondary }}>
                  高度乘积公式（高维版「非零整数 ≥ 1」）
                </span>
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontFamily: FONTS.mono,
                  fontSize: 32,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span>空间体积 ≥</span>
                <span
                  style={{
                    color: COLORS.poleCoral,
                    opacity: 1 - cancelT * 0.65,
                    textDecoration: cancelT > 0.5 ? 'line-through' : 'none',
                  }}
                >
                  h_main
                </span>
                <span style={{ color: COLORS.textSecondary }}>− 误差</span>
              </div>
              <div style={{ fontSize: 18, color: COLORS.textSecondary, marginTop: 8 }}>
                就像「任何非零整数的绝对值不可能小于 1」，高维自守形式家族的体积也有不可跌破的底线。
              </div>
            </div>
          </div>

          {/* Right: Cancellation Payoff Box */}
          <div
            style={{
              padding: '34px 36px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1.5px solid ${COLORS.criticalGold}88`,
              boxShadow: `0 20px 52px rgba(0, 0, 0, 0.48), 0 0 36px ${COLORS.criticalGoldGlow}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 24,
              opacity: 0.25 + 0.75 * resultPop,
              transform: `scale(${0.92 + 0.08 * resultPop})`,
            }}
          >
            <div style={{ fontSize: 20, color: COLORS.criticalGold, fontWeight: 700 }}>
              上下界一合并，奇迹发生：
            </div>

            <div
              style={{
                padding: '22px 20px',
                borderRadius: 18,
                backgroundColor: 'rgba(5, 8, 20, 0.85)',
                border: `1px solid ${COLORS.borderBright}`,
                fontFamily: FONTS.mono,
                fontSize: 22,
                lineHeight: 1.6,
                color: COLORS.textSecondary,
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              <div>
                <span style={{ textDecoration: 'line-through', color: COLORS.poleCoral }}>
                  h_main
                </span>{' '}
                − 误差 ≤ 体积 ≤{' '}
                <span style={{ textDecoration: 'line-through', color: COLORS.poleCoral }}>
                  h_main
                </span>{' '}
                − m·rem + 误差
              </div>
            </div>

            <div style={{ textAlign: 'center', fontSize: 32, color: COLORS.harmonicGreen, fontWeight: 800 }}>
              ⇓ 抵消 h_main ⇓
            </div>

            <div
              style={{
                padding: '26px 30px',
                borderRadius: 20,
                backgroundColor: 'rgba(52, 211, 153, 0.14)',
                border: `2px solid ${COLORS.harmonicGreen}`,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 44,
                  fontWeight: 800,
                  color: COLORS.harmonicGreen,
                }}
              >
                m · rem ≤ 误差(m²)
              </div>
              <div style={{ fontSize: 20, color: COLORS.textPrimary, marginTop: 10 }}>
                素数分布的剩余误差 <strong style={{ fontFamily: FONTS.mono }}>rem</strong> 被牢牢卡死！
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3 (Line 5): Optimal Balance m ≈ √x -> Lock All Zeros onto 0.5 Line */}
      {stage3Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 256,
            left: 64,
            right: 64,
            height: 640,
            display: 'grid',
            gridTemplateColumns: '1.22fr 0.78fr',
            gap: 28,
            opacity: stage3Op,
          }}
        >
          {/* Left: Linear Gain vs Quadratic Cost Chart */}
          <div
            style={{
              padding: '28px 34px',
              borderRadius: 24,
              backgroundColor: COLORS.bgCard,
              border: `1px solid ${COLORS.borderBright}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.textPrimary }}>
                Claude 的点睛之笔：在「线性收益」与「平方代价」间选出最佳链长
              </div>
              <div style={{ fontSize: 19, color: COLORS.textSecondary, marginTop: 6 }}>
                提升步数 <span style={{ fontFamily: FONTS.mono, color: COLORS.criticalGold }}>m</span> 越大，整除收益线性增加，但控制分母的误差代价按 <span style={{ fontFamily: FONTS.mono, color: COLORS.poleCoral }}>m²</span> 增长
              </div>
            </div>

            <svg width="100%" height="440" viewBox="0 0 900 440">
              {/* Axes */}
              <line x1="84" y1="390" x2="852" y2="390" stroke={COLORS.gridAxis} strokeWidth="2" />
              <line x1="84" y1="42" x2="84" y2="390" stroke={COLORS.gridAxis} strokeWidth="2" />
              <text x="845" y="422" textAnchor="end" fill={COLORS.textSecondary} fontSize="18" fontFamily={FONTS.mono}>
                西塔提升链长 m →
              </text>
              <text x="20" y="56" fill={COLORS.textSecondary} fontSize="18">
                量级
              </text>

              {/* Quadratic cost curve (Coral) */}
              <path
                d={balanceCurves.quadPath}
                fill="none"
                stroke={COLORS.poleCoral}
                strokeWidth="4.5"
                strokeDasharray="1200"
                strokeDashoffset={1200 * (1 - curveDraw)}
              />
              {/* Linear gain line (Green) */}
              <path
                d={balanceCurves.linPath}
                fill="none"
                stroke={COLORS.harmonicGreen}
                strokeWidth="4.5"
                strokeDasharray="1200"
                strokeDashoffset={1200 * (1 - curveDraw)}
              />

              {/* Curve labels */}
              <text x="595" y="76" fill={COLORS.poleCoral} fontSize="22" fontWeight="700" opacity={curveDraw}>
                分母误差代价 ∝ m²
              </text>
              <text x="664" y="256" fill={COLORS.harmonicGreen} fontSize="22" fontWeight="700" opacity={curveDraw}>
                素数整除收益 ∝ m
              </text>

              {/* Sweet Spot Marker at m ≈ √x */}
              <g opacity={sweetSpotPop}>
                <line
                  x1={balanceCurves.sweetX}
                  y1={balanceCurves.sweetY}
                  x2={balanceCurves.sweetX}
                  y2="390"
                  stroke={COLORS.criticalGold}
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                />
                <circle
                  cx={balanceCurves.sweetX}
                  cy={balanceCurves.sweetY}
                  r="11"
                  fill={COLORS.criticalGold}
                />
                <circle
                  cx={balanceCurves.sweetX}
                  cy={balanceCurves.sweetY}
                  r="22"
                  fill="none"
                  stroke={COLORS.criticalGold}
                  strokeWidth="2"
                  opacity={0.55}
                />
                <rect
                  x={balanceCurves.sweetX - 145}
                  y={balanceCurves.sweetY - 82}
                  width="290"
                  height="54"
                  rx="12"
                  fill="rgba(5, 8, 20, 0.94)"
                  stroke={COLORS.criticalGold}
                  strokeWidth="2"
                />
                <text
                  x={balanceCurves.sweetX}
                  y={balanceCurves.sweetY - 48}
                  textAnchor="middle"
                  fill={COLORS.criticalGold}
                  fontSize="24"
                  fontWeight="800"
                  fontFamily={FONTS.mono}
                >
                  最佳平衡点 m ≈ √x
                </text>
                <text
                  x={balanceCurves.sweetX}
                  y="424"
                  textAnchor="middle"
                  fill={COLORS.criticalGold}
                  fontSize="22"
                  fontWeight="800"
                  fontFamily={FONTS.mono}
                >
                  m ≈ √x
                </text>
              </g>
            </svg>

            <div
              style={{
                padding: '14px 22px',
                borderRadius: 14,
                backgroundColor: 'rgba(251, 191, 36, 0.12)',
                border: `1px solid ${COLORS.criticalGold}66`,
                fontSize: 21,
                fontWeight: 700,
                color: COLORS.textPrimary,
                textAlign: 'center',
              }}
            >
              代入 <span style={{ fontFamily: FONTS.mono, color: COLORS.criticalGold }}>m ≈ √x</span> →
              直接导出平方根级误差界 <span style={{ fontFamily: FONTS.mono, color: COLORS.harmonicGreen }}>rem ≪ y^(-1/2 + ε)</span>！
            </div>
          </div>

          {/* Right: Final Lock-in on 0.5 Golden Line */}
          <div
            style={{
              padding: '28px 32px',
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
              <div style={{ fontSize: 20, color: COLORS.harmonicGreen, fontWeight: 700 }}>
                回代朗道判别法 · 最终锁定
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 6 }}>
                所有零点被彻底钉死在 0.5 金线
              </div>
            </div>

            <svg width="100%" height="380" viewBox="0 0 480 380">
              {/* Critical strip [0, 1] */}
              <rect x="80" y="20" width="320" height="320" rx="14" fill="rgba(167, 139, 250, 0.08)" stroke={COLORS.borderSubtle} />

              {/* Left & right exclusion walls closing in to 0.5 */}
              <rect
                x="80"
                y="20"
                width={154 * lockClamp}
                height="320"
                fill="rgba(52, 211, 153, 0.14)"
              />
              <rect
                x={400 - 154 * lockClamp}
                y="20"
                width={154 * lockClamp}
                height="320"
                fill="rgba(52, 211, 153, 0.14)"
              />
              <line
                x1={80 + 154 * lockClamp}
                y1="20"
                x2={80 + 154 * lockClamp}
                y2="340"
                stroke={COLORS.harmonicGreen}
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <line
                x1={400 - 154 * lockClamp}
                y1="20"
                x2={400 - 154 * lockClamp}
                y2="340"
                stroke={COLORS.harmonicGreen}
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />

              {/* Golden critical line Re(s) = 0.5 */}
              <line x1="240" y1="16" x2="240" y2="344" stroke={COLORS.criticalGold} strokeWidth="4" />
              {[300, 248, 198, 146, 94, 48].map((cy) => (
                <g key={cy}>
                  <circle cx="240" cy={cy} r="13" fill="none" stroke={COLORS.criticalGold} opacity={0.45} />
                  <circle cx="240" cy={cy} r="6.5" fill={COLORS.criticalGold} />
                </g>
              ))}

              <text x="80" y="366" textAnchor="middle" fill={COLORS.textMuted} fontSize="18" fontFamily={FONTS.mono}>
                0
              </text>
              <text x="240" y="368" textAnchor="middle" fill={COLORS.criticalGold} fontSize="22" fontWeight="800" fontFamily={FONTS.mono}>
                Re(s) = 0.5
              </text>
              <text x="400" y="366" textAnchor="middle" fill={COLORS.textMuted} fontSize="18" fontFamily={FONTS.mono}>
                1
              </text>
            </svg>

            <div
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: 16,
                backgroundColor: 'rgba(52, 211, 153, 0.16)',
                border: `1.5px solid ${COLORS.harmonicGreen}`,
                textAlign: 'center',
                fontSize: 22,
                fontWeight: 800,
                color: COLORS.harmonicGreen,
              }}
            >
              ✓ 广义黎曼猜想 (GRH) & 黎曼猜想 (RH) 证毕！
            </div>
          </div>
        </div>
      )}
    </MathStage>
  );
};
