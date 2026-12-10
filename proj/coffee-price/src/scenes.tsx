import {AbsoluteFill, Img, Interactive, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {costs, finalPrice, increase, startingPrice} from './example';
import {clamp, reveal, ink, mono, orange, Paper, serif} from './paper';
import {localBeat, SHOTS} from './timeline';

export const Opening = () => {
  const frame = useCurrentFrame();
  const b1 = localBeat(SHOTS.opening, 1);
  const cup = reveal(frame, 0, b1 - 2);
  const label = reveal(frame, b1 - 2, b1 + 16);

  return (
    <Paper>
      <div style={{
        position: 'absolute', left: 1050, top: 117, width: 687, height: 812, backgroundColor: '#f8ad65',
        clipPath: 'polygon(13% 5%, 92% 0%, 100% 84%, 79% 94%, 8% 100%, 0% 32%)',
        rotate: '-10deg', scale: 0.91 + cup * 0.09, translate: `${140 * (1 - cup)}px ${90 * (1 - cup)}px`,
      }} />
      <div style={{
        position: 'absolute', left: 1060, top: 57, width: 760, height: 1000,
        translate: `${140 * (1 - cup)}px ${320 * (1 - cup) - frame * 0.39}px`,
        opacity: reveal(frame, 0, 6),
        rotate: `${-11 + 7 * cup}deg`,
      }}>
        <Img
          name="手持咖啡杯剪贴"
          src={staticFile('coffee-cup.png')}
          style={{width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(15px 20px 1px #352f2656)'}}
        />
      </div>
      <div style={{position: 'absolute', left: 138, top: 205}}>
        <Interactive.Div name="开场眉题" style={{fontSize: 32, fontWeight: 800, letterSpacing: 5}}>
          价格拆解
        </Interactive.Div>
        <div style={{height: 5, width: 97, backgroundColor: orange, marginTop: 19}} />
        <div style={{overflow: 'hidden', marginTop: 54}}>
          <Interactive.H1 name="开场标题第一行" style={{
            fontFamily: serif, fontSize: 139, letterSpacing: -9, margin: 0, lineHeight: 1.09, fontWeight: 900,
            translate: `0 ${124 * (1 - reveal(frame, 3, 20))}px`,
          }}>
            一杯咖啡
          </Interactive.H1>
        </div>
        <div style={{overflow: 'hidden', paddingBottom: 14}}>
          <Interactive.Div name="开场标题第二行" style={{
            fontFamily: serif, fontSize: 112, letterSpacing: -6, fontWeight: 900, lineHeight: 1.15,
            translate: `0 ${140 * (1 - reveal(frame, 11, 29))}px`,
          }}>
            多出的 <span style={{color: orange}}>{increase}</span> 元
          </Interactive.Div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 42, opacity: label, translate: `0 ${20 * (1 - label)}px`}}>
          <span style={{fontFamily: mono, fontSize: 42, fontWeight: 700}}>¥{startingPrice} → ¥{finalPrice}</span>
          <span style={{fontSize: 26, color: '#5c5549'}}>示意价格</span>
        </div>
      </div>
    </Paper>
  );
};

export const FrontPage = () => {
  const frame = useCurrentFrame();
  const b5 = localBeat(SHOTS.frontPage, 5);
  const settle = reveal(frame, 0, Math.max(18, b5 - 3));
  const marker = reveal(frame, b5, b5 + 20);

  return (
    <Paper shade="#dcd8cd">
      <div style={{
        position: 'absolute', left: 398, top: 130, width: 1144, height: 830, backgroundColor: '#f8f4e8',
        padding: '51px 73px', boxSizing: 'border-box', boxShadow: '10px 26px 54px #33271836',
        rotate: `${-13 + 9 * settle}deg`, translate: `0 ${252 * (1 - settle)}px`,
        scale: 0.88 + settle * 0.12 + frame * 0.00034,
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderTop: '3px solid #211f1b', borderBottom: '6px double #211f1b', padding: '17px 0 21px',
        }}>
          <Interactive.Div name="报头" style={{fontFamily: serif, fontSize: 64, fontWeight: 900, letterSpacing: 6}}>杯中账本</Interactive.Div>
          <div style={{fontSize: 24, color: '#62594b', letterSpacing: 3}}>示意案例</div>
        </div>
        <Interactive.H2 name="报纸标题" style={{
          fontFamily: serif, fontSize: 99, fontWeight: 900, letterSpacing: -5, lineHeight: 1.13,
          margin: '52px 0 35px',
        }}>
          从 {startingPrice} 元到 {finalPrice} 元<br />
          <span style={{position: 'relative', isolation: 'isolate'}}>
            <span style={{
              position: 'absolute', width: '103%', height: '54%', bottom: '8%', left: '-1%', zIndex: -1,
              backgroundColor: '#ffb940', scale: `${marker} 1`, transformOrigin: 'left center',
              clipPath: 'polygon(1% 8%, 97% 2%, 100% 89%, 43% 97%, 0% 94%)',
            }} />
            差价从哪来？
          </span>
        </Interactive.H2>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 36, borderTop: '1px solid #766b5a', paddingTop: 28}}>
          <Interactive.Div name="报纸左栏" style={{fontFamily: serif, fontSize: 28, lineHeight: 1.6}}>
            一杯咖啡的售价里，除了咖啡豆，还有把它送到门店的费用。
          </Interactive.Div>
          <Interactive.Div name="报纸右栏" style={{fontFamily: serif, fontSize: 28, lineHeight: 1.6}}>
            即使配方一样，原料、运输和门店运营的成本也可能变化。
          </Interactive.Div>
        </div>
      </div>
    </Paper>
  );
};

export const Shipping = () => {
  const frame = useCurrentFrame();
  const b10 = localBeat(SHOTS.shipping, 10);
  const track = reveal(frame, 2, 37);
  const callout = reveal(frame, b10, b10 + 18);

  return (
    <Paper shade="#e5e3db">
      <Interactive.Div name="海运标题" style={{position: 'absolute', left: 142, top: 138, fontSize: 84, fontFamily: serif, fontWeight: 900}}>
        咖啡豆得先到店
      </Interactive.Div>
      <div style={{position: 'absolute', top: 261, left: 150, fontSize: 32, letterSpacing: 4, color: '#5e594f'}}>产地 → 门店</div>
      <div style={{position: 'absolute', inset: 'auto 0 0 0', height: 302, overflow: 'hidden'}}>
        <Img
          name="前景海面"
          src={staticFile('ocean.jpg')}
          style={{
            width: '116%', height: '100%', objectFit: 'cover', objectPosition: 'center 57%',
            translate: `${-frame * 0.89}px 0`, opacity: 0.9,
          }}
        />
      </div>
      <div style={{
        position: 'absolute', left: 152 + track * 146 + frame * 0.54, bottom: 246 + Math.sin(frame / 10) * 2.5,
        width: 1300, height: 430, rotate: `${Math.sin(frame / 13) * 0.32}deg`,
      }}>
        <Img
          name="黑白货轮"
          src={staticFile('cargo-ship.png')}
          style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom'}}
        />
      </div>
      <div style={{
        position: 'absolute', bottom: 251, left: 0, width: '100%', height: 43,
        background: 'linear-gradient(0deg, #272824a0, #27282400)',
      }} />
      <div style={{
        position: 'absolute', left: 1260, top: 276, opacity: callout, translate: `0 ${23 * (1 - callout)}px`,
        rotate: `${-6 + callout * 4}deg`,
      }}>
        <div style={{backgroundColor: orange, color: '#fff8ea', fontSize: 29, fontWeight: 800, padding: '8px 20px', width: 'fit-content'}}>运输</div>
        <div style={{fontFamily: mono, fontSize: 129, lineHeight: 1, fontWeight: 900, letterSpacing: -10}}>+¥{costs[1].increase}</div>
        <div style={{fontSize: 26, color: '#514a3d'}}>每杯增加（示意）</div>
      </div>
    </Paper>
  );
};

const plotWidth = 820;
const plotHeight = 434;
const plotLeft = 100;
const plotTop = 48;
const plotBottom = plotTop + plotHeight;

const plotMax = Math.max(1, increase);
const levels = [0, plotMax / 4, plotMax / 2, (plotMax * 3) / 4, plotMax];
const xLabels = ['起点', ...costs.map(({label}) => label)];
const totals = costs.map((_, index) => costs.slice(0, index + 1).reduce((sum, cost) => sum + cost.increase, 0));
const points = [0, ...totals].map((total, index) => ({
  x: plotLeft + plotWidth * index / costs.length,
  y: plotBottom - plotHeight * total / plotMax,
}));
const path = points.map(({x, y}, index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
const timing = [
  localBeat(SHOTS.costChart, 15),
  localBeat(SHOTS.costChart, 16),
  localBeat(SHOTS.costChart, 17),
  localBeat(SHOTS.costChart, 18),
];

export const CostChart = () => {
  const frame = useCurrentFrame();
  const chart = reveal(frame, 0, Math.max(18, timing[0] - 3));
  const pointIndex = Math.min(costs.length, Math.max(1, timing.filter((hit) => frame >= hit).length));
  const active = costs[pointIndex - 1];
  const activeStart = timing[pointIndex - 1];
  const feature = reveal(frame, activeStart, activeStart + 9);

  return (
    <Paper>
      <div style={{position: 'absolute', left: 136, top: 251}}>
        <Interactive.H2 name="折线标题" style={{fontFamily: serif, fontSize: 91, fontWeight: 900, margin: 0, lineHeight: 1.15, letterSpacing: -5}}>
          {increase} 元是怎么<br />加起来的？
        </Interactive.H2>
        <div style={{marginTop: 74, opacity: feature, translate: `0 ${13 * (1 - feature)}px`}}>
          <div style={{fontSize: 33, color: '#635a4c', fontWeight: 700}}>{active.label}</div>
          <div style={{fontFamily: mono, fontSize: 97, fontWeight: 700, color: orange, letterSpacing: -5}}>+¥{active.increase}</div>
        </div>
      </div>
      <div style={{
        position: 'absolute', left: 675, top: 176, width: 1093, height: 715, padding: '44px 39px',
        boxSizing: 'border-box', backgroundColor: '#faf7ec', boxShadow: '8px 18px 32px #2b201c25',
        translate: `${64 * (1 - chart)}px ${44 * (1 - chart)}px`, rotate: `${3 - 3 * chart}deg`,
      }}>
        <Interactive.Div name="图表标题" style={{fontSize: 32, fontWeight: 800, marginLeft: 99}}>每杯成本累计增加</Interactive.Div>
        <div style={{position: 'absolute', top: 53, right: 56, fontSize: 23, color: '#5d5445'}}>示意 · 元</div>
        <svg width={1000} height={570} viewBox="0 0 1000 570" style={{marginTop: 25}} aria-label="示意成本折线图">
          {levels.map((value) => {
            const y = plotBottom - plotHeight * value / plotMax;

            return (
              <g key={value}>
                <line x1={plotLeft} y1={y} x2={plotLeft + plotWidth} y2={y} stroke="#d4cbb8" strokeWidth={2} strokeDasharray={value === 0 ? undefined : '5 9'} />
                <text x={plotLeft - 26} y={y + 9} textAnchor="end" fill="#6e6658" fontSize={27} fontFamily={mono}>{value}</text>
              </g>
            );
          })}
          {xLabels.map((label, index) => (
            <text key={label} x={points[index].x} y={plotBottom + 55} textAnchor="middle" fill={ink} fontSize={28} fontWeight={700}>{label}</text>
          ))}
          <path d={`${path} L ${plotLeft + plotWidth} ${plotBottom} Z`} fill="#f48436" opacity={0.13 * reveal(frame, timing[3], timing[3] + 14)} />
          {points.slice(1).map((point, index) => {
            const previous = points[index];
            const draw = reveal(frame, timing[index], timing[index + 1] - 2);

            return (
              <line
                key={point.x}
                x1={previous.x} y1={previous.y}
                x2={previous.x + (point.x - previous.x) * draw}
                y2={previous.y + (point.y - previous.y) * draw}
                stroke={orange} strokeWidth={8} strokeLinecap="round" opacity={Number(draw > 0)}
              />
            );
          })}
          {points.map((point, index) => (
            <g key={point.x} opacity={reveal(frame, (timing[index] ?? 0) - 3, (timing[index] ?? 0) + 7)}>
              <circle cx={point.x} cy={point.y} r={11} fill={orange} stroke="#faf7ec" strokeWidth={3} />
              {index > 0 && <text x={point.x} y={point.y - 27} textAnchor="middle" fill={ink} fontSize={33} fontFamily={mono} fontWeight={700}>+{totals[index - 1]}</text>}
            </g>
          ))}
        </svg>
      </div>
    </Paper>
  );
};

const typed = (sentence: string, frame: number, start: number) =>
  sentence.slice(0, Math.max(0, Math.floor((frame - start) / 2.5)));

export const Receipt = () => {
  const frame = useCurrentFrame();
  const b21 = localBeat(SHOTS.receipt, 21);
  const b215 = localBeat(SHOTS.receipt, 21.5);
  const b22 = localBeat(SHOTS.receipt, 22);
  const b23 = localBeat(SHOTS.receipt, 23);
  const b24 = localBeat(SHOTS.receipt, 24);
  const itemBeats = [b21, b215, b22];

  const slide = reveal(frame, 1, Math.max(18, b21 - 3));
  const firstLine = typed('你付的是一杯咖啡，', frame, b21);
  const secondLine = typed('差价来自整条链路。', frame, b22);
  const blink = frame < b24 + 17 && Math.floor(frame / 9) % 2 === 0;
  const entry = reveal(frame, b21 - 4, b21 + 2);

  return (
    <Paper shade="#ebdfcd">
      <div style={{
        position: 'absolute', top: 360, left: 151, width: 997,
        fontFamily: serif, fontWeight: 900, fontSize: 83, letterSpacing: -4, lineHeight: 1.3, opacity: entry,
      }}>
        <div style={{height: 108}}>
          {firstLine}
          {frame < b22 && blink && <span style={{display: 'inline-block', width: 7, height: 69, backgroundColor: orange, verticalAlign: 'middle'}} />}
        </div>
        <div style={{height: 108}}>
          {secondLine}
          {frame >= b22 && blink && <span style={{display: 'inline-block', width: 7, height: 69, backgroundColor: orange, verticalAlign: 'middle'}} />}
        </div>
        <Interactive.Div name="结语说明" style={{
          fontSize: 27, letterSpacing: 2, fontWeight: 600, marginTop: 37, color: '#685d4b',
          opacity: interpolate(frame, [b24, b24 + 17], [0, 1], clamp),
        }}>金额仅用于示意</Interactive.Div>
      </div>
      <div style={{
        position: 'absolute', left: 1125, top: 178, width: 587,
        rotate: `${16 - slide * 9}deg`, translate: `0 ${(1 - slide) * 690}px`,
        filter: 'drop-shadow(16px 20px 15px #30291b44)',
      }}>
        <div style={{
          backgroundColor: '#fff9ea', padding: '54px 51px 44px', boxSizing: 'border-box',
          backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 7px, #6e5e3d08 7px 8px)',
        }}>
          <Interactive.Div name="小票标题" style={{
            fontFamily: serif, textAlign: 'center', fontWeight: 900, fontSize: 48, paddingBottom: 28, borderBottom: '3px dashed #857761',
          }}>一杯咖啡的差价</Interactive.Div>
          <div style={{padding: '24px 0 18px', borderBottom: '3px dashed #857761'}}>
            {costs.map(({label, increase}, index) => (
              <div key={label} style={{
                display: 'flex', justifyContent: 'space-between', padding: '11px 0', fontSize: 34,
                opacity: reveal(frame, itemBeats[index], itemBeats[index] + 8),
              }}>
                <span>{label}</span><span style={{fontFamily: mono, fontWeight: 700}}>+¥{increase}</span>
              </div>
            ))}
          </div>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20,
            opacity: reveal(frame, b23, b23 + 13), fontSize: 34, fontWeight: 800,
          }}>
            <span>合计</span><span style={{fontFamily: mono, fontSize: 83, color: orange, letterSpacing: -5}}>+¥{increase}</span>
          </div>
        </div>
        <div style={{
          height: 14, marginTop: -1, backgroundImage: 'linear-gradient(135deg, #fff9ea 50%, transparent 51%), linear-gradient(225deg, #fff9ea 50%, transparent 51%)',
          backgroundSize: '24px 15px',
        }} />
      </div>
    </Paper>
  );
};
