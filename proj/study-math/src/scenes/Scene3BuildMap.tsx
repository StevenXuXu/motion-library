import React, { useMemo } from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH } from '../theme';
import { zeta } from '../math/riemann';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

// Left Panel: 2D Map Coordinates (a in [0.2, 2.6], b in [0, 26])
const MAP_W = 810;
const MAP_H = 588;
const MAP_PAD_L = 78;
const MAP_PAD_R = 32;
const MAP_PAD_T = 36;
const MAP_PAD_B = 58;
const A_MIN = 0.2;
const A_MAX = 2.6;
const B_MIN = 0;
const B_MAX = 26;

const mapCoordX = (a: number) =>
  MAP_PAD_L + ((a - A_MIN) / (A_MAX - A_MIN)) * (MAP_W - MAP_PAD_L - MAP_PAD_R);
const mapCoordY = (b: number) =>
  MAP_H - MAP_PAD_B - ((b - B_MIN) / (B_MAX - B_MIN)) * (MAP_H - MAP_PAD_T - MAP_PAD_B);

// Right Panel: Upper Arrow Stage (leaving clean space below for the 4-arrow recipe cards)
const VEC_W = 810;
const VEC_H = 408;
const ORIGIN_X = 240;
const ORIGIN_Y = 212;
const SCALE = 165;

const ARROW_COUNT = 24;

// Smooth continuous color ramp for real |zeta(a + b*i)| distance map
function distanceToColor(mag: number, alphaScale = 1): string {
  const v = Math.min(1, mag / 2.6);
  if (mag < 0.35) {
    const pit = Math.pow(1 - mag / 0.35, 1.8);
    const r = Math.round(20 + pit * 231);
    const g = Math.round(32 + pit * 159);
    const b = Math.round(82 - pit * 46);
    return `rgba(${r}, ${g}, ${b}, ${(0.45 + pit * 0.52) * alphaScale})`;
  }
  const r = Math.round(18 + v * 46);
  const g = Math.round(30 + v * 162);
  const b = Math.round(84 + v * 165);
  return `rgba(${r}, ${g}, ${b}, ${(0.34 + v * 0.62) * alphaScale})`;
}

const RULE_ITEMS = [
  { n: 1, tag: '基准', isPrime: false, color: '#E2E8F0' },
  { n: 2, tag: '素数', isPrime: true, color: COLORS.primeCyan },
  { n: 3, tag: '素数', isPrime: true, color: COLORS.primeCyan },
  { n: 4, tag: '2×2', isPrime: false, color: COLORS.zetaViolet },
];

export const Scene3BuildMap: React.FC<SceneProps> = ({
  durationInFrames = 1281,
  globalStartFrame = 903,
  totalDurationFrames = 4120,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;

  // Read exact frame timings of the 6 narration lines in buildMap
  const lines = useMemo(() => getSceneLineTimings('buildMap'), []);
  const l1Start = lines[1]?.startFrame ?? 180;
  const l2Start = lines[2]?.startFrame ?? 430;
  const l3Start = lines[3]?.startFrame ?? 630;
  const l3Mid = lines[3]
    ? Math.round((lines[3].startFrame + lines[3].endFrame) * 0.5)
    : 760;
  const l4Start = lines[4]?.startFrame ?? 895;
  const l5Start = lines[5]?.startFrame ?? 1060;
  const zeroHitFrame = lines[5]
    ? Math.round(lines[5].startFrame + (lines[5].endFrame - lines[5].startFrame) * 0.48)
    : 1160;

  const headerIn = spring({ frame, fps, config: SPRING_SMOOTH });

  // Precompute 48 x 44 real |zeta(a + bi)| distance grid
  const heatmapCells = useMemo(() => {
    const cols = 48;
    const rows = 44;
    const cellW = (MAP_W - MAP_PAD_L - MAP_PAD_R) / cols;
    const cellH = (MAP_H - MAP_PAD_T - MAP_PAD_B) / rows;
    const cells: Array<{
      x: number;
      y: number;
      w: number;
      h: number;
      color: string;
      col: number;
      row: number;
    }> = [];
    for (let c = 0; c < cols; c++) {
      const a = A_MIN + ((c + 0.5) / cols) * (A_MAX - A_MIN);
      for (let r = 0; r < rows; r++) {
        const b = B_MIN + ((r + 0.5) / rows) * (B_MAX - B_MIN);
        const distPole = Math.hypot(a - 1, b);
        const z = zeta({ re: a, im: b });
        const mag = distPole < 0.16 ? 2.6 : Math.hypot(z.re, z.im);
        cells.push({
          x: MAP_PAD_L + c * cellW,
          y: MAP_H - MAP_PAD_B - (r + 1) * cellH,
          w: cellW + 0.6,
          h: cellH + 0.6,
          color: distanceToColor(mag),
          col: c,
          row: r,
        });
      }
    }
    return { cells, cols, rows };
  }, []);

  // Progressive arrow appearance:
  // Line 1: #1, #2, #3, #4 appear one by one cleanly so viewers grasp how each arrow is built!
  // Line 2: remaining arrows #5..#24 extend head-to-tail to form the endpoint
  const arrowCountFloat = interpolate(
    frame,
    [l1Start + 10, l2Start - 10, l2Start + 20, l3Start - 25],
    [1, 4.2, 4.2, ARROW_COUNT],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const visibleArrows = Math.min(ARROW_COUNT, Math.max(1, Math.ceil(arrowCountFloat)));

  // Interactive (a, b) cursor movement strictly synced to spoken narration:
  // - Lines 0..2: stay at (1.60, 0.0) so straight head-to-tail shrinking arrows are crystal clear
  // - Line 3 first half: vary X (1.60 -> 2.40 -> 1.35) showing "横坐标越大，箭头缩得越短"
  // - Line 3 second half: vary Y (0 -> 8.5) showing "纵坐标越大，每根箭头转得越弯，直线卷成螺旋"
  // - Line 4: hold at (1.35, 8.5) to measure distance & stamp brightness onto the map!
  // - Line 5: glide to (0.50, 14.135) while painting the full map -> arrows cancel at Origin!
  const currentA = interpolate(
    frame,
    [0, l3Start, l3Start + 65, l3Mid, l4Start, l5Start, zeroHitFrame, durationInFrames],
    [1.6, 1.6, 2.4, 1.35, 1.35, 1.35, 0.5, 0.5],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );

  const currentB = interpolate(
    frame,
    [0, l3Mid - 10, l4Start - 10, l5Start, zeroHitFrame, durationInFrames],
    [0, 0, 8.5, 8.5, 14.135, 14.135],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );

  // Smoothly blend partial sum endpoint to true analytic zeta(0.5 + 14.135i) = (0, 0) as we enter a < 1
  const zeroBlend = interpolate(frame, [l5Start + 20, zeroHitFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const { segments, endRe, endIm, trueMag } = useMemo(() => {
    const segs: Array<{
      n: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      len: number;
      ang: number;
    }> = [];
    let rx = 0;
    let ry = 0;
    const rawPts: Array<{ re: number; im: number }> = [{ re: 0, im: 0 }];

    for (let n = 1; n <= visibleArrows; n++) {
      const partial = Math.min(1, Math.max(0, arrowCountFloat - (n - 1)));
      const len = Math.pow(n, -currentA) * partial;
      const ang = -currentB * Math.log(n);
      rx += len * Math.cos(ang);
      ry += len * Math.sin(ang);
      rawPts.push({ re: rx, im: ry });
    }

    const zTrue = zeta({ re: currentA, im: currentB });
    const targetRe =
      rawPts[rawPts.length - 1].re * (1 - zeroBlend) + zTrue.re * zeroBlend;
    const targetIm =
      rawPts[rawPts.length - 1].im * (1 - zeroBlend) + zTrue.im * zeroBlend;
    const dxErr = targetRe - rawPts[rawPts.length - 1].re;
    const dyErr = targetIm - rawPts[rawPts.length - 1].im;

    for (let i = 0; i < visibleArrows; i++) {
      const t1 = i / visibleArrows;
      const t2 = (i + 1) / visibleArrows;
      const p1Re = rawPts[i].re + dxErr * t1;
      const p1Im = rawPts[i].im + dyErr * t1;
      const p2Re = rawPts[i + 1].re + dxErr * t2;
      const p2Im = rawPts[i + 1].im + dyErr * t2;
      segs.push({
        n: i + 1,
        x1: ORIGIN_X + p1Re * SCALE,
        y1: ORIGIN_Y - p1Im * SCALE,
        x2: ORIGIN_X + p2Re * SCALE,
        y2: ORIGIN_Y - p2Im * SCALE,
        len: Math.hypot(p2Re - p1Re, p2Im - p1Im),
        ang: Math.atan2(-(p2Im - p1Im), p2Re - p1Re),
      });
    }

    return {
      segments: segs,
      endRe: targetRe,
      endIm: targetIm,
      trueMag: Math.hypot(targetRe, targetIm),
    };
  }, [visibleArrows, arrowCountFloat, currentA, currentB, zeroBlend]);

  const endX = ORIGIN_X + endRe * SCALE;
  const endY = ORIGIN_Y - endIm * SCALE;

  // Stage highlights synced to narration
  const isShowingRecipe = frame >= l1Start && frame < l3Start;
  const isAdjustingA = frame >= l3Start && frame < l3Mid;
  const isAdjustingB = frame >= l3Mid && frame < l4Start;
  const isStampingDistance = frame >= l4Start && frame < l5Start;
  const isZeroPit = frame >= zeroHitFrame - 6;

  // Stamped sample points on left map BEFORE full heatmap sweep (shows visual causality!)
  const stamp1Alpha = spring({
    frame: frame - (l4Start + 14),
    fps,
    config: SPRING_SMOOTH,
  });
  const stampTransferProgress = interpolate(
    frame,
    [l4Start + 6, l4Start + 62],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );

  // Full 2D terrain heatmap sweeps from right to left across the map during Line 5
  const heatmapReveal = interpolate(
    frame,
    [l5Start, zeroHitFrame + 8],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    },
  );

  const goldLineReveal = interpolate(
    frame,
    [zeroHitFrame - 24, zeroHitFrame + 10],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const cursorMapX = mapCoordX(currentA);
  const cursorMapY = mapCoordY(currentB);
  const zeroPitX = mapCoordX(0.5);
  const zeroPitY = mapCoordY(14.135);

  // Sample point 1 (demonstrated at (1.35, 8.5) during Line 4, using same 24-arrow chain so left & right readouts match!)
  const sampleMag = useMemo(() => {
    let rx = 0;
    let ry = 0;
    for (let n = 1; n <= ARROW_COUNT; n++) {
      const len = Math.pow(n, -1.35);
      const ang = -8.5 * Math.log(n);
      rx += len * Math.cos(ang);
      ry += len * Math.sin(ang);
    }
    return Math.hypot(rx, ry);
  }, []);

  // Smart non-overlapping endpoint callout position (always pushed outward away from origin/spiral)
  const outDx = endX - ORIGIN_X;
  const outDy = endY - ORIGIN_Y;
  const outLen = Math.hypot(outDx, outDy) || 1;
  const calloutX =
    endX > ORIGIN_X + 60
      ? Math.min(VEC_W - 210, endX + 34)
      : Math.max(30, endX + (outDx / outLen) * 55);
  const calloutY =
    Math.abs(outDy) < 35
      ? ORIGIN_Y - 76
      : Math.max(44, Math.min(VEC_H - 54, endY + (outDy > 0 ? 52 : -58)));

  // Active step badge text for top-right guidance
  const phaseLabel = isZeroPit
    ? '终点绕回起点 → 发现零点！'
    : heatmapReveal > 0.02
      ? '遍历所有坐标 → 绘成二维地图'
      : isStampingDistance
        ? '终点距离 → 涂成地图亮度'
        : isAdjustingB
          ? '纵坐标升高 → 箭头逐个弯转成螺旋'
          : isAdjustingA
            ? '横坐标变大 → 后面箭头缩得越短'
            : isShowingRecipe
              ? '数字越大箭头越短，首尾相连'
              : '将自然数打包成旋转箭头';

  return (
    <MathStage
      chapterNumber="02"
      chapterTitle="核心原理：一排素数如何变成二维地图？"
      globalProgress={(globalStartFrame + frame) / totalDurationFrames}
    >
      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 128 : 100,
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
        <div style={{ fontSize: isPortrait ? 40 : 40, fontWeight: 800, lineHeight: 1.25 }}>
          每个数字造一根
          <span style={{ color: COLORS.primeCyan }}>「旋转箭头」</span>
          ，终点距离涂成
          <span style={{ color: COLORS.criticalGold }}>二维地图</span>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 14,
            fontFamily: FONTS.mono,
            fontSize: isPortrait ? 28 : 19,
          }}
        >
          <div
            style={{
              padding: isPortrait ? '10px 20px' : '8px 16px',
              borderRadius: 12,
              backgroundColor: isAdjustingA
                ? 'rgba(56, 189, 248, 0.26)'
                : 'rgba(15, 23, 46, 0.78)',
              border: `1.5px solid ${isAdjustingA ? COLORS.primeCyan : COLORS.borderSubtle}`,
              color: isAdjustingA ? COLORS.primeCyan : COLORS.textSecondary,
              fontWeight: 700,
              boxShadow: isAdjustingA ? `0 0 18px ${COLORS.primeCyanGlow}` : 'none',
            }}
          >
            横坐标(缩短): {currentA.toFixed(2)}
          </div>
          <div
            style={{
              padding: isPortrait ? '10px 20px' : '8px 16px',
              borderRadius: 12,
              backgroundColor: isAdjustingB
                ? 'rgba(167, 139, 250, 0.28)'
                : 'rgba(15, 23, 46, 0.78)',
              border: `1.5px solid ${isAdjustingB ? COLORS.zetaViolet : COLORS.borderSubtle}`,
              color: isAdjustingB ? COLORS.zetaViolet : COLORS.textSecondary,
              fontWeight: 700,
              boxShadow: isAdjustingB ? `0 0 18px ${COLORS.zetaVioletGlow}` : 'none',
            }}
          >
            纵坐标(旋转): {currentB.toFixed(1)}
          </div>
        </div>
      </div>

      {/* Dual Interactive Panels (above bottom subtitle safe zone) */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 326 : 170,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          height: isPortrait ? 1326 : 706,
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          gap: isPortrait ? 18 : 36,
        }}
      >
        {/* LEFT PANEL: The 2D Map Being Painted */}
        <div
          style={{
            flex: isPortrait ? 0.88 : 1,
            minHeight: 0,
            borderRadius: 24,
            backgroundColor: COLORS.bgPanel,
            border: `1px solid ${isStampingDistance || isZeroPit ? 'rgba(251, 191, 36, 0.45)' : COLORS.borderSubtle}`,
            padding: '16px 22px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6,
            }}
          >
            <span style={{ fontSize: isPortrait ? 30 : 24, fontWeight: 800 }}>
              第一步：在二维地图上选坐标
            </span>
            <span style={{ fontSize: isPortrait ? 22 : 17, color: COLORS.textSecondary }}>
              越亮=距离越远 · 金点=0
            </span>
          </div>

          <svg
            width={isPortrait ? '100%' : MAP_W}
            height={isPortrait ? '100%' : MAP_H}
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            style={isPortrait ? { flex: 1, minHeight: 0 } : undefined}
          >
            {/* Subtle coordinate grid */}
            {[0.5, 1.0, 1.5, 2.0, 2.5].map((aVal) => (
              <line
                key={`gx-${aVal}`}
                x1={mapCoordX(aVal)}
                y1={MAP_PAD_T}
                x2={mapCoordX(aVal)}
                y2={MAP_H - MAP_PAD_B}
                stroke="rgba(148, 163, 184, 0.08)"
              />
            ))}
            {[5, 10, 15, 20, 25].map((bVal) => (
              <line
                key={`gy-${bVal}`}
                x1={MAP_PAD_L}
                y1={mapCoordY(bVal)}
                x2={MAP_W - MAP_PAD_R}
                y2={mapCoordY(bVal)}
                stroke="rgba(148, 163, 184, 0.08)"
              />
            ))}

            {/* Real |zeta(a + bi)| Heatmap sweeping smoothly right -> left */}
            {heatmapReveal > 0 && (
              <g>
                {heatmapCells.cells.map((cell, i) => {
                  const colProgress = (heatmapCells.cols - cell.col) / heatmapCells.cols;
                  const cellAlpha = Math.max(
                    0,
                    Math.min(1, (heatmapReveal - colProgress * 0.88) / 0.12),
                  );
                  if (cellAlpha <= 0) return null;
                  return (
                    <rect
                      key={i}
                      x={cell.x}
                      y={cell.y}
                      width={cell.w}
                      height={cell.h}
                      fill={cell.color}
                      opacity={cellAlpha}
                    />
                  );
                })}
              </g>
            )}

            {/* Stamped sample dot at (1.35, 8.5) during Line 4 so viewer sees "right distance -> left brightness" */}
            {stamp1Alpha > 0.01 && heatmapReveal < 0.7 && (
              <g opacity={stamp1Alpha * (1 - heatmapReveal * 1.1)}>
                <circle
                  cx={mapCoordX(1.35)}
                  cy={mapCoordY(8.5)}
                  r={22}
                  fill={distanceToColor(sampleMag, 0.9)}
                  stroke={COLORS.harmonicGreen}
                  strokeWidth={2}
                />
                <line
                  x1={mapCoordX(1.35)}
                  y1={mapCoordY(8.5) - 22}
                  x2={mapCoordX(1.35)}
                  y2={mapCoordY(8.5) - 42}
                  stroke={COLORS.harmonicGreen}
                  strokeWidth={1.8}
                  strokeDasharray="3 3"
                />
                <rect
                  x={mapCoordX(1.35) - 108}
                  y={mapCoordY(8.5) - 90}
                  width={216}
                  height={46}
                  rx={12}
                  fill="rgba(5, 8, 20, 0.94)"
                  stroke={COLORS.harmonicGreen}
                  strokeWidth={1.6}
                />
                <text
                  x={mapCoordX(1.35)}
                  y={mapCoordY(8.5) - 61}
                  fill={COLORS.harmonicGreen}
                  fontSize={17}
                  fontWeight={700}
                  textAnchor="middle"
                >
                  涂入亮度（距离 {sampleMag.toFixed(2)}）
                </text>
              </g>
            )}

            {/* Golden 0.5 reference line revealed only when scanning toward the zero pit */}
            {goldLineReveal > 0.01 && (
              <g opacity={goldLineReveal}>
                <line
                  x1={mapCoordX(0.5)}
                  y1={MAP_PAD_T}
                  x2={mapCoordX(0.5)}
                  y2={MAP_H - MAP_PAD_B}
                  stroke={COLORS.criticalGold}
                  strokeDasharray="6 6"
                  strokeWidth={2.5}
                />
                <text
                  x={mapCoordX(0.5)}
                  y={MAP_PAD_T - 10}
                  fill={COLORS.criticalGold}
                  fontSize={17}
                  fontWeight={800}
                  textAnchor="middle"
                >
                  0.5 中轴线
                </text>
              </g>
            )}

            {/* Axes */}
            <line
              x1={MAP_PAD_L}
              y1={MAP_H - MAP_PAD_B}
              x2={MAP_W - MAP_PAD_R}
              y2={MAP_H - MAP_PAD_B}
              stroke={COLORS.gridAxis}
              strokeWidth={2}
            />
            <line
              x1={MAP_PAD_L}
              y1={MAP_PAD_T}
              x2={MAP_PAD_L}
              y2={MAP_H - MAP_PAD_B}
              stroke={COLORS.gridAxis}
              strokeWidth={2}
            />

            {/* X-axis ticks (a) */}
            {[0.5, 1.0, 1.5, 2.0, 2.5].map((aVal) => (
              <g key={aVal}>
                <line
                  x1={mapCoordX(aVal)}
                  y1={MAP_H - MAP_PAD_B}
                  x2={mapCoordX(aVal)}
                  y2={MAP_H - MAP_PAD_B + 7}
                  stroke={COLORS.gridAxis}
                />
                <text
                  x={mapCoordX(aVal)}
                  y={MAP_H - MAP_PAD_B + 26}
                  fill={
                    aVal === 0.5 && goldLineReveal > 0.2
                      ? COLORS.criticalGold
                      : COLORS.textSecondary
                  }
                  fontSize={isPortrait ? 22 : 16}
                  fontFamily={FONTS.mono}
                  fontWeight={aVal === 0.5 && goldLineReveal > 0.2 ? 800 : 600}
                  textAnchor="middle"
                >
                  {aVal}
                </text>
              </g>
            ))}
            <text
              x={(MAP_PAD_L + MAP_W - MAP_PAD_R) / 2}
              y={MAP_H - 4}
              fill={isAdjustingA ? COLORS.primeCyan : COLORS.textSecondary}
              fontSize={isPortrait ? 23 : 18}
              fontWeight={700}
              textAnchor="middle"
            >
              横坐标 → 控制箭头越往后缩得多短
            </text>

            {/* Y-axis ticks (b) */}
            {[0, 10, 20].map((bVal) => (
              <g key={bVal}>
                <line
                  x1={MAP_PAD_L - 7}
                  y1={mapCoordY(bVal)}
                  x2={MAP_PAD_L}
                  y2={mapCoordY(bVal)}
                  stroke={COLORS.gridAxis}
                />
                <text
                  x={MAP_PAD_L - 14}
                  y={mapCoordY(bVal) + 7}
                  fill={COLORS.textSecondary}
                  fontSize={isPortrait ? 22 : 16}
                  fontFamily={FONTS.mono}
                  textAnchor="end"
                >
                  {bVal}
                </text>
              </g>
            ))}
            <text
              x={22}
              y={(MAP_PAD_T + MAP_H - MAP_PAD_B) / 2}
              fill={isAdjustingB ? COLORS.zetaViolet : COLORS.textSecondary}
              fontSize={isPortrait ? 23 : 18}
              fontWeight={700}
              textAnchor="middle"
              transform={`rotate(-90, 22, ${(MAP_PAD_T + MAP_H - MAP_PAD_B) / 2})`}
            >
              纵坐标 → 控制箭头依次旋转多快
            </text>

            {/* Projection guide crosshairs for live cursor */}
            <line
              x1={cursorMapX}
              y1={MAP_H - MAP_PAD_B}
              x2={cursorMapX}
              y2={cursorMapY}
              stroke="rgba(56, 189, 248, 0.55)"
              strokeDasharray="4 4"
            />
            <line
              x1={MAP_PAD_L}
              y1={cursorMapY}
              x2={cursorMapX}
              y2={cursorMapY}
              stroke="rgba(167, 139, 250, 0.55)"
              strokeDasharray="4 4"
            />

            {/* Highlight Zero Pit when cursor arrives at (0.5, 14.135) */}
            {isZeroPit && (
              <g>
                <circle
                  cx={zeroPitX}
                  cy={zeroPitY}
                  r={22 + 6 * Math.sin(frame * 0.2)}
                  fill="none"
                  stroke={COLORS.criticalGold}
                  strokeWidth={3}
                />
                <rect
                  x={zeroPitX + 26}
                  y={zeroPitY - 26}
                  width={236}
                  height={52}
                  rx={12}
                  fill="rgba(5, 8, 20, 0.92)"
                  stroke={COLORS.criticalGold}
                  strokeWidth={1.8}
                />
                <text
                  x={zeroPitX + 144}
                  y={zeroPitY + 6}
                  fill={COLORS.criticalGold}
                  fontSize={18}
                  fontWeight={800}
                  textAnchor="middle"
                >
                  距离 = 0（发现零点！）
                </text>
              </g>
            )}

            {/* Live Map Cursor */}
            <circle
              cx={cursorMapX}
              cy={cursorMapY}
              r={14}
              fill={isZeroPit ? 'rgba(251, 191, 36, 0.35)' : 'rgba(255, 255, 255, 0.24)'}
            />
            <circle
              cx={cursorMapX}
              cy={cursorMapY}
              r={6.5}
              fill={isZeroPit ? COLORS.criticalGold : '#FFFFFF'}
              stroke="#050814"
              strokeWidth={2}
            />

            {/* Subtle animated transfer pulse arriving from the right panel during Line 4 */}
            {isStampingDistance && stampTransferProgress > 0 && stampTransferProgress < 1 && (
              <g>
                <line
                  x1={MAP_W}
                  y1={cursorMapY}
                  x2={cursorMapX + (MAP_W - cursorMapX) * (1 - stampTransferProgress)}
                  y2={cursorMapY}
                  stroke={COLORS.criticalGold}
                  strokeWidth={3}
                  strokeDasharray="6 5"
                  opacity={0.85}
                />
                <circle
                  cx={cursorMapX + (MAP_W - cursorMapX) * (1 - stampTransferProgress)}
                  cy={cursorMapY}
                  r={7}
                  fill={COLORS.criticalGold}
                />
              </g>
            )}
          </svg>
        </div>

        {/* RIGHT PANEL: Head-to-Tail Arrows + Live 4-Arrow Construction Recipe */}
        <div
          style={{
            flex: isPortrait ? 1.12 : 1,
            minHeight: 0,
            borderRadius: 24,
            backgroundColor: COLORS.bgPanel,
            border: `1px solid ${isShowingRecipe || isAdjustingA || isAdjustingB ? 'rgba(56, 189, 248, 0.42)' : COLORS.borderSubtle}`,
            padding: '16px 22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Panel Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: isPortrait ? 29 : 24, fontWeight: 800 }}>
              第二步：把 1, 2, 3, 4… 变箭头相连
            </span>
            <span
              style={{
                fontSize: isPortrait ? 24 : 19,
                fontFamily: FONTS.mono,
                fontWeight: 800,
                padding: '5px 14px',
                borderRadius: 10,
                backgroundColor: isZeroPit
                  ? 'rgba(251, 191, 36, 0.16)'
                  : isStampingDistance
                    ? 'rgba(52, 211, 153, 0.2)'
                    : 'rgba(15, 23, 46, 0.7)',
                border: `1px solid ${isZeroPit ? COLORS.criticalGold : isStampingDistance ? COLORS.harmonicGreen : COLORS.borderSubtle}`,
                color: isZeroPit ? COLORS.criticalGold : COLORS.harmonicGreen,
              }}
            >
              终点距离：{trueMag.toFixed(2)}
            </span>
          </div>

          {/* Upper SVG: Spinning Head-to-Tail Arrow Chain */}
          <svg
            width={isPortrait ? '100%' : VEC_W}
            height={isPortrait ? '100%' : VEC_H}
            viewBox={`0 0 ${VEC_W} ${VEC_H}`}
            style={isPortrait ? { flex: 1, minHeight: 0 } : undefined}
          >
            {/* Active phase pill in top-left of SVG */}
            <g transform="translate(8, 8)">
              <rect
                width={318}
                height={34}
                rx={10}
                fill="rgba(5, 8, 20, 0.78)"
                stroke={
                  isZeroPit
                    ? COLORS.criticalGold
                    : isAdjustingB
                      ? COLORS.zetaViolet
                      : COLORS.primeCyan
                }
                strokeWidth={1.2}
                opacity={0.9}
              />
              <text
                x={14}
                y={22}
                fill={
                  isZeroPit
                    ? COLORS.criticalGold
                    : isAdjustingB
                      ? COLORS.zetaViolet
                      : COLORS.primeCyan
                }
                fontSize={15}
                fontWeight={700}
              >
                {phaseLabel}
              </text>
            </g>

            {/* Radial distance rings around origin */}
            {[0.5, 1.0, 1.5, 2.0].map((r) => (
              <circle
                key={r}
                cx={ORIGIN_X}
                cy={ORIGIN_Y}
                r={r * SCALE}
                fill="none"
                stroke="rgba(148, 163, 184, 0.11)"
                strokeDasharray="4 6"
              />
            ))}

            {/* Crosshair axes through origin */}
            <line
              x1={24}
              y1={ORIGIN_Y}
              x2={VEC_W - 24}
              y2={ORIGIN_Y}
              stroke="rgba(148, 163, 184, 0.22)"
            />
            <line
              x1={ORIGIN_X}
              y1={16}
              x2={ORIGIN_X}
              y2={VEC_H - 16}
              stroke="rgba(148, 163, 184, 0.22)"
            />

            {/* Golden dashed distance ruler from Origin to Final Endpoint */}
            {visibleArrows >= 3 && (
              <line
                x1={ORIGIN_X}
                y1={ORIGIN_Y}
                x2={endX}
                y2={endY}
                stroke={COLORS.criticalGold}
                strokeWidth={isStampingDistance ? 4.2 : 3}
                strokeDasharray="8 6"
                opacity={isZeroPit ? 0.25 : 0.95}
              />
            )}

            {/* Spinning head-to-tail arrows for n = 1, 2, 3, ... */}
            {segments.map((seg, idx) => {
              const isPrimeIdx = [2, 3, 5, 7, 11, 13, 17, 19, 23].includes(seg.n);
              const color =
                idx === 0
                  ? '#E2E8F0'
                  : isPrimeIdx
                    ? COLORS.primeCyan
                    : COLORS.zetaViolet;
              const dx = seg.x2 - seg.x1;
              const dy = seg.y2 - seg.y1;
              const pxLen = Math.hypot(dx, dy);
              const ux = pxLen > 0.1 ? dx / pxLen : 1;
              const uy = pxLen > 0.1 ? dy / pxLen : 0;
              const headSize = Math.min(11, Math.max(4, pxLen * 0.28));

              // Only show clean #1, #2, #3 labels when straight or wide enough (never overlapping!)
              const showStraightLabels = currentB < 2.2 && seg.n <= 4 && pxLen > 24;
              const showCurvedLabel1 = currentB >= 2.2 && !isZeroPit && seg.n === 1;
              const labelYOffset = seg.n % 2 === 1 ? 26 : -16;

              return (
                <g key={seg.n}>
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke={color}
                    strokeWidth={idx < 4 ? 4.2 : 2.6}
                    strokeLinecap="round"
                  />
                  {pxLen > 12 && (
                    <polygon
                      points={`${seg.x2},${seg.y2} ${seg.x2 - ux * headSize - uy * (headSize * 0.55)},${seg.y2 - uy * headSize + ux * (headSize * 0.55)} ${seg.x2 - ux * headSize + uy * (headSize * 0.55)},${seg.y2 - uy * headSize - ux * (headSize * 0.55)}`}
                      fill={color}
                    />
                  )}
                  {(showStraightLabels || showCurvedLabel1) && (
                    <text
                      x={(seg.x1 + seg.x2) / 2}
                      y={(seg.y1 + seg.y2) / 2 + (showCurvedLabel1 ? 26 : labelYOffset)}
                      fill={color}
                      fontSize={16}
                      fontFamily={FONTS.mono}
                      fontWeight={800}
                      textAnchor="middle"
                      style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 5 }}
                    >
                      #{seg.n}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Starting point Origin O */}
            <circle
              cx={ORIGIN_X}
              cy={ORIGIN_Y}
              r={isZeroPit ? 20 + 6 * Math.sin(frame * 0.22) : 10}
              fill="none"
              stroke={COLORS.criticalGold}
              strokeWidth={isZeroPit ? 3.5 : 2}
              opacity={isZeroPit ? 1 : 0.75}
            />
            <circle cx={ORIGIN_X} cy={ORIGIN_Y} r={6} fill={COLORS.criticalGold} />
            <text
              x={ORIGIN_X - 16}
              y={ORIGIN_Y + 28}
              fill={COLORS.criticalGold}
              fontSize={isPortrait ? 23 : 17}
              fontWeight={800}
              textAnchor="end"
              style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 5 }}
            >
              起点 (0)
            </text>

            {/* Final endpoint marker + clean non-overlapping callout */}
            <circle
              cx={endX}
              cy={endY}
              r={11}
              fill={isZeroPit ? 'rgba(251, 191, 36, 0.35)' : 'rgba(52, 211, 153, 0.32)'}
            />
            <circle
              cx={endX}
              cy={endY}
              r={6}
              fill={isZeroPit ? COLORS.criticalGold : COLORS.harmonicGreen}
            />
            {isZeroPit ? (
              <g>
                <line
                  x1={ORIGIN_X + 12}
                  y1={ORIGIN_Y - 18}
                  x2={ORIGIN_X + 95}
                  y2={ORIGIN_Y - 105}
                  stroke={COLORS.criticalGold}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                <rect
                  x={ORIGIN_X + 74}
                  y={ORIGIN_Y - 152}
                  width={244}
                  height={48}
                  rx={12}
                  fill="rgba(5, 8, 20, 0.94)"
                  stroke={COLORS.criticalGold}
                  strokeWidth={2}
                />
                <text
                  x={ORIGIN_X + 196}
                  y={ORIGIN_Y - 122}
                  fill={COLORS.criticalGold}
                  fontSize={19}
                  fontWeight={800}
                  textAnchor="middle"
                >
                  绕回起点！距离 = 0
                </text>
              </g>
            ) : (
              visibleArrows >= 3 && (
                <g>
                  <line
                    x1={endX}
                    y1={endY}
                    x2={calloutX + 86}
                    y2={calloutY + 20}
                    stroke={COLORS.harmonicGreen}
                    strokeWidth={1.6}
                    strokeDasharray="3 3"
                    opacity={0.75}
                  />
                  <rect
                    x={calloutX}
                    y={calloutY}
                    width={isPortrait ? 224 : 176}
                    height={isPortrait ? 44 : 38}
                    rx={10}
                    fill="rgba(5, 8, 20, 0.9)"
                    stroke={isStampingDistance ? COLORS.criticalGold : COLORS.harmonicGreen}
                    strokeWidth={isStampingDistance ? 2 : 1.3}
                  />
                  <text
                    x={calloutX + (isPortrait ? 112 : 88)}
                    y={calloutY + (isPortrait ? 30 : 24)}
                    fill={isStampingDistance ? COLORS.criticalGold : COLORS.harmonicGreen}
                    fontSize={isPortrait ? 22 : 16}
                    fontWeight={800}
                    textAnchor="middle"
                  >
                    终点 · 距离 {trueMag.toFixed(2)}
                  </text>
                </g>
              )
            )}
          </svg>

          {/* BOTTOM LIVE RECIPE BAR: Shows exactly how arrows #1, #2, #3, #4 are constructed! */}
          <div
            style={{
              borderRadius: 16,
              backgroundColor: 'rgba(6, 11, 26, 0.84)',
              border: `1px solid ${isShowingRecipe || isAdjustingA || isAdjustingB ? 'rgba(56, 189, 248, 0.36)' : COLORS.borderSubtle}`,
              padding: isPortrait ? '14px 18px' : '12px 18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <span style={{ fontSize: isPortrait ? 23 : 16, fontWeight: 700, color: COLORS.textPrimary }}>
                {isPortrait ? '每根箭头怎么造？' : '每根箭头怎么造？（自然数由素数拼成，全部打包进来）'}
              </span>
              <span style={{ fontSize: isPortrait ? 21 : 14, color: COLORS.textSecondary }}>
                <span style={{ color: COLORS.primeCyan, fontWeight: 700 }}>长短</span> 看横坐标 ·{' '}
                <span style={{ color: COLORS.zetaViolet, fontWeight: 700 }}>转角</span> 看纵坐标
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isPortrait ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
                gap: isPortrait ? 12 : 12,
              }}
            >
              {RULE_ITEMS.map((item) => {
                const len = Math.pow(item.n, -currentA);
                const rad = -currentB * Math.log(item.n);
                const deg = Math.round(((-rad * 180) / Math.PI) % 360);
                const appeared = arrowCountFloat >= item.n - 0.15;
                const dialX = 18 + Math.cos(rad) * 12;
                const dialY = 18 - Math.sin(rad) * 12;

                return (
                  <div
                    key={item.n}
                    style={{
                      borderRadius: 12,
                      backgroundColor: 'rgba(15, 23, 46, 0.82)',
                      border: `1px solid ${appeared ? 'rgba(148, 163, 184, 0.24)' : 'rgba(148, 163, 184, 0.08)'}`,
                      padding: isPortrait ? '10px 16px' : '8px 12px',
                      opacity: appeared ? 1 : 0.28,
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
                          fontFamily: FONTS.mono,
                          fontSize: isPortrait ? 24 : 17,
                          fontWeight: 800,
                          color: item.color,
                        }}
                      >
                        #{item.n}
                      </span>
                      <span
                        style={{
                          fontSize: isPortrait ? 18 : 12,
                          padding: isPortrait ? '2px 10px' : '1px 7px',
                          borderRadius: 999,
                          backgroundColor: item.isPrime
                            ? 'rgba(56, 189, 248, 0.18)'
                            : 'rgba(148, 163, 184, 0.14)',
                          color: item.isPrime ? COLORS.primeCyan : COLORS.textSecondary,
                          fontWeight: 700,
                        }}
                      >
                        {item.tag}
                      </span>
                    </div>

                    {/* Length bar + spinning mini dial */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: isPortrait ? 20 : 12,
                            fontFamily: FONTS.mono,
                            color: isAdjustingA ? COLORS.primeCyan : COLORS.textSecondary,
                            fontWeight: isAdjustingA ? 700 : 600,
                            marginBottom: 5,
                          }}
                        >
                          长 {len.toFixed(2)}
                        </div>
                        <div
                          style={{
                            height: isPortrait ? 8 : 6,
                            borderRadius: 4,
                            backgroundColor: 'rgba(148, 163, 184, 0.16)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.max(4, Math.min(100, len * 100))}%`,
                              height: '100%',
                              borderRadius: 4,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>

                      {/* Mini rotation angle compass */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <svg width={isPortrait ? 44 : 36} height={isPortrait ? 44 : 36} viewBox="0 0 36 36">
                          <circle
                            cx={18}
                            cy={18}
                            r={14}
                            fill="rgba(5, 8, 20, 0.65)"
                            stroke={
                              isAdjustingB ? COLORS.zetaViolet : 'rgba(148, 163, 184, 0.3)'
                            }
                            strokeWidth={1.3}
                          />
                          <line
                            x1={18}
                            y1={18}
                            x2={dialX}
                            y2={dialY}
                            stroke={item.color}
                            strokeWidth={2.4}
                            strokeLinecap="round"
                          />
                          <circle cx={18} cy={18} r={2.4} fill={COLORS.criticalGold} />
                        </svg>
                        <span
                          style={{
                            fontSize: isPortrait ? 17 : 11,
                            fontFamily: FONTS.mono,
                            color: isAdjustingB ? COLORS.zetaViolet : COLORS.textMuted,
                            marginTop: -2,
                          }}
                        >
                          {deg}°
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </MathStage>
  );
};
