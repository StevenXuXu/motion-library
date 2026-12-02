import React, { useMemo } from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH } from '../theme';
import {
  PRIMES_UP_TO_60,
  RIEMANN_ZEROS_T,
  customZeroWave,
  primePi,
  riemannApproxPi,
  riemannSmoothBase,
  singleZeroWave,
} from '../math/riemann';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

const CHART_W = 1720;
const CHART_H = 442;
const PAD_L = 74;
const PAD_R = 44;
const PAD_T = 26;
const PAD_B = 46;
const X_MIN = 2;
const X_MAX = 50;
const Y_MAX = 16;

const PRIMES_UP_TO_50 = PRIMES_UP_TO_60.filter((p) => p <= X_MAX);
const TOTAL_ZEROS = RIEMANN_ZEROS_T.length; // 50 real Riemann zeros

const mapX = (x: number) =>
  PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * (CHART_W - PAD_L - PAD_R);
const mapY = (y: number) =>
  CHART_H - PAD_B - (y / Y_MAX) * (CHART_H - PAD_T - PAD_B);

const X_SAMPLES = 400;

// Bottom Mini-Map dimensions
const MAP_MINI_W = 232;
const MAP_MINI_H = 114;
const mapMiniX = (sigma: number) => 24 + sigma * (MAP_MINI_W - 48);
const mapMiniY = (t: number) =>
  MAP_MINI_H - 18 - (Math.min(145, Math.max(0, t)) / 148) * (MAP_MINI_H - 34);

// Bottom Center Single-Zero Wave Oscilloscope dimensions
const MINI_W = 544;
const MINI_H = 88;

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const Scene4PrimeMusic: React.FC<SceneProps> = ({
  durationInFrames = 1080,
  globalStartFrame = 2753,
  totalDurationFrames = 4368,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;
  const chartW = isPortrait ? 920 : CHART_W;
  const chartH = isPortrait ? 490 : CHART_H;
  const mapXLocal = (x: number) =>
    PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * (chartW - PAD_L - PAD_R);
  const mapYLocal = (y: number) =>
    chartH - PAD_B - (y / Y_MAX) * (chartH - PAD_T - PAD_B);

  // Exact timings for the 5 narration lines in Scene 5 (music):
  // 0: Blue prime staircase
  // 1: Purple smooth trend (misses steep stairs)
  // 2: Math inversion bridge: Y-coord -> wave frequency, X-coord -> wave amplitude
  // 3: All zeros on 0.5 -> amplitude locked to minimum (no runaway giant wave)
  // 4: Stack 50 waves onto trend -> tightly hugs every prime step!
  const lines = useMemo(() => getSceneLineTimings('music'), []);
  const l0Start = lines[0]?.startFrame ?? 12;
  const l1Start = lines[1]?.startFrame ?? 193;
  const l2Start = lines[2]?.startFrame ?? 370;
  const l2End = lines[2]?.endFrame ?? 610;
  const l3Start = lines[3]?.startFrame ?? 617;
  const l3End = lines[3]?.endFrame ?? 830;
  const l4Start = lines[4]?.startFrame ?? 837;
  const l4End = lines[4]?.endFrame ?? Math.max(durationInFrames - 20, 1050);

  const l2Mid = Math.round(l2Start + (l2End - l2Start) * 0.54);
  const l3Snap = Math.round(l3Start + (l3End - l3Start) * 0.36);

  const headerIn = spring({ frame, fps, config: SPRING_SMOOTH });

  // Phase 1 (Line 0): Draw blue prime staircase
  const stairReveal = interpolate(
    frame,
    [l0Start + 8, l1Start - 16],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  // Phase 2 (Line 1): Reveal purple smooth baseline trend + coral error gap
  const baselineReveal = interpolate(
    frame,
    [l1Start, l1Start + 52],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    },
  );
  const gapCalloutIn = spring({
    frame: frame - (l1Start + 40),
    fps,
    config: SPRING_SMOOTH,
  });
  const gapCalloutOut = interpolate(frame, [l2Mid - 12, l2Mid + 16], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Phase 3 (Line 2 & 3): Bottom Bridge Workshop activates!
  const workshopIn = spring({
    frame: frame - (l2Start - 14),
    fps,
    config: SPRING_SMOOTH,
  });

  // Interactive zero coordinates (liveSigma, liveT) during Line 2 & Line 3:
  // - First half of Line 2 (l2Start .. l2Mid): slide UP along 0.5 (t: 14.1 -> 48.0) -> show frequency!
  // - Second half of Line 2 (l2Mid .. l3Start): drop to t=21.0 and slide RIGHT (sigma: 0.50 -> 0.85) -> show giant wave!
  // - Line 3 (l3Start .. l3Snap): hold briefly at 0.85 then SNAP BACK to 0.50 and lock!
  const isStacking = frame >= l4Start;
  const isFreqDemo = frame >= l2Start && frame < l2Mid;
  const isAmpDemo = frame >= l2Mid && frame < l4Start;

  const demoT = interpolate(
    frame,
    [l2Start, l2Mid - 10, l2Mid + 20, l4Start],
    [14.135, 52.97, 21.022, 21.022],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );

  const demoSigma = interpolate(
    frame,
    [l2Mid - 4, l2End - 6, l3Start + 16, l3Snap + 18, l4Start],
    [0.5, 0.85, 0.85, 0.5, 0.5],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );
  const isRunaway = isAmpDemo && demoSigma > 0.58;
  const isLocked05 = frame >= l3Snap + 14 && frame < l4Start;

  // Phase 4 (Line 4): Stack 50 zero waves onto the smooth baseline!
  const waveMid1 = Math.round(l4Start + (l4End - l4Start) * 0.28);
  const waveMid2 = Math.round(l4Start + (l4End - l4Start) * 0.60);
  const waveEnd = Math.round(l4End - 12);

  const numZeros = interpolate(
    frame,
    [l4Start, waveMid1, waveMid2, waveEnd],
    [0, 3, 16, TOTAL_ZEROS],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    },
  );
  const displayZeroCount = isStacking ? Math.max(1, Math.round(numZeros)) : 0;
  const activeWaveIdx = isStacking
    ? Math.min(TOTAL_ZEROS - 1, Math.max(0, Math.ceil(numZeros) - 1))
    : 0;

  const liveSigma = isStacking ? 0.5 : demoSigma;
  const liveT = isStacking ? RIEMANN_ZEROS_T[activeWaveIdx] : demoT;

  // Precompute exact staircase path and smooth baseline path
  const { staircasePath, baselinePath, exactYs, baseYs } = useMemo(() => {
    let sPath = `M ${mapXLocal(X_MIN).toFixed(1)} ${mapYLocal(0).toFixed(1)}`;
    let prevY = 0;
    for (let x = X_MIN; x <= X_MAX; x++) {
      const y = primePi(x);
      if (y !== prevY) {
        sPath += ` L ${mapXLocal(x).toFixed(1)} ${mapYLocal(prevY).toFixed(1)}`;
        sPath += ` L ${mapXLocal(x).toFixed(1)} ${mapYLocal(y).toFixed(1)}`;
        prevY = y;
      }
    }
    sPath += ` L ${mapXLocal(X_MAX).toFixed(1)} ${mapYLocal(prevY).toFixed(1)}`;

    let bPath = '';
    const eYs: number[] = [];
    const bYs: number[] = [];
    for (let i = 0; i <= X_SAMPLES; i++) {
      const x = X_MIN + (i / X_SAMPLES) * (X_MAX - X_MIN);
      const by = riemannSmoothBase(x);
      eYs.push(primePi(x));
      bYs.push(by);
      bPath += `${i === 0 ? 'M' : 'L'} ${mapXLocal(x).toFixed(1)} ${mapYLocal(by).toFixed(1)} `;
    }
    return { staircasePath: sPath, baselinePath: bPath, exactYs: eYs, baseYs: bYs };
  }, [chartW, chartH]);

  // Compute live harmonic curve AND shaded error area
  const { harmonicPath, errorAreaPath } = useMemo(() => {
    let d = '';
    const topPts: string[] = [];
    const botPts: string[] = [];

    for (let i = 0; i <= X_SAMPLES; i++) {
      const x = X_MIN + (i / X_SAMPLES) * (X_MAX - X_MIN);
      const yCurve = isStacking ? riemannApproxPi(x, numZeros) : baseYs[i];
      const clampedY = Math.max(0, Math.min(Y_MAX, yCurve));
      const px = mapXLocal(x).toFixed(1);
      const pyCurve = mapYLocal(clampedY).toFixed(1);
      const pyExact = mapYLocal(exactYs[i]).toFixed(1);

      if (isStacking) {
        d += `${i === 0 ? 'M' : 'L'} ${px} ${pyCurve} `;
      }
      topPts.push(`${px},${pyCurve}`);
      botPts.push(`${px},${pyExact}`);
    }

    const area =
      `M ${topPts[0]} ` +
      topPts.slice(1).map((pt) => `L ${pt}`).join(' ') +
      ' ' +
      botPts
        .slice()
        .reverse()
        .map((pt) => `L ${pt}`)
        .join(' ') +
      ' Z';

    return { harmonicPath: d, errorAreaPath: area };
  }, [isStacking, numZeros, baseYs, exactYs, chartW, chartH]);

  // Counterfactual runaway giant wave preview on the main chart when demoSigma drifts right (> 0.55)
  const runawayStrength = isAmpDemo
    ? interpolate(demoSigma, [0.54, 0.82], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const runawayPath = useMemo(() => {
    if (runawayStrength <= 0.01) return '';
    let d = '';
    for (let i = 0; i <= X_SAMPLES; i++) {
      const x = X_MIN + (i / X_SAMPLES) * (X_MAX - X_MIN);
      // Exaggerate visual delta slightly around base so viewers see the wild oscillation of an off-line zero
      const w = customZeroWave(x, demoSigma, 21.022) * 1.65;
      const y = Math.max(0.2, Math.min(Y_MAX - 0.2, baseYs[i] + w));
      d += `${i === 0 ? 'M' : 'L'} ${mapXLocal(x).toFixed(1)} ${mapYLocal(y).toFixed(1)} `;
    }
    return d;
  }, [runawayStrength, demoSigma, baseYs, chartW, chartH]);

  // Compute live single-zero wave path for the center oscilloscope:
  // - During Amplitude Demo (isAmpDemo): use FIXED reference scale so sigma: 0.50 -> 0.85 visibly explodes in height!
  // - During Freq Demo & Stacking: normalize each wave cleanly so frequency density is crystal clear!
  const singleWavePath = useMemo(() => {
    const samples = 240;
    const rawVals: number[] = [];
    let maxAbs = 0.05;
    for (let i = 0; i <= samples; i++) {
      const x = X_MIN + (i / samples) * (X_MAX - X_MIN);
      const w = isStacking
        ? singleZeroWave(x, activeWaveIdx)
        : customZeroWave(x, liveSigma, liveT);
      rawVals.push(w);
      if (Math.abs(w) > maxAbs) maxAbs = Math.abs(w);
    }

    // Fixed reference peak at (sigma = 0.85, t = 21.022) during amplitude demo so height jump is visually dramatic!
    const normPeak = isAmpDemo ? 1.12 : maxAbs;

    let d = '';
    const waveLeft = 88;
    const waveRight = MINI_W - 14;
    for (let i = 0; i <= samples; i++) {
      const px = waveLeft + (i / samples) * (waveRight - waveLeft);
      const clampedRatio = Math.max(-1.05, Math.min(1.05, rawVals[i] / normPeak));
      const py = MINI_H / 2 - clampedRatio * (MINI_H * 0.4);
      d += `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)} `;
    }
    return d;
  }, [isStacking, isAmpDemo, activeWaveIdx, liveSigma, liveT]);

  const waveStrokeColor = isRunaway ? COLORS.poleCoral : COLORS.criticalGold;

  return (
    <MathStage
      chapterNumber="04"
      chapterTitle="零点的魔力：为什么零点会变成修正波浪？"
      globalProgress={(globalStartFrame + frame) / totalDurationFrames}
    >
      {/* Header */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 128 : 98,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          justifyContent: 'space-between',
          alignItems: isPortrait ? 'flex-start' : 'center',
          gap: isPortrait ? 12 : 0,
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * 16}px)`,
        }}
      >
        <div style={{ fontSize: isPortrait ? 44 : 38, fontWeight: 800, lineHeight: 1.25 }}>
          零点反演成波浪：
          <span style={{ color: COLORS.zetaViolet }}>纵坐标定频率</span> ·{' '}
          <span style={{ color: COLORS.criticalGold }}>横坐标定振幅</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: isPortrait ? '10px 24px' : '9px 22px',
            borderRadius: 14,
            backgroundColor: isStacking
              ? 'rgba(52, 211, 153, 0.16)'
              : isRunaway
                ? 'rgba(251, 113, 133, 0.18)'
                : 'rgba(15, 23, 46, 0.78)',
            border: `1.5px solid ${
              isStacking
                ? 'rgba(52, 211, 153, 0.5)'
                : isRunaway
                  ? COLORS.poleCoral
                  : COLORS.borderSubtle
            }`,
            fontFamily: FONTS.mono,
            fontSize: isPortrait ? 28 : 20,
            fontWeight: 800,
            color: isStacking
              ? COLORS.harmonicGreen
              : isRunaway
                ? COLORS.poleCoral
                : COLORS.textSecondary,
          }}
        >
          {isRunaway ? (
            <span>若零点跑偏到 {liveSigma.toFixed(2)} → 巨浪失控！</span>
          ) : (
            <>
              <span>{isStacking ? '已叠加零点波浪：' : '尚未叠加波浪：'}</span>
              <span
                style={{
                  fontSize: isPortrait ? 34 : 26,
                  color: isStacking ? COLORS.criticalGold : COLORS.textMuted,
                  minWidth: 36,
                  textAlign: 'right',
                }}
              >
                {displayZeroCount}
              </span>
              <span style={{ color: COLORS.textMuted }}>/ {TOTAL_ZEROS} 个</span>
            </>
          )}
        </div>
      </div>

      {/* Main Chart Card */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 326 : 168,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          borderRadius: 24,
          backgroundColor: COLORS.bgPanel,
          border: `1px solid ${isRunaway ? 'rgba(251, 113, 133, 0.45)' : COLORS.borderSubtle}`,
          padding: isPortrait ? '18px 22px 12px' : '18px 34px 12px',
        }}
      >
        {/* Crystal-Clear Legend */}
        <div
          style={{
            display: 'flex',
            flexDirection: isPortrait ? 'column' : 'row',
            justifyContent: 'space-between',
            alignItems: isPortrait ? 'flex-start' : 'center',
            gap: isPortrait ? 6 : 0,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: isPortrait ? 'wrap' : 'nowrap',
              gap: isPortrait ? '6px 20px' : 34,
              fontSize: isPortrait ? 25 : 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 26,
                  height: 4,
                  backgroundColor: COLORS.primeCyan,
                  borderRadius: 2,
                }}
              />
              <span style={{ color: COLORS.primeCyan, fontWeight: 700 }}>
                真实素数阶梯（遇到几个素数）
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                opacity: 0.35 + baselineReveal * 0.65,
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 0,
                  borderTop: `3px dashed ${COLORS.zetaViolet}`,
                }}
              />
              <span style={{ color: COLORS.zetaViolet, fontWeight: 600 }}>
                平滑大致趋势线（无波浪修正）
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                opacity: isStacking ? 1 : 0.35,
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 4,
                  backgroundColor: COLORS.harmonicGreen,
                  borderRadius: 2,
                  boxShadow: isStacking ? `0 0 10px ${COLORS.harmonicGreenGlow}` : 'none',
                }}
              />
              <span style={{ color: COLORS.harmonicGreen, fontWeight: 700 }}>
                {isStacking
                  ? `趋势线 + ${displayZeroCount} 个零点波浪`
                  : '趋势线 + 零点波浪（待叠加）'}
              </span>
            </div>
          </div>

          <span style={{ fontSize: 17, color: COLORS.textMuted }}>
            数字范围：{X_MIN} → {X_MAX}
          </span>
        </div>

        <svg
          width={isPortrait ? '100%' : chartW}
          height={chartH}
          viewBox={`0 0 ${chartW} ${chartH}`}
        >
          <defs>
            <clipPath id="stairClipSimple">
              <rect
                x={0}
                y={0}
                width={PAD_L + stairReveal * (chartW - PAD_L)}
                height={chartH}
              />
            </clipPath>
            <clipPath id="baseClipSimple">
              <rect
                x={0}
                y={0}
                width={PAD_L + baselineReveal * (chartW - PAD_L)}
                height={chartH}
              />
            </clipPath>
          </defs>

          {/* Horizontal grid + Y ticks */}
          {[0, 4, 8, 12, 16].map((yVal) => (
            <g key={yVal}>
              <line
                x1={PAD_L}
                y1={mapYLocal(yVal)}
                x2={chartW - PAD_R}
                y2={mapYLocal(yVal)}
                stroke={yVal === 0 ? COLORS.gridAxis : COLORS.gridLine}
                strokeWidth={yVal === 0 ? 2 : 1}
              />
              <text
                x={PAD_L - 12}
                y={mapYLocal(yVal) + 8}
                fill={COLORS.textMuted}
                fontSize={isPortrait ? 22 : 16}
                fontFamily={FONTS.mono}
                fontWeight={isPortrait ? 700 : 500}
                textAnchor="end"
              >
                {yVal} 个
              </text>
            </g>
          ))}

          {/* X ticks */}
          {[2, 10, 20, 30, 40, 50].map((xVal) => (
            <g key={xVal}>
              <line
                x1={mapXLocal(xVal)}
                y1={chartH - PAD_B}
                x2={mapXLocal(xVal)}
                y2={chartH - PAD_B + 8}
                stroke={COLORS.gridAxis}
              />
              <text
                x={mapXLocal(xVal)}
                y={chartH - PAD_B + 32}
                fill={COLORS.textMuted}
                fontSize={isPortrait ? 22 : 16}
                fontFamily={FONTS.mono}
                fontWeight={isPortrait ? 700 : 500}
                textAnchor="middle"
              >
                {xVal}
              </text>
            </g>
          ))}

          {/* Subtle prime drop lines */}
          {PRIMES_UP_TO_50.map((p) => (
            <line
              key={p}
              x1={mapXLocal(p)}
              y1={mapYLocal(primePi(p))}
              x2={mapXLocal(p)}
              y2={chartH - PAD_B}
              stroke="rgba(56, 189, 248, 0.13)"
              strokeDasharray="3 4"
              clipPath="url(#stairClipSimple)"
            />
          ))}

          {/* Shaded error gap between smooth trend/harmonic curve and true blue stairs */}
          {baselineReveal > 0.2 && (
            <path
              d={errorAreaPath}
              fill={isStacking ? 'rgba(52, 211, 153, 0.16)' : 'rgba(251, 113, 133, 0.18)'}
              clipPath="url(#baseClipSimple)"
            />
          )}

          {/* Smooth baseline trend */}
          {baselineReveal > 0 && (
            <path
              d={baselinePath}
              fill="none"
              stroke={COLORS.zetaViolet}
              strokeWidth={3}
              strokeDasharray="9 7"
              opacity={isStacking ? 0.55 : 0.92}
              clipPath="url(#baseClipSimple)"
            />
          )}

          {/* Counterfactual runaway giant wave warning on main chart when zero drifts right of 0.5 */}
          {runawayStrength > 0.02 && runawayPath && (
            <g opacity={runawayStrength * 0.9}>
              <path
                d={runawayPath}
                fill="none"
                stroke={COLORS.poleCoral}
                strokeWidth={3.4}
                strokeDasharray="7 5"
                style={{ filter: 'drop-shadow(0 0 10px rgba(251, 113, 133, 0.55))' }}
              />
              <rect
                x={isPortrait ? mapXLocal(22) : mapXLocal(30.5)}
                y={mapYLocal(6.2)}
                width={388}
                height={52}
                rx={12}
                fill="rgba(30, 8, 18, 0.92)"
                stroke={COLORS.poleCoral}
                strokeWidth={1.8}
              />
              <text
                x={(isPortrait ? mapXLocal(22) : mapXLocal(30.5)) + 194}
                y={mapYLocal(6.2) + 32}
                fill={COLORS.poleCoral}
                fontSize={18}
                fontWeight={800}
                textAnchor="middle"
              >
                假设零点跑偏到 {liveSigma.toFixed(2)}：巨浪会把素数搅乱！
              </text>
            </g>
          )}

          {/* True blue prime staircase */}
          <path
            d={staircasePath}
            fill="none"
            stroke={COLORS.primeCyan}
            strokeWidth={4.2}
            clipPath="url(#stairClipSimple)"
            style={{ filter: `drop-shadow(0 0 8px ${COLORS.primeCyanGlow})` }}
          />

          {/* Error gap callout during Line 1 */}
          {gapCalloutIn > 0.02 && gapCalloutOut > 0.02 && (
            <g opacity={gapCalloutIn * gapCalloutOut}>
              <line
                x1={mapXLocal(27.5)}
                y1={mapYLocal(9.2)}
                x2={mapXLocal(32)}
                y2={mapYLocal(6.1)}
                stroke={COLORS.poleCoral}
                strokeWidth={2}
                strokeDasharray="4 4"
              />
              <rect
                x={isPortrait ? mapXLocal(25.5) : mapXLocal(31.2)}
                y={mapYLocal(6.3)}
                width={318}
                height={52}
                rx={12}
                fill="rgba(5, 8, 20, 0.92)"
                stroke={COLORS.poleCoral}
                strokeWidth={1.6}
              />
              <text
                x={(isPortrait ? mapXLocal(25.5) : mapXLocal(31.2)) + 159}
                y={mapYLocal(6.3) + 32}
                fill={COLORS.poleCoral}
                fontSize={18}
                fontWeight={700}
                textAnchor="middle"
              >
                红色空隙 = 趋势线画不出的起伏误差
              </text>
            </g>
          )}

          {/* Green curve: ONLY appears once we actually start stacking zero waves! */}
          {isStacking && harmonicPath && (
            <path
              d={harmonicPath}
              fill="none"
              stroke={COLORS.harmonicGreen}
              strokeWidth={3.8}
              strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 12px ${COLORS.harmonicGreenGlow})` }}
            />
          )}
        </svg>
      </div>

      {/* Bottom Visual Bridge: [Mini 2D Map] --反演--> [Single Wave Oscilloscope] | [50 Zero Strings] */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 994 : 684,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          height: isPortrait ? 658 : 186,
          padding: isPortrait ? '20px 24px' : '14px 24px',
          borderRadius: 22,
          backgroundColor: COLORS.bgCard,
          border: `1.5px solid ${
            isRunaway
              ? 'rgba(251, 113, 133, 0.55)'
              : isLocked05
                ? 'rgba(251, 191, 36, 0.55)'
                : isStacking
                  ? 'rgba(52, 211, 153, 0.35)'
                  : COLORS.borderSubtle
          }`,
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          justifyContent: isPortrait ? 'space-between' : undefined,
          alignItems: isPortrait ? 'stretch' : 'center',
          gap: isPortrait ? 16 : 18,
          opacity: 0.25 + workshopIn * 0.75,
          transform: `translateY(${(1 - workshopIn) * 14}px)`,
        }}
      >
        {/* Top Row in portrait (Cols 1 & 2 side-by-side) or Col 1 in landscape */}
        <div
          style={
            isPortrait
              ? { display: 'flex', alignItems: 'center', gap: 16 }
              : { display: 'contents' }
          }
        >
        {/* COLUMN 1: Live Mini 2D Map showing X-coord (amplitude) & Y-coord (frequency) */}
        <div
          style={{
            width: isPortrait ? 310 : 244,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: isPortrait ? 24 : 16, fontWeight: 800, color: COLORS.textPrimary }}>
              地图上的零点
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 19 : 13,
                fontWeight: 700,
                color: isRunaway ? COLORS.poleCoral : COLORS.criticalGold,
              }}
            >
              ({liveSigma.toFixed(2)}, {liveT.toFixed(1)})
            </span>
          </div>

          <div
            style={{
              borderRadius: 12,
              backgroundColor: 'rgba(5, 8, 20, 0.82)',
              border: `1px solid ${isRunaway ? 'rgba(251, 113, 133, 0.45)' : 'rgba(148, 163, 184, 0.2)'}`,
              padding: '2px 4px',
            }}
          >
            <svg width={MAP_MINI_W} height={MAP_MINI_H} viewBox={`0 0 ${MAP_MINI_W} ${MAP_MINI_H}`}>
              {/* 0..1 mystery strip */}
              <rect
                x={mapMiniX(0)}
                y={10}
                width={mapMiniX(1) - mapMiniX(0)}
                height={MAP_MINI_H - 28}
                fill="rgba(167, 139, 250, 0.09)"
                rx={4}
              />
              {[0, 1].map((v) => (
                <g key={v}>
                  <line
                    x1={mapMiniX(v)}
                    y1={10}
                    x2={mapMiniX(v)}
                    y2={MAP_MINI_H - 18}
                    stroke="rgba(148, 163, 184, 0.35)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={mapMiniX(v)}
                    y={MAP_MINI_H - 4}
                    fill={COLORS.textMuted}
                    fontSize={11}
                    fontFamily={FONTS.mono}
                    textAnchor="middle"
                  >
                    {v}
                  </text>
                </g>
              ))}

              {/* 0.5 Golden centerline */}
              <line
                x1={mapMiniX(0.5)}
                y1={10}
                x2={mapMiniX(0.5)}
                y2={MAP_MINI_H - 18}
                stroke={COLORS.criticalGold}
                strokeWidth={2.5}
              />
              <text
                x={mapMiniX(0.5)}
                y={MAP_MINI_H - 4}
                fill={COLORS.criticalGold}
                fontSize={12}
                fontFamily={FONTS.mono}
                fontWeight={800}
                textAnchor="middle"
              >
                0.5
              </text>

              {/* Frequency direction highlight arrow during Line 2 first half */}
              {isFreqDemo && (
                <g>
                  <line
                    x1={mapMiniX(0.2)}
                    y1={MAP_MINI_H - 28}
                    x2={mapMiniX(0.2)}
                    y2={22}
                    stroke={COLORS.zetaViolet}
                    strokeWidth={2.2}
                  />
                  <polygon
                    points={`${mapMiniX(0.2)},16 ${mapMiniX(0.2) - 4},25 ${mapMiniX(0.2) + 4},25`}
                    fill={COLORS.zetaViolet}
                  />
                  <text
                    x={mapMiniX(0.2) + 8}
                    y={30}
                    fill={COLORS.zetaViolet}
                    fontSize={11}
                    fontWeight={700}
                  >
                    纵↑密
                  </text>
                </g>
              )}

              {/* Amplitude drift guide during counterfactual test */}
              {isRunaway && (
                <line
                  x1={mapMiniX(0.5)}
                  y1={mapMiniY(liveT)}
                  x2={mapMiniX(liveSigma)}
                  y2={mapMiniY(liveT)}
                  stroke={COLORS.poleCoral}
                  strokeWidth={2.4}
                  strokeDasharray="3 2"
                />
              )}

              {/* Stacked zeros dots along 0.5 during Line 4 */}
              {isStacking &&
                RIEMANN_ZEROS_T.slice(0, displayZeroCount).map((zt) => (
                  <circle
                    key={zt}
                    cx={mapMiniX(0.5)}
                    cy={mapMiniY(zt)}
                    r={2.2}
                    fill={COLORS.criticalGold}
                    opacity={0.75}
                  />
                ))}

              {/* Active zero dot */}
              <circle
                cx={mapMiniX(liveSigma)}
                cy={mapMiniY(liveT)}
                r={isLocked05 ? 11 + 3 * Math.sin(frame * 0.25) : 9}
                fill={
                  isRunaway
                    ? 'rgba(251, 113, 133, 0.32)'
                    : 'rgba(251, 191, 36, 0.3)'
                }
              />
              <circle
                cx={mapMiniX(liveSigma)}
                cy={mapMiniY(liveT)}
                r={5}
                fill={isRunaway ? COLORS.poleCoral : COLORS.criticalGold}
                stroke="#050814"
                strokeWidth={1.5}
              />
            </svg>
          </div>

          <div
            style={{
              fontSize: isPortrait ? 20 : 12,
              textAlign: 'center',
              color: isRunaway
                ? COLORS.poleCoral
                : isLocked05
                  ? COLORS.criticalGold
                  : COLORS.textSecondary,
              fontWeight: isRunaway || isLocked05 ? 700 : 600,
            }}
          >
            {isRunaway
              ? '横坐标右移 → 振幅失控！'
              : isLocked05
                ? '锁定 0.5 → 振幅最小最稳'
                : isFreqDemo
                  ? '纵坐标升高 → 波浪变密'
                  : '纵坐标定频率 · 横坐标定振幅'}
          </div>
        </div>

        {/* Inversion Bridge Arrow */}
        <div
          style={{
            width: 44,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: isRunaway ? COLORS.poleCoral : COLORS.criticalGold,
            }}
          >
            反演
          </span>
          <svg width={40} height={20} viewBox="0 0 40 20">
            <line
              x1={2}
              y1={10}
              x2={30}
              y2={10}
              stroke={isRunaway ? COLORS.poleCoral : COLORS.criticalGold}
              strokeWidth={2.5}
              strokeDasharray="4 3"
            />
            <polygon
              points="38,10 27,4 27,16"
              fill={isRunaway ? COLORS.poleCoral : COLORS.criticalGold}
            />
          </svg>
        </div>

        {/* COLUMN 2: Live Single-Zero Wave Oscilloscope */}
        <div
          style={{
            width: isPortrait ? undefined : 556,
            flex: isPortrait ? 1 : undefined,
            flexShrink: isPortrait ? 1 : 0,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: isPortrait ? 25 : 18,
                fontWeight: 800,
                color: isRunaway ? COLORS.poleCoral : COLORS.criticalGold,
              }}
            >
              {isStacking
                ? `正在叠加：第 ${activeWaveIdx + 1} 个零点波浪`
                : isRunaway
                  ? `若横坐标 = ${liveSigma.toFixed(2)}（振幅飙升！）`
                  : isLocked05
                    ? '回到 0.5 金线：波浪振幅锁到最小'
                    : '纵坐标越高 → 吐出的波浪越密'}
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 19 : 14,
                color: isFreqDemo
                  ? COLORS.zetaViolet
                  : isRunaway
                    ? COLORS.poleCoral
                    : COLORS.textSecondary,
                fontWeight: isFreqDemo || isRunaway ? 700 : 600,
              }}
            >
              {isAmpDemo
                ? `振幅 ∝ x^${liveSigma.toFixed(2)}`
                : `纵坐标 ${liveT.toFixed(1)} · ${liveT < 26 ? '低频宽波' : liveT < 55 ? '中频波浪' : '高频细波'}`}
            </span>
          </div>

          <div
            style={{
              borderRadius: 12,
              backgroundColor: 'rgba(5, 8, 20, 0.82)',
              border: `1px solid ${isRunaway ? 'rgba(251, 113, 133, 0.5)' : 'rgba(251, 191, 36, 0.28)'}`,
              padding: '4px 6px',
            }}
          >
            <svg
              width={isPortrait ? '100%' : MINI_W}
              height={isPortrait ? 128 : MINI_H}
              viewBox={`0 0 ${MINI_W} ${MINI_H}`}
            >
              <line
                x1={84}
                y1={MINI_H / 2}
                x2={MINI_W - 10}
                y2={MINI_H / 2}
                stroke="rgba(148, 163, 184, 0.24)"
                strokeDasharray="4 4"
              />
              <text
                x={8}
                y={24}
                fill={COLORS.harmonicGreen}
                fontSize={isPortrait ? 16 : 12}
                fontWeight={700}
              >
                + 往上补齐
              </text>
              <text
                x={8}
                y={MINI_H - 10}
                fill={COLORS.poleCoral}
                fontSize={isPortrait ? 16 : 12}
                fontWeight={700}
              >
                − 往下压平
              </text>
              <path
                d={singleWavePath}
                fill="none"
                stroke={waveStrokeColor}
                strokeWidth={isRunaway ? 3.2 : 2.7}
                strokeLinejoin="round"
                style={{
                  filter: `drop-shadow(0 0 8px ${
                    isRunaway ? 'rgba(251, 113, 133, 0.65)' : COLORS.criticalGoldGlow
                  })`,
                }}
              />
            </svg>
          </div>

          <div style={{ fontSize: isPortrait ? 20 : 13.5, color: COLORS.textSecondary }}>
            叠加原理：<span style={{ color: COLORS.zetaViolet, fontWeight: 700 }}>紫色趋势线</span> +{' '}
            <span style={{ color: COLORS.criticalGold, fontWeight: 700 }}>波浪₁ + 波浪₂ + …</span>{' '}
            = <span style={{ color: COLORS.harmonicGreen, fontWeight: 700 }}>逼近蓝色阶梯</span>
          </div>
        </div>
        </div>

        {/* Divider */}
        <div
          style={{
            width: isPortrait ? '100%' : 1,
            height: isPortrait ? 1 : 138,
            backgroundColor: COLORS.borderSubtle,
            flexShrink: 0,
          }}
        />

        {/* COLUMN 3: 50 Zero-Strings Harmonic Spectrum */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: isPortrait ? 16 : 10 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: isPortrait ? 30 : 19, fontWeight: 800, color: COLORS.textPrimary }}>
              50 根「零点琴弦」逐层合唱
            </span>
            <span style={{ fontSize: isPortrait ? 22 : 14, color: COLORS.textSecondary }}>
              频率从低到高，雕刻每级台阶
            </span>
          </div>

          <div
            style={{
              height: isPortrait ? 180 : 92,
              display: 'flex',
              alignItems: 'flex-end',
              gap: isPortrait ? 7 : 5,
            }}
          >
            {RIEMANN_ZEROS_T.map((tVal, idx) => {
              const active = isStacking && idx + 1 <= numZeros;
              const isCurrent = isStacking && idx === activeWaveIdx;
              const partial = isStacking
                ? active
                  ? 1
                  : Math.max(0, Math.min(1, numZeros - idx))
                : 0;
              const barH =
                (isPortrait ? 40 : 22) +
                (1 - idx / (TOTAL_ZEROS + 8)) *
                  (isPortrait ? 124 : 64) *
                  (0.76 + 0.24 * Math.sin(frame * 0.14 + idx * 0.8));

              return (
                <div
                  key={tVal}
                  style={{
                    flex: 1,
                    height: active ? barH : 10 + partial * 24,
                    borderRadius: 4,
                    background: isCurrent
                      ? COLORS.criticalGold
                      : active
                        ? `linear-gradient(180deg, ${COLORS.criticalGold}, ${COLORS.harmonicGreen})`
                        : 'rgba(148, 163, 184, 0.18)',
                    boxShadow: isCurrent
                      ? `0 0 14px ${COLORS.criticalGoldGlow}`
                      : active
                        ? `0 0 8px ${COLORS.harmonicGreenGlow}`
                        : 'none',
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </MathStage>
  );
};
