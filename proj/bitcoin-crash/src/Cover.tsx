import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT, MONO, GlowDef, glass, hash} from './visuals';

const FORCES = [
  {num: '01', label: '安全警报', sub: '后量子密码恐慌', color: C.blue},
  {num: '02', label: '钱包异动', sub: '17年矿工迁移', color: C.gold},
  {num: '03', label: '资金压力', sub: 'ETF 流出 42 亿', color: '#A5B4CB'},
  {num: '04', label: '杠杆强平', sub: '破位连环踩踏', color: C.red},
] as const;

const StaticGrain: React.FC<{id: string; width: number; height: number}> = ({
  id,
  width,
  height,
}) => (
  <AbsoluteFill
    style={{
      opacity: 0.075,
      mixBlendMode: 'overlay',
      pointerEvents: 'none',
    }}
  >
    <svg width={width} height={height}>
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves={2}
          seed={23}
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  </AbsoluteFill>
);

const buildCrashPath = (
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  steps = 38,
) => {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    // Gentle drift before breakdown at t = 0.56, then steep accelerating plunge
    const trend =
      t < 0.56
        ? (t / 0.56) * 0.24
        : 0.24 + Math.pow((t - 0.56) / 0.44, 1.55) * 0.76;
    const jitter =
      i === 0 || i === steps ? 0 : (hash(i * 13 + 7) - 0.5) * 0.075;
    const y = y0 + (y1 - y0) * Math.min(1, Math.max(0, trend + jitter));
    pts.push([x, y]);
  }
  const d = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(' ');
  const breachIdx = Math.round(steps * 0.56);
  return {pts, d, head: pts[pts.length - 1], breach: pts[breachIdx]};
};

/**
 * 16:9 横版封面（1920 × 1080）
 * 适配 B 站 / YouTube / 西瓜视频等横屏信息流，缩略图级高对比大字 + 核心数据钩子。
 */
export const BitcoinCrashCoverLandscape: React.FC = () => {
  const {d, head, breach, pts} = buildCrashPath(830, 1815, 250, 825);
  const areaD = `${d} L${head[0].toFixed(1)},1080 L${pts[0][0].toFixed(1)},1080 Z`;

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        color: C.ink,
        fontFamily: FONT,
        overflow: 'hidden',
      }}
    >
      {/* Ambient studio lighting */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(56% 62% at 76% 18%, #1A2E54 0%, #0A1326 48%, transparent 78%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(50% 45% at 14% 102%, ${C.red}2E 0%, transparent 72%)`,
        }}
      />

      {/* Subtle coordinate grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(#94A3B80F 1px, transparent 1px), linear-gradient(90deg, #94A3B80F 1px, transparent 1px)',
          backgroundSize: '96px 96px',
          WebkitMaskImage:
            'radial-gradient(78% 76% at 54% 48%, #000 30%, transparent 100%)',
        }}
      />

      {/* Right hero Bitcoin coin photography */}
      <div
        style={{
          position: 'absolute',
          left: 760,
          top: 0,
          width: 1160,
          height: 1080,
          overflow: 'hidden',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, #000 32%, #000 100%)',
        }}
      >
        <Img
          src={staticFile('images/bitcoin-coin.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% center',
            transform: 'scale(1.08)',
            filter: 'saturate(0.74) contrast(1.18) brightness(0.92)',
          }}
        />
        <AbsoluteFill
          style={{
            background: `radial-gradient(44% 46% at 56% 46%, ${C.gold}36, transparent 70%)`,
            mixBlendMode: 'screen',
          }}
        />
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(0deg, #050814 0%, rgba(5,8,20,0.45) 30%, transparent 58%), linear-gradient(180deg, rgba(5,8,20,0.72) 0%, transparent 24%)',
          }}
        />
      </div>

      {/* Glowing crash curve cutting across the right hero visual */}
      <svg
        width={1920}
        height={1080}
        style={{
          position: 'absolute',
          inset: 0,
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 39%, #000 52%, #000 100%)',
        }}
      >
        <defs>
          <GlowDef id="cov-l-glow" std={8} />
          <linearGradient id="cov-l-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.red} stopOpacity="0.28" />
            <stop offset="100%" stopColor={C.red} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cov-l-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={C.red} stopOpacity="0.18" />
            <stop offset="45%" stopColor={C.red} stopOpacity="0.88" />
            <stop offset="100%" stopColor="#FF9BAE" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Key support breach line */}
        <line
          x1={920}
          y1={breach[1]}
          x2={1850}
          y2={breach[1]}
          stroke={C.gold}
          strokeOpacity={0.55}
          strokeWidth={2}
          strokeDasharray="10 10"
        />
        <rect
          x={1010}
          y={breach[1] - 42}
          width={248}
          height={34}
          rx={6}
          fill="rgba(5,8,20,0.78)"
          stroke={`${C.gold}55`}
          strokeWidth={1}
        />
        <text
          x={1026}
          y={breach[1] - 18}
          fill={C.gold}
          fontFamily={MONO}
          fontSize={21}
          fontWeight={600}
        >
          $54,000 关键支撑失守
        </text>

        <path d={areaD} fill="url(#cov-l-area)" />
        <path
          d={d}
          fill="none"
          stroke="url(#cov-l-line)"
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#cov-l-glow)"
        />

        {/* Plunge endpoint pulse */}
        <circle cx={head[0]} cy={head[1]} r={42} fill={C.red} opacity={0.18} />
        <circle
          cx={head[0]}
          cy={head[1]}
          r={24}
          fill="none"
          stroke={C.red}
          strokeWidth={2.5}
          opacity={0.75}
        />
        <circle
          cx={head[0]}
          cy={head[1]}
          r={10}
          fill="#FFFFFF"
          stroke={C.red}
          strokeWidth={4}
        />

        {/* Floating price tag */}
        <g style={{filter: `drop-shadow(0 12px 28px ${C.red}66)`}}>
          <rect
            x={head[0] - 284}
            y={head[1] - 88}
            width={254}
            height={68}
            rx={12}
            fill={C.red}
          />
          <text
            x={head[0] - 157}
            y={head[1] - 42}
            textAnchor="middle"
            fill={C.bg}
            fontFamily={MONO}
            fontSize={34}
            fontWeight={800}
          >
            ＜ $53,000
          </text>
        </g>
      </svg>

      {/* Top editorial bar */}
      <div
        style={{
          position: 'absolute',
          left: 88,
          top: 66,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          <span
            style={{
              color: C.gold,
              fontFamily: MONO,
              fontSize: 32,
              textShadow: `0 0 18px ${C.gold}66`,
            }}
          >
            ₿
          </span>
          <span>市场深度拆解</span>
        </div>
        <span style={{width: 1, height: 22, background: C.line}} />
        <span
          style={{
            fontFamily: MONO,
            fontSize: 24,
            color: C.muted,
            letterSpacing: 1.5,
          }}
        >
          2026.12.03
        </span>
        <span
          style={{
            marginLeft: 6,
            padding: '7px 18px',
            borderRadius: 999,
            background: `${C.red}24`,
            border: `1.5px solid ${C.red}88`,
            color: '#FF9BAE',
            fontFamily: MONO,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: 1,
            boxShadow: `0 0 24px ${C.red}33`,
          }}
        >
          24H 暴跌 ＞10%
        </span>
      </div>

      {/* Top-right compact badge */}
      <div
        style={{
          position: 'absolute',
          right: 84,
          top: 64,
          ...glass(undefined, 0.7),
          background: 'rgba(5,8,20,0.78)',
          borderRadius: 999,
          padding: '10px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontSize: 22,
          color: '#E2E8F0',
          letterSpacing: 1.5,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 8,
            background: C.red,
            boxShadow: `0 0 12px ${C.red}`,
          }}
        />
        <span>75s · 因果链全解析</span>
      </div>

      {/* Hero Display Headline (Left) */}
      <div style={{position: 'absolute', left: 84, top: 180, width: 1020}}>
        <div
          style={{
            fontSize: 138,
            fontWeight: 800,
            lineHeight: 1.06,
            letterSpacing: '-0.02em',
            color: C.ink,
            textShadow: '0 10px 36px rgba(0,0,0,0.75)',
          }}
        >
          比特币
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 122,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
            color: C.red,
            textShadow: `0 0 48px ${C.red}66, 0 10px 36px rgba(0,0,0,0.8)`,
          }}
        >
          为何突然暴跌？
        </div>

        {/* Accent rule + hook */}
        <div
          style={{
            marginTop: 30,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <span
            style={{
              width: 56,
              height: 4,
              borderRadius: 4,
              background: C.red,
              boxShadow: `0 0 16px ${C.red}`,
            }}
          />
          <span
            style={{
              fontSize: 34,
              color: '#D5E0EE',
              fontWeight: 500,
              letterSpacing: 1,
            }}
          >
            从安全恐慌到杠杆踩踏 · 一条因果链看懂四股力量
          </span>
        </div>
      </div>

      {/* Key Shock Metrics (Left mid-bottom) */}
      <div
        style={{
          position: 'absolute',
          left: 88,
          top: 632,
          display: 'flex',
          gap: 24,
        }}
      >
        <div
          style={{
            ...glass(C.red, 0.72),
            padding: '22px 32px',
            minWidth: 376,
            borderLeft: `4px solid ${C.red}`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 66,
                fontWeight: 800,
                color: C.red,
                lineHeight: 1,
                textShadow: `0 0 28px ${C.red}55`,
              }}
            >
              17.9亿
            </span>
            <span style={{fontSize: 26, color: '#E2E8F0', fontWeight: 600}}>
              美元
            </span>
          </div>
          <div style={{marginTop: 12, fontSize: 24, color: C.muted}}>
            24H 全网爆仓 · 20 万+人 · 九成多单
          </div>
        </div>

        <div
          style={{
            ...glass(C.gold, 0.55),
            padding: '22px 32px',
            minWidth: 330,
            borderLeft: `4px solid ${C.gold}`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 66,
                fontWeight: 800,
                color: C.gold,
                lineHeight: 1,
                textShadow: `0 0 24px ${C.gold}44`,
              }}
            >
              −42亿
            </span>
            <span style={{fontSize: 26, color: '#E2E8F0', fontWeight: 600}}>
              美元
            </span>
          </div>
          <div style={{marginTop: 12, fontSize: 24, color: C.muted}}>
            现货 ETF 10 日累计净流出
          </div>
        </div>
      </div>

      {/* Four-Forces Index Strip (Bottom-Left) */}
      <div
        style={{
          position: 'absolute',
          left: 88,
          bottom: 72,
          display: 'flex',
          gap: 16,
        }}
      >
        {FORCES.map((item) => (
          <div
            key={item.num}
            style={{
              ...glass(undefined, 0.5),
              background: 'rgba(12, 20, 36, 0.88)',
              borderRadius: 14,
              padding: '14px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderTop: `2px solid ${item.color}AA`,
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: 22,
                fontWeight: 700,
                color: item.color,
              }}
            >
              {item.num}
            </span>
            <span style={{fontSize: 28, fontWeight: 650, color: C.ink}}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom-right photo credit */}
      <div
        style={{
          position: 'absolute',
          right: 84,
          bottom: 40,
          fontSize: 18,
          color: '#94A3B8',
          opacity: 0.72,
          fontFamily: MONO,
        }}
      >
        Bitcoin photo · QuoteCatalog / CC BY 2.0
      </div>

      {/* Subtle frame vignette & bottom accent bar */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(120% 98% at 50% 48%, transparent 58%, rgba(0,0,0,0.58) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 5,
          background: `linear-gradient(90deg, ${C.red}, ${C.gold} 55%, transparent)`,
        }}
      />
      <StaticGrain id="cov-l-grain" width={1920} height={1080} />
    </AbsoluteFill>
  );
};

/**
 * 9:16 竖版封面（1080 × 1920）
 * 适配抖音 / 视频号 / 小红书 / YouTube Shorts，核心标题与冲击数字落在黄金中部安全区（兼容 3:4 裁切）。
 */
export const BitcoinCrashCoverPortrait: React.FC = () => {
  const {d, head, breach, pts} = buildCrashPath(60, 1000, 270, 690, 32);
  const areaD = `${d} L${head[0].toFixed(1)},860 L${pts[0][0].toFixed(1)},860 Z`;

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        color: C.ink,
        fontFamily: FONT,
        overflow: 'hidden',
      }}
    >
      {/* Ambient glows */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(85% 40% at 78% 18%, ${C.gold}22 0%, transparent 65%), radial-gradient(85% 42% at 18% 58%, ${C.red}28 0%, transparent 68%), radial-gradient(90% 45% at 50% 88%, #132240 0%, transparent 72%)`,
        }}
      />

      {/* Coordinate grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(#94A3B811 1px, transparent 1px), linear-gradient(90deg, #94A3B811 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          WebkitMaskImage:
            'radial-gradient(85% 68% at 50% 48%, #000 22%, transparent 94%)',
        }}
      />

      {/* Top hero Bitcoin coin photo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 860,
          overflow: 'hidden',
          WebkitMaskImage:
            'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, #000 18%, #000 66%, transparent 100%)',
        }}
      >
        <Img
          src={staticFile('images/bitcoin-coin.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 44%',
            transform: 'scale(1.12)',
            filter: 'saturate(0.75) contrast(1.18) brightness(0.84)',
          }}
        />
        <AbsoluteFill
          style={{
            background: `radial-gradient(52% 48% at 52% 45%, ${C.gold}34, transparent 70%)`,
            mixBlendMode: 'screen',
          }}
        />
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(5,8,20,0.82) 0%, rgba(5,8,20,0.12) 28%, rgba(5,8,20,0.45) 70%, #050814 100%)',
          }}
        />
      </div>

      {/* Glowing crash trajectory across upper coin */}
      <svg
        width={1080}
        height={900}
        style={{position: 'absolute', left: 0, top: 0}}
      >
        <defs>
          <GlowDef id="cov-p-glow" std={8} />
          <linearGradient id="cov-p-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.red} stopOpacity="0.28" />
            <stop offset="100%" stopColor={C.red} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cov-p-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={C.red} stopOpacity="0.22" />
            <stop offset="45%" stopColor={C.red} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FF9BAE" stopOpacity="1" />
          </linearGradient>
        </defs>

        <line
          x1={76}
          y1={breach[1]}
          x2={1004}
          y2={breach[1]}
          stroke={C.gold}
          strokeOpacity={0.6}
          strokeWidth={2}
          strokeDasharray="10 10"
        />
        <rect
          x={84}
          y={breach[1] - 42}
          width={254}
          height={34}
          rx={6}
          fill="rgba(5,8,20,0.82)"
          stroke={`${C.gold}66`}
          strokeWidth={1}
        />
        <text
          x={100}
          y={breach[1] - 18}
          fill={C.gold}
          fontFamily={MONO}
          fontSize={21}
          fontWeight={600}
        >
          $54,000 关键支撑失守
        </text>

        <path d={areaD} fill="url(#cov-p-area)" />
        <path
          d={d}
          fill="none"
          stroke="url(#cov-p-line)"
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#cov-p-glow)"
        />

        <circle cx={head[0]} cy={head[1]} r={38} fill={C.red} opacity={0.2} />
        <circle
          cx={head[0]}
          cy={head[1]}
          r={22}
          fill="none"
          stroke={C.red}
          strokeWidth={2.5}
          opacity={0.78}
        />
        <circle
          cx={head[0]}
          cy={head[1]}
          r={9}
          fill="#FFFFFF"
          stroke={C.red}
          strokeWidth={4}
        />

        <g style={{filter: `drop-shadow(0 12px 26px ${C.red}70)`}}>
          <rect
            x={head[0] - 266}
            y={head[1] - 84}
            width={238}
            height={64}
            rx={12}
            fill={C.red}
          />
          <text
            x={head[0] - 147}
            y={head[1] - 40}
            textAnchor="middle"
            fill={C.bg}
            fontFamily={MONO}
            fontSize={32}
            fontWeight={800}
          >
            ＜ $53,000
          </text>
        </g>
      </svg>

      {/* Top editorial header */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          top: 108,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <span
            style={{
              color: C.gold,
              fontFamily: MONO,
              fontSize: 34,
              fontWeight: 700,
              textShadow: `0 0 18px ${C.gold}66`,
            }}
          >
            ₿
          </span>
          <span style={{fontSize: 28, fontWeight: 700, letterSpacing: 2}}>
            市场深度拆解
          </span>
          <span style={{width: 1, height: 22, background: C.line}} />
          <span
            style={{
              fontFamily: MONO,
              fontSize: 23,
              color: C.muted,
              letterSpacing: 1,
            }}
          >
            2026.12.03
          </span>
        </div>

        <div
          style={{
            padding: '8px 20px',
            borderRadius: 999,
            background: `${C.red}28`,
            border: `1.5px solid ${C.red}99`,
            color: '#FF9BAE',
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 800,
            boxShadow: `0 0 24px ${C.red}3A`,
          }}
        >
          24H ▼ ＞10%
        </div>
      </div>

      {/* Main Center Display Headline (Prime 3:4 & 9:16 Safe Zone) */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          top: 660,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 22,
          }}
        >
          <span
            style={{
              width: 44,
              height: 4,
              borderRadius: 4,
              background: C.red,
              boxShadow: `0 0 14px ${C.red}`,
            }}
          />
          <span
            style={{
              fontSize: 31,
              color: '#D5E0EE',
              fontWeight: 600,
              letterSpacing: 2,
            }}
          >
            一条因果链 · 看懂四股力量
          </span>
        </div>

        <div
          style={{
            fontSize: 148,
            fontWeight: 800,
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            color: C.ink,
            textShadow: '0 12px 36px rgba(0,0,0,0.85)',
          }}
        >
          比特币
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 122,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
            color: C.red,
            textShadow: `0 0 50px ${C.red}6E, 0 12px 36px rgba(0,0,0,0.85)`,
          }}
        >
          为何突然暴跌？
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 34,
            color: C.muted,
            lineHeight: 1.45,
          }}
        >
          从安全恐慌，到杠杆踩踏
          <span style={{color: C.ink, fontWeight: 600}}>
            ｜75 秒理清暴跌真相
          </span>
        </div>
      </div>

      {/* Two Shock Metric Cards */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          top: 1126,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 22,
        }}
      >
        <div
          style={{
            ...glass(C.red, 0.72),
            padding: '26px 28px',
            borderRadius: 18,
            borderTop: `3px solid ${C.red}`,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 66,
              fontWeight: 800,
              color: C.red,
              lineHeight: 1.05,
              textShadow: `0 0 28px ${C.red}55`,
            }}
          >
            17.9亿
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 25,
              color: '#E2E8F0',
              fontWeight: 600,
            }}
          >
            美元全网爆仓
          </div>
          <div style={{marginTop: 6, fontSize: 22, color: C.muted}}>
            20 万+人 · 九成是多单
          </div>
        </div>

        <div
          style={{
            ...glass(C.gold, 0.58),
            padding: '26px 28px',
            borderRadius: 18,
            borderTop: `3px solid ${C.gold}`,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 66,
              fontWeight: 800,
              color: C.gold,
              lineHeight: 1.05,
              textShadow: `0 0 24px ${C.gold}44`,
            }}
          >
            −42亿
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 25,
              color: '#E2E8F0',
              fontWeight: 600,
            }}
          >
            ETF 10 日净流出
          </div>
          <div style={{marginTop: 6, fontSize: 22, color: C.muted}}>
            总市值跌破 2 万亿美元
          </div>
        </div>
      </div>

      {/* Four-Forces 2x2 Grid */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          top: 1388,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 18,
        }}
      >
        {FORCES.map((item) => (
          <div
            key={item.num}
            style={{
              ...glass(undefined, 0.55),
              background: 'rgba(12, 20, 36, 0.9)',
              borderRadius: 16,
              padding: '20px 24px',
              borderLeft: `4px solid ${item.color}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 24,
                  fontWeight: 800,
                  color: item.color,
                }}
              >
                {item.num}
              </span>
              <span style={{fontSize: 32, fontWeight: 700, color: C.ink}}>
                {item.label}
              </span>
            </div>
            <div style={{fontSize: 22, color: C.muted, paddingLeft: 40}}>
              {item.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom editorial footer */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          bottom: 108,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: `1px solid ${C.line}`,
          paddingTop: 22,
          fontSize: 21,
          color: C.muted,
        }}
      >
        <span>消息 · 事实 · 情绪，要分开看</span>
        <span style={{fontFamily: MONO, fontSize: 18, opacity: 0.78}}>
          Photo: QuoteCatalog / CC BY 2.0
        </span>
      </div>

      {/* Vignette & bottom accent bar */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(120% 95% at 50% 46%, transparent 56%, rgba(0,0,0,0.58) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 6,
          background: `linear-gradient(90deg, ${C.red}, ${C.gold} 55%, ${C.blue})`,
        }}
      />
      <StaticGrain id="cov-p-grain" width={1080} height={1920} />
    </AbsoluteFill>
  );
};
