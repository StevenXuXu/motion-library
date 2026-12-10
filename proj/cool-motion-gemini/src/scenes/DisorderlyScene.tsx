import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut, snapOut} from '../timeline';

/**
 * Shot 01 — "Disorderly / overdose / Pile up / Meaningless accumulation"
 * Duration: 20 frames (local f = 0..19)
 *   f = 0..8  : Dark mode (#050505 bg, white graphic elements)
 *   f = 9..19 : Instant polarity flash to off-white (#f1f1f1) with diagonal light seam,
 *               black graphic elements, sweeping semicircular ribbon, capsule-o "Disorderly",
 *               tilted perspective floor grid, and 6 half-circle pips on the right.
 */
export const DisorderlyScene: React.FC<{f: number}> = ({f}) => {
  const isLight = f >= 9;

  const fg = isLight ? '#0a0a0a' : '#f4f4f4';
  const fgSoft = isLight ? 'rgba(10,10,10,0.55)' : 'rgba(244,244,244,0.45)';
  const hairline = isLight ? 'rgba(10,10,10,0.42)' : 'rgba(255,255,255,0.22)';
  const gridColor = isLight ? 'rgba(20,20,20,0.16)' : 'rgba(255,255,255,0.06)';

  // Main ellipse morph & rotation across f=0..19
  const ellipseCx = interpolate(f, [0, 3, 8, 12, 19], [990, 960, 960, 955, 960], {
    extrapolateRight: 'clamp',
  });
  const ellipseCy = interpolate(f, [0, 3, 8, 14, 19], [645, 595, 535, 535, 565], {
    extrapolateRight: 'clamp',
  });
  const ellipseRx = interpolate(f, [0, 3, 6, 9, 14, 19], [235, 190, 175, 185, 195, 205], {
    extrapolateRight: 'clamp',
  });
  const ellipseRy = interpolate(f, [0, 3, 6, 9, 13, 19], [48, 118, 56, 36, 94, 132], {
    extrapolateRight: 'clamp',
  });
  const ellipseRot = interpolate(f, [0, 2, 5, 9, 15, 19], [-29, 2, 34, 38, 30, 8], {
    extrapolateRight: 'clamp',
  });
  // Inner donut hole opens at f=15..19
  const holeR = clamp(f, [15, 19], [0, 56], snapOut);

  // Secondary floating orb (drops from upper-center into center ellipse)
  const orbX = interpolate(f, [0, 3, 7, 10], [938, 940, 980, 960], {extrapolateRight: 'clamp'});
  const orbY = interpolate(f, [0, 3, 7, 10], [215, 425, 495, 520], {extrapolateRight: 'clamp'});
  const orbRx = interpolate(f, [0, 3, 7, 10], [72, 48, 36, 0], {extrapolateRight: 'clamp'});
  const orbRy = interpolate(f, [0, 3, 7, 10], [44, 30, 36, 0], {extrapolateRight: 'clamp'});
  const orbRot = interpolate(f, [0, 6], [28, -22], {extrapolateRight: 'clamp'});

  // 4-point sharp star trajectory
  const starX = interpolate(f, [0, 3, 6, 10, 15, 19], [995, 1165, 915, 760, 725, 845], {
    extrapolateRight: 'clamp',
  });
  const starY = interpolate(f, [0, 3, 6, 10, 15, 19], [345, 425, 445, 440, 420, 425], {
    extrapolateRight: 'clamp',
  });
  const starScale = interpolate(f, [0, 3, 7, 12, 16, 19], [1.15, 1.35, 1.05, 0.95, 1.12, 1.05], {
    extrapolateRight: 'clamp',
  });
  const starRot = interpolate(f, [0, 4, 9, 15, 19], [-24, 16, 36, 32, 0], {
    extrapolateRight: 'clamp',
  });

  // Razor needle diagonal gleam crossing the ellipse in light phase
  const needleOpacity = isLight ? clamp(f, [10, 12], [0, 1]) * clamp(f, [16, 19], [1, 0]) : 0;

  // Sweeping semicircular ribbon arc (appears in light phase f=10..19)
  const ribbonStartDeg = interpolate(f, [9, 14, 19], [-20, 50, 145], {extrapolateRight: 'clamp'});
  const ribbonSweepDeg = interpolate(f, [9, 12, 16, 19], [20, 115, 105, 65], {
    extrapolateRight: 'clamp',
  });
  const ribbonVisible = f >= 10;

  // Horizontal & vertical architectural hairlines
  const hLineTopY = interpolate(f, [0, 5, 10], [340, 535, 554], {extrapolateRight: 'clamp'});
  const hLineBotY = interpolate(f, [0, 5, 10], [492, 578, 590], {extrapolateRight: 'clamp'});
  const vLine1X = interpolate(f, [0, 8, 15], [480, 688, 690], {extrapolateRight: 'clamp'});
  const vLine2X = interpolate(f, [0, 8, 15], [1340, 772, 772], {extrapolateRight: 'clamp'});
  const vLine3X = interpolate(f, [0, 8, 15], [1460, 970, 970], {extrapolateRight: 'clamp'});

  // Left concentric wireframe circles
  const arcCx = interpolate(f, [0, 6, 12], [290, 620, 622], {extrapolateRight: 'clamp'});
  const arcCy = interpolate(f, [0, 6, 12], [535, 535, 540], {extrapolateRight: 'clamp'});

  // "Meaningless accumulation" slide in
  const leftLabelX = clamp(f, [0, 6], [240, 522], sharpOut);

  // "overdose" position
  const overdoseX = clamp(f, [0, 7], [655, 740], snapOut);
  const overdoseY = clamp(f, [0, 7], [660, 646], snapOut);

  // "Disorderly" typing & capsule-o state
  // f=0..1: hidden, f=2..3: "Dis█", f=4..5: "Disor█", f=6..7: "Disord█", f=8..9: "Disorderl█",
  // f=10..16: "Dis[===]rderly", f=17..19: "Diso█"
  const showDisorderly = f >= 2;
  const capsuleO = f >= 11 && f <= 16;
  const typedText =
    f < 2
      ? ''
      : f < 4
        ? 'Dis'
        : f < 6
          ? 'Disor'
          : f < 8
            ? 'Disord'
            : f < 10
              ? 'Disorder'
              : f < 11
                ? 'Disorderl'
                : f <= 16
                  ? 'Disorderly'
                  : 'Diso';
  const showCursor = f >= 2 && (f < 11 || f >= 17);

  // Half-circle pips on the right (up to 6 pips appearing sequentially)
  const pipCount = Math.floor(clamp(f, [5, 16], [0, 6.99]));

  // Stacked "Pile up" cards (1 -> 2 -> 3 cards)
  const card2Opacity = clamp(f, [5, 6], [0, 1]);
  const card3Opacity = clamp(f, [9, 10], [0, 1]);
  const cardSkew = clamp(f, [0, 9], [-6, -24], snapOut);
  const cardScaleY = clamp(f, [0, 9], [1, 0.72], snapOut);

  // Build sweeping arc path (centered around (945, 560), rx=340, ry=165)
  const arcPath = (() => {
    if (!ribbonVisible) return '';
    const cx = 945;
    const cy = 560;
    const rxOuter = 355;
    const ryOuter = 175;
    const rxInner = 318;
    const ryInner = 148;
    const steps = 28;
    const ptsOuter: string[] = [];
    const ptsInner: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const deg = ribbonStartDeg + (ribbonSweepDeg * i) / steps;
      const rad = (deg * Math.PI) / 180;
      const ox = cx + rxOuter * Math.cos(rad);
      const oy = cy + ryOuter * Math.sin(rad);
      const ix = cx + rxInner * Math.cos(rad);
      const iy = cy + ryInner * Math.sin(rad);
      ptsOuter.push(`${ox.toFixed(1)},${oy.toFixed(1)}`);
      ptsInner.unshift(`${ix.toFixed(1)},${iy.toFixed(1)}`);
    }
    return `M ${ptsOuter[0]} L ${ptsOuter.slice(1).join(' L ')} L ${ptsInner.join(' L ')} Z`;
  })();

  // Perspective tilted grid beneath cards
  const gridLines: React.ReactNode[] = [];
  const rows = 14;
  const cols = 30;
  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    const x1 = 440 - t * 90;
    const x2 = 1480 - t * 170;
    const y1 = 605 + t * 195;
    const y2 = 710 + t * 205;
    gridLines.push(
      <line
        key={`hr-${r}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={gridColor}
        strokeWidth={1}
      />,
    );
  }
  for (let c = 0; c <= cols; c++) {
    const u = c / cols;
    const x1 = 440 + u * (1480 - 440);
    const y1 = 605 + u * (710 - 605);
    const x2 = 350 + u * (1310 - 350);
    const y2 = 800 + u * (915 - 800);
    gridLines.push(
      <line
        key={`vc-${c}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={gridColor}
        strokeWidth={1}
      />,
    );
  }

  return (
    <AbsoluteFill style={{backgroundColor: isLight ? '#f2f2f2' : '#050505', overflow: 'hidden'}}>
      {/* Diagonal light/shadow architectural plane in white phase */}
      {isLight && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="diagShade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d8d8d8" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#e5e5e5" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#d2d2d2" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="seamBlur" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="1920,0 1920,1080 740,1080" fill="url(#diagShade)" />
          <polygon points="1920,0 1835,0 650,1080 740,1080" fill="url(#seamBlur)" />
        </svg>
      )}

      {/* Main SVG graphic layer */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {/* Tilted perspective wireframe grid floor */}
        <g opacity={isLight ? 0.95 : 0.65}>{gridLines}</g>

        {/* Architectural framing hairlines */}
        <line x1={0} y1={hLineTopY} x2={1920} y2={hLineTopY} stroke={hairline} strokeWidth={1.2} />
        <line x1={0} y1={hLineBotY} x2={1920} y2={hLineBotY} stroke={hairline} strokeWidth={1.2} />
        <line x1={vLine1X} y1={0} x2={vLine1X} y2={1080} stroke={hairline} strokeWidth={1.2} />
        <line x1={vLine2X} y1={0} x2={vLine2X} y2={1080} stroke={hairline} strokeWidth={1.2} />
        <line x1={vLine3X} y1={0} x2={vLine3X} y2={1080} stroke={hairline} strokeWidth={1.2} />

        {/* Left concentric wireframe arcs */}
        <g transform={`translate(${arcCx}, ${arcCy})`} fill="none" stroke={fgSoft} strokeWidth={1.2}>
          <path d="M 0,-138 A 138,138 0 1,0 112,82" />
          <circle cx={96} cy={-4} r={58} strokeOpacity={0.75} />
          <path d="M 80,-96 A 104,104 0 0,1 134,54" strokeOpacity={0.45} />
        </g>

        {/* Small top-left accent dash */}
        <line
          x1={385}
          y1={154}
          x2={438}
          y2={154}
          stroke={fg}
          strokeWidth={2}
          opacity={isLight ? 0.85 : 0.2}
        />

        {/* Right half-circle pips ◗ */}
        <g>
          {Array.from({length: pipCount}).map((_, i) => {
            const px = 1425 + i * 36;
            const py = (hLineTopY + hLineBotY) * 0.5;
            return (
              <path
                key={i}
                d={`M ${px + 6},${py - 7} A 7,7 0 1,0 ${px + 6},${py + 7} Z`}
                fill={fg}
              />
            );
          })}
        </g>

        {/* Stacked "Pile up" cards in tilted perspective */}
        <g transform={`translate(1045, 725) skewX(${cardSkew}) scale(1, ${cardScaleY})`}>
          {/* Bottom 3rd card */}
          {card3Opacity > 0 && (
            <g transform="translate(36, 48)" opacity={card3Opacity}>
              <rect x={-90} y={-55} width={180} height={110} fill={fg} rx={2} />
              <rect
                x={-72}
                y={-35}
                width={108}
                height={70}
                fill={isLight ? '#383838' : '#d2d2d2'}
                opacity={0.4}
              />
              <text
                x={-76}
                y={40}
                fill={isLight ? '#e8e8e8' : '#111'}
                fontSize={10}
                fontFamily={FONTS.sans}
                fontWeight={600}
              >
                NEKOPAPER
              </text>
            </g>
          )}
          {/* Middle 2nd card */}
          {card2Opacity > 0 && (
            <g transform="translate(14, 18)" opacity={card2Opacity}>
              <rect
                x={-90}
                y={-55}
                width={180}
                height={110}
                fill={isLight ? '#181818' : '#e6e6e6'}
                rx={2}
              />
              <text
                x={-76}
                y={40}
                fill={isLight ? '#efefef' : '#111'}
                fontSize={10}
                fontFamily={FONTS.sans}
                fontWeight={600}
              >
                NEKOPAPER
              </text>
            </g>
          )}
          {/* Top primary card */}
          <g>
            <rect
              x={-90}
              y={-55}
              width={180}
              height={110}
              fill={fg}
              stroke={isLight ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.15)'}
              strokeWidth={1}
              rx={2}
            />
            <text
              x={-74}
              y={-14}
              fill={isLight ? '#f4f4f4' : '#0a0a0a'}
              fontSize={28}
              fontFamily={FONTS.sans}
              fontWeight={600}
              letterSpacing="-0.02em"
            >
              Pile up
            </text>
            <text
              x={-74}
              y={40}
              fill={isLight ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.6)'}
              fontSize={10}
              fontFamily={FONTS.sans}
              fontWeight={700}
            >
              NEKOPAPER
            </text>
          </g>
        </g>

        {/* Sweeping thick curved ribbon arc */}
        {ribbonVisible && <path d={arcPath} fill={fg} opacity={0.92} />}

        {/* Main tilted ellipse / donut */}
        <g transform={`translate(${ellipseCx}, ${ellipseCy}) rotate(${ellipseRot})`}>
          <ellipse cx={0} cy={0} rx={ellipseRx} ry={ellipseRy} fill={fg} />
          {holeR > 1 && (
            <ellipse
              cx={0}
              cy={0}
              rx={holeR * 1.15}
              ry={holeR * 0.78}
              fill={isLight ? '#ececec' : '#050505'}
            />
          )}
        </g>

        {/* Secondary floating orb */}
        {orbRx > 1 && (
          <g transform={`translate(${orbX}, ${orbY}) rotate(${orbRot})`}>
            <ellipse cx={0} cy={0} rx={orbRx} ry={orbRy} fill={fg} />
          </g>
        )}

        {/* Razor diagonal gleam crossing center in light phase */}
        {needleOpacity > 0 && (
          <polygon
            points="1038,452 1046,458 968,530 964,524"
            fill="#ffffff"
            opacity={needleOpacity}
          />
        )}

        {/* 4-point razor-sharp concave star */}
        <g transform={`translate(${starX}, ${starY}) rotate(${starRot}) scale(${starScale})`}>
          <path
            d="M 0,-152 Q 3,-5 112,0 Q 3,5 0,152 Q -3,5 -112,0 Q -3,-5 0,-152 Z"
            fill={fg}
          />
        </g>

        {/* "Meaningless accumulation" */}
        <text
          x={leftLabelX}
          y={hLineBotY - 10}
          fill={fg}
          fontSize={17}
          fontFamily={FONTS.sans}
          fontWeight={400}
          letterSpacing="-0.01em"
        >
          Meaningless accumulation
        </text>

        {/* "overdose" */}
        <text
          x={overdoseX}
          y={overdoseY}
          fill={fg}
          fontSize={34}
          fontFamily={FONTS.sans}
          fontWeight={700}
          letterSpacing="-0.03em"
        >
          overdose
        </text>

        {/* Tiny 4-dot accent under Disorderly */}
        {isLight && (
          <g fill={fg}>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={1103 + i * 7} cy={526} r={2.3} />
            ))}
          </g>
        )}
      </svg>

      {/* Hero Typography: "Disorderly" with stretched capsule "o" */}
      {showDisorderly && (
        <div
          style={{
            position: 'absolute',
            left: 998,
            top: 420,
            display: 'flex',
            alignItems: 'center',
            fontFamily: FONTS.sans,
            fontSize: 74,
            fontWeight: 300,
            color: fg,
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          {capsuleO ? (
            <>
              <span>Dis</span>
              <span
                style={{
                  display: 'inline-block',
                  width: 146,
                  height: 34,
                  borderRadius: 999,
                  border: `3.4px solid ${fg}`,
                  margin: '10px 6px 0 6px',
                  boxSizing: 'border-box',
                }}
              />
              <span>rderly</span>
            </>
          ) : (
            <>
              <span>{typedText}</span>
              {showCursor && (
                <span
                  style={{
                    display: 'inline-block',
                    width: 24,
                    height: 60,
                    backgroundColor: fg,
                    marginLeft: 4,
                    marginTop: 6,
                  }}
                />
              )}
            </>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
