import React, { useMemo } from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH } from '../theme';
import { RIEMANN_ZEROS_T, zeta } from '../math/riemann';
import { MathStage } from '../components/MathStage';

const FIRST_FIVE_ZEROS = RIEMANN_ZEROS_T.slice(0, 5);
const T_MIN = 0.5;
const T_MAX = 35.0;
const SAMPLES = 700;

// Left panel: zoomed cleanly into the Mystery Zone around [0, 1] with real |zeta| backdrop
const LEFT_W = 820;
const LEFT_H = 560;
const mapLeftX = (re: number) =>
  ((re - -0.35) / (1.35 - -0.35)) * (LEFT_W - 100) + 50;
const mapLeftY = (im: number) => LEFT_H - 52 - ((im - 0) / 37) * (LEFT_H - 96);

// Right panel: output plane w = zeta(0.5 + i*t) (trajectory of the arrow chain's endpoint!)
const RIGHT_W = 820;
const RIGHT_H = 560;
const mapRightX = (re: number) =>
  ((re - -2.2) / (3.6 - -2.2)) * (RIGHT_W - 80) + 40;
const mapRightY = (im: number) =>
  RIGHT_H - 46 - ((im - -2.6) / (2.6 - -2.6)) * (RIGHT_H - 86);

function stripHeatColor(mag: number): string {
  const v = Math.min(1, mag / 2.6);
  if (mag < 0.32) {
    const pit = Math.pow(1 - mag / 0.32, 1.8);
    const r = Math.round(28 + pit * 223);
    const g = Math.round(36 + pit * 155);
    const b = Math.round(88 - pit * 52);
    return `rgba(${r}, ${g}, ${b}, ${0.22 + pit * 0.42})`;
  }
  const r = Math.round(24 + v * 40);
  const g = Math.round(34 + v * 120);
  const b = Math.round(92 + v * 130);
  return `rgba(${r}, ${g}, ${b}, ${0.14 + v * 0.24})`;
}

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const Scene3CriticalLine: React.FC<SceneProps> = ({
  durationInFrames = 599,
  globalStartFrame = 2169,
  totalDurationFrames = 4120,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;

  // Precompute subtle real |zeta(a + b*i)| backdrop inside the 0..1 Mystery Zone
  // for seamless visual continuity from Scene 3!
  const stripHeatCells = useMemo(() => {
    const cols = 20;
    const rows = 44;
    const x0 = mapLeftX(0);
    const x1 = mapLeftX(1);
    const yTop = mapLeftY(37);
    const yBot = mapLeftY(0);
    const cellW = (x1 - x0) / cols;
    const cellH = (yBot - yTop) / rows;
    const cells: Array<{ x: number; y: number; w: number; h: number; color: string }> = [];

    for (let c = 0; c < cols; c++) {
      const a = (c + 0.5) / cols;
      for (let r = 0; r < rows; r++) {
        const b = ((r + 0.5) / rows) * 37;
        const distPole = Math.hypot(a - 1, b);
        const z = zeta({ re: a, im: b });
        const mag = distPole < 0.2 ? 2.6 : Math.hypot(z.re, z.im);
        cells.push({
          x: x0 + c * cellW,
          y: yBot - (r + 1) * cellH,
          w: cellW + 0.5,
          h: cellH + 0.5,
          color: stripHeatColor(mag),
        });
      }
    }
    return cells;
  }, []);

  // Precompute exact zeta(0.5 + i*t) spiral points
  const spiralPoints = useMemo(() => {
    const pts: Array<{
      t: number;
      re: number;
      im: number;
      x: number;
      y: number;
      mag: number;
    }> = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const t = T_MIN + (i / SAMPLES) * (T_MAX - T_MIN);
      const val = zeta({ re: 0.5, im: t });
      pts.push({
        t,
        re: val.re,
        im: val.im,
        x: mapRightX(val.re),
        y: mapRightY(val.im),
        mag: Math.hypot(val.re, val.im),
      });
    }
    return pts;
  }, []);

  const headerIn = spring({ frame, fps, config: SPRING_SMOOTH });
  const stripFade = interpolate(frame, [16, 56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const criticalLineGrow = interpolate(frame, [42, 95], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Sweep t smoothly across the scene (strictly aligned with audio chimes & voiceover lines 2 & 3)
  const sweepStart = Math.round(durationInFrames * 0.21);
  const sweepEnd = Math.round(durationInFrames * 0.90);
  const sweepProgress = interpolate(frame, [sweepStart, sweepEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const currentIdx = Math.min(
    SAMPLES,
    Math.max(0, Math.round(sweepProgress * SAMPLES)),
  );
  const currentPt = spiralPoints[currentIdx];
  const currentT = currentPt.t;

  const pathD = useMemo(() => {
    if (currentIdx < 1) return '';
    let d = `M ${spiralPoints[0].x.toFixed(1)} ${spiralPoints[0].y.toFixed(1)}`;
    for (let i = 1; i <= currentIdx; i++) {
      d += ` L ${spiralPoints[i].x.toFixed(1)} ${spiralPoints[i].y.toFixed(1)}`;
    }
    return d;
  }, [spiralPoints, currentIdx]);

  let hitCount = 0;
  let originFlash = 0;
  let activeHitNumber = 0;
  FIRST_FIVE_ZEROS.forEach((zt, idx) => {
    if (currentT >= zt - 0.15) hitCount++;
    const dist = Math.abs(currentT - zt);
    if (dist < 1.1) {
      const strength = 1 - dist / 1.1;
      if (strength > originFlash) {
        originFlash = strength;
        activeHitNumber = idx + 1;
      }
    }
  });

  const originX = mapRightX(0);
  const originY = mapRightY(0);
  const offLineNoteIn = spring({
    frame: frame - Math.round(durationInFrames * 0.65),
    fps,
    config: SPRING_SMOOTH,
  });

  return (
    <MathStage
      chapterNumber="03"
      chapterTitle="黎曼猜想：神奇地图上的 0.5 金线"
      globalProgress={(globalStartFrame + frame) / totalDurationFrames}
    >
      {/* Header */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 128 : 102,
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
        <div style={{ fontSize: isPortrait ? 44 : 42, fontWeight: 800, lineHeight: 1.25 }}>
          {isPortrait ? (
            <>
              所有神秘的「零点」，是否全排在
              <br />
              <span style={{ color: COLORS.criticalGold }}>0.5 金色中轴线</span> 上？
            </>
          ) : (
            <>
              所有神秘的「零点」，是否全排在{' '}
              <span style={{ color: COLORS.criticalGold }}>0.5 金色中轴线</span> 上？
            </>
          )}
        </div>
        <div
          style={{
            padding: isPortrait ? '10px 24px' : '10px 22px',
            borderRadius: 14,
            backgroundColor: 'rgba(251, 191, 36, 0.14)',
            border: '1px solid rgba(251, 191, 36, 0.45)',
            fontFamily: FONTS.mono,
            fontSize: isPortrait ? 28 : 22,
            color: COLORS.criticalGold,
            fontWeight: 800,
          }}
        >
          已点亮零点：{hitCount} / 5
        </div>
      </div>

      {/* Dual Panel Workspace */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 326 : 176,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          height: isPortrait ? 1326 : 700,
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          gap: isPortrait ? 20 : 36,
        }}
      >
        {/* LEFT PANEL: Zoomed-in 0..1 Mystery Strip of the Same 2D Map */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            borderRadius: 24,
            backgroundColor: COLORS.bgPanel,
            border: `1px solid ${COLORS.borderSubtle}`,
            padding: '18px 22px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: isPortrait ? 30 : 25, fontWeight: 800 }}>
              放大二维地图：0 到 1 神秘地带
            </span>
            <span style={{ fontSize: isPortrait ? 22 : 17, color: COLORS.textSecondary }}>
              横坐标 0 ~ 1
            </span>
          </div>

          <svg
            width={isPortrait ? '100%' : LEFT_W}
            height={isPortrait ? '100%' : LEFT_H}
            viewBox={`0 0 ${LEFT_W} ${LEFT_H}`}
            style={isPortrait ? { flex: 1, minHeight: 0 } : undefined}
          >
            {/* Subtle real |zeta| heatmap backdrop for seamless visual continuity */}
            <g opacity={stripFade}>
              {stripHeatCells.map((cell, i) => (
                <rect
                  key={i}
                  x={cell.x}
                  y={cell.y}
                  width={cell.w}
                  height={cell.h}
                  fill={cell.color}
                />
              ))}
            </g>

            {/* Boundary lines at 0 and 1 */}
            {[0, 1].map((v) => (
              <g key={v} opacity={stripFade}>
                <line
                  x1={mapLeftX(v)}
                  y1={38}
                  x2={mapLeftX(v)}
                  y2={LEFT_H - 52}
                  stroke="rgba(148, 163, 184, 0.5)"
                  strokeDasharray="7 7"
                  strokeWidth={2}
                />
                <text
                  x={mapLeftX(v)}
                  y={LEFT_H - 18}
                  fill={COLORS.textSecondary}
                  fontSize={20}
                  fontFamily={FONTS.mono}
                  fontWeight={700}
                  textAnchor="middle"
                >
                  {v}
                </text>
              </g>
            ))}

            {/* Bottom horizontal baseline */}
            <line
              x1={46}
              y1={LEFT_H - 52}
              x2={LEFT_W - 46}
              y2={LEFT_H - 52}
              stroke={COLORS.gridAxis}
              strokeWidth={2}
            />

            {/* Y-axis ticks (consistent terminology: 纵坐标!) */}
            {[10, 20, 30].map((v) => (
              <g key={v} opacity={0.78}>
                <line
                  x1={mapLeftX(0) - 8}
                  y1={mapLeftY(v)}
                  x2={mapLeftX(1) + 8}
                  y2={mapLeftY(v)}
                  stroke="rgba(148, 163, 184, 0.12)"
                  strokeWidth={1}
                />
                <text
                  x={mapLeftX(0) - 18}
                  y={mapLeftY(v) + 7}
                  fill={COLORS.textSecondary}
                  fontSize={isPortrait ? 22 : 16}
                  fontFamily={FONTS.mono}
                  textAnchor="end"
                >
                  纵坐标 {v}
                </text>
              </g>
            ))}

            {/* Golden Centerline x = 0.5 */}
            <line
              x1={mapLeftX(0.5)}
              y1={LEFT_H - 52 - (LEFT_H - 90) * criticalLineGrow}
              x2={mapLeftX(0.5)}
              y2={LEFT_H - 52}
              stroke={COLORS.criticalGold}
              strokeWidth={5}
              style={{ filter: `drop-shadow(0 0 12px ${COLORS.criticalGold})` }}
            />
            <text
              x={mapLeftX(0.5)}
              y={28}
              fill={COLORS.criticalGold}
              fontSize={isPortrait ? 26 : 22}
              fontWeight={800}
              textAnchor="middle"
              opacity={criticalLineGrow}
            >
              金色中轴线（横坐标 = 0.5）
            </text>
            <text
              x={mapLeftX(0.5)}
              y={LEFT_H - 16}
              fill={COLORS.criticalGold}
              fontSize={isPortrait ? 26 : 22}
              fontFamily={FONTS.mono}
              fontWeight={800}
              textAnchor="middle"
              opacity={criticalLineGrow}
            >
              0.5
            </text>

            {/* Intuitive callout on left side of strip */}
            <g opacity={offLineNoteIn}>
              <rect
                x={mapLeftX(0.04)}
                y={mapLeftY(20)}
                width={162}
                height={62}
                rx={12}
                fill="rgba(5, 8, 20, 0.88)"
                stroke="rgba(167, 139, 250, 0.45)"
              />
              <text
                x={mapLeftX(0.04) + 81}
                y={mapLeftY(20) + 27}
                fill={COLORS.zetaViolet}
                fontSize={16}
                fontWeight={700}
                textAnchor="middle"
              >
                猜想：线外区域
              </text>
              <text
                x={mapLeftX(0.04) + 81}
                y={mapLeftY(20) + 49}
                fill={COLORS.textSecondary}
                fontSize={15}
                textAnchor="middle"
              >
                一个零点都没有！
              </text>
            </g>

            {/* Non-trivial zeros popping in along 0.5 */}
            {FIRST_FIVE_ZEROS.map((zt, idx) => {
              const reached = currentT >= zt - 0.15;
              if (!reached) return null;
              const age = Math.min(1, (currentT - (zt - 0.15)) / 2.2);
              const cy = mapLeftY(zt);
              const cx = mapLeftX(0.5);
              // Gentle vertical spacing tweak for close pair #4 (30.4) and #5 (32.9)
              const labelOffsetY = idx === 3 ? 8 : idx === 4 ? 2 : 6;
              return (
                <g key={zt}>
                  {age < 1 && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={10 + age * 36}
                      fill="none"
                      stroke={COLORS.criticalGold}
                      strokeWidth={3}
                      opacity={1 - age}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={8}
                    fill={COLORS.criticalGold}
                    stroke="#0A0F1F"
                    strokeWidth={2.5}
                    style={{ filter: `drop-shadow(0 0 10px ${COLORS.criticalGold})` }}
                  />
                  <text
                    x={cx + 20}
                    y={cy + labelOffsetY}
                    fill={COLORS.criticalGold}
                    fontSize={isPortrait ? 22 : 16}
                    fontWeight={800}
                    textAnchor="start"
                    style={{ paintOrder: 'stroke', stroke: '#070E21', strokeWidth: 5 }}
                  >
                    第 {idx + 1} 个零点（{zt.toFixed(1)}）
                  </text>
                </g>
              );
            })}

            {/* Moving scanner dot */}
            {frame >= sweepStart && (
              <g>
                <circle
                  cx={mapLeftX(0.5)}
                  cy={mapLeftY(currentT)}
                  r={14}
                  fill="rgba(255, 255, 255, 0.25)"
                />
                <circle
                  cx={mapLeftX(0.5)}
                  cy={mapLeftY(currentT)}
                  r={6.5}
                  fill="#FFFFFF"
                />
              </g>
            )}
          </svg>
        </div>

        {/* RIGHT PANEL: Real Computed Endpoint Trajectory Hitting the Bullseye */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            borderRadius: 24,
            backgroundColor: COLORS.bgPanel,
            border: `1px solid ${originFlash > 0.3 ? 'rgba(251, 191, 36, 0.55)' : COLORS.borderSubtle}`,
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: isPortrait ? 30 : 25, fontWeight: 800 }}>
              箭头终点的运动轨迹
            </span>
            <span
              style={{
                fontSize: isPortrait ? 24 : 18,
                fontFamily: FONTS.mono,
                color: originFlash > 0.3 ? COLORS.criticalGold : COLORS.textSecondary,
                fontWeight: originFlash > 0.3 ? 800 : 600,
              }}
            >
              终点距中心 0：{currentPt.mag.toFixed(2)}
            </span>
          </div>

          <svg
            width={isPortrait ? '100%' : RIGHT_W}
            height={isPortrait ? '100%' : RIGHT_H}
            viewBox={`0 0 ${RIGHT_W} ${RIGHT_H}`}
            style={isPortrait ? { flex: 1, minHeight: 0 } : undefined}
          >
            <defs>
              <linearGradient id="zetaTrailSimple" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={COLORS.primeCyan} />
                <stop offset="55%" stopColor={COLORS.zetaViolet} />
                <stop offset="100%" stopColor={COLORS.criticalGold} />
              </linearGradient>
            </defs>

            {/* Context subtitle inside top-left of right chart */}
            <text
              x={14}
              y={28}
              fill={COLORS.textSecondary}
              fontSize={isPortrait ? 22 : 16}
            >
              白点 = 上一幕全部箭头连完后的最终落脚点
            </text>

            {/* Crosshairs */}
            <line
              x1={40}
              y1={originY}
              x2={RIGHT_W - 36}
              y2={originY}
              stroke={COLORS.gridAxis}
              strokeWidth={1.6}
            />
            <line
              x1={originX}
              y1={36}
              x2={originX}
              y2={RIGHT_H - 36}
              stroke={COLORS.gridAxis}
              strokeWidth={1.6}
            />

            {/* Target reference ring */}
            <circle
              cx={originX}
              cy={originY}
              r={mapRightX(1) - originX}
              fill="none"
              stroke="rgba(148, 163, 184, 0.15)"
              strokeDasharray="6 6"
              strokeWidth={1.5}
            />

            {/* Bullseye Flash */}
            <circle
              cx={originX}
              cy={originY}
              r={18 + originFlash * 42}
              fill="none"
              stroke={COLORS.criticalGold}
              strokeWidth={2.5 + originFlash * 3}
              opacity={0.35 + originFlash * 0.65}
            />
            <circle
              cx={originX}
              cy={originY}
              r={7 + originFlash * 5}
              fill={COLORS.criticalGold}
              style={{ filter: `drop-shadow(0 0 14px ${COLORS.criticalGold})` }}
            />

            <text
              x={originX - 24}
              y={originY - 24}
              fill={COLORS.criticalGold}
              fontSize={isPortrait ? 26 : 20}
              fontWeight={800}
              textAnchor="end"
              style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 7 }}
            >
              归零中心 (0)
            </text>
            <text
              x={originX - 24}
              y={originY + 38}
              fill={COLORS.textSecondary}
              fontSize={isPortrait ? 21 : 16}
              textAnchor="end"
              style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 6 }}
            >
              每穿过一次 = 找到 1 个零点
            </text>

            {/* Hit confirmation badge when passing through 0 */}
            {originFlash > 0.25 && activeHitNumber > 0 && (
              <g opacity={Math.min(1, originFlash * 1.4)}>
                <rect
                  x={originX - (isPortrait ? 222 : 188)}
                  y={originY - 88}
                  width={isPortrait ? 194 : 158}
                  height={isPortrait ? 46 : 40}
                  rx={10}
                  fill="rgba(251, 191, 36, 0.2)"
                  stroke={COLORS.criticalGold}
                  strokeWidth={1.8}
                />
                <text
                  x={originX - (isPortrait ? 125 : 109)}
                  y={originY - 58}
                  fill={COLORS.criticalGold}
                  fontSize={isPortrait ? 22 : 17}
                  fontWeight={800}
                  textAnchor="middle"
                >
                  命中零点 #{activeHitNumber}！
                </text>
              </g>
            )}

            {/* Real computed spiral */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="url(#zetaTrailSimple)"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: 'drop-shadow(0 0 8px rgba(167, 139, 250, 0.5))' }}
              />
            )}

            {/* Active endpoint tip */}
            {frame >= sweepStart && (
              <g>
                <circle
                  cx={currentPt.x}
                  cy={currentPt.y}
                  r={13}
                  fill="rgba(255, 255, 255, 0.28)"
                />
                <circle
                  cx={currentPt.x}
                  cy={currentPt.y}
                  r={6}
                  fill="#FFFFFF"
                />
              </g>
            )}
          </svg>
        </div>
      </div>
    </MathStage>
  );
};
