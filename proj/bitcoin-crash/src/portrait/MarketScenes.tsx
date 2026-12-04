import React from 'react';
import {AbsoluteFill, Easing, Img, Interactive, staticFile, useCurrentFrame} from 'remotion';
import {C, Chars, GlowDef, Photo, Rise, clamp, hash, mix, ramp, type} from '../visuals';
import {shot, voiceOffset} from '../timeline';
import {Card, CONTENT_WIDTH, Field, Mono, PortraitHeading, PortraitNote, PortraitStage, Stat} from './layout';

const crashLine = 'M-30 100L84 110L132 82L184 122L231 109L288 157L354 138L419 186L473 165L528 216L572 196L634 267L678 249L717 325L754 300L791 382L850 429';

export const PortraitOpening: React.FC = () => {
  const frame = useCurrentFrame();
  return <PortraitStage>
    <AbsoluteFill style={{overflow: 'hidden', maskImage: 'linear-gradient(180deg, transparent 29%, #000 41%, #000 59%, transparent 75%)'}}>
      <Img src={staticFile('images/bitcoin-coin.jpg')} style={{
        position: 'absolute', top: 550, left: 0, width: 1080, height: 835, objectFit: 'cover',
        objectPosition: '50% 53%', scale: mix(1.14, 1.04, ramp(frame, 0, 90)),
        filter: 'saturate(.66) contrast(1.13) brightness(.76)',
      }}/>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, #050814 28%, transparent 57%), linear-gradient(90deg, #05081470, transparent 52%)'}}/>
    </AbsoluteFill>
    <Field top={355}>
      <Rise start={1} style={{fontSize: 29, color: C.muted, letterSpacing: 2}}>2026.12.03 / 市场深度拆解</Rise>
      <Rise start={5} dist={12} style={{marginTop: 15, fontSize: 26}}>
        <span style={{border: '1px solid #FB71856B', background: '#FB718519', borderRadius: 30, padding: '5px 16px'}}><Mono color={C.red}>BTC ▼ ＞10% · 24H</Mono></span>
      </Rise>
      <div style={{...type(98, 790), marginTop: 22}}>
        <Chars text="比特币" start={8} step={3}/><br/>
        <Chars text="为何突然暴跌？" start={18} style={{color: C.red, textShadow: '0 0 44px #FB718566'}}/>
      </div>
    </Field>
    <svg width={1080} height={460} viewBox="0 0 850 460" preserveAspectRatio="none" style={{position: 'absolute', top: 713}}>
      <defs><GlowDef id="portrait-opening-line" std={6}/></defs>
      <path d={crashLine} fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" filter="url(#portrait-opening-line)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(frame, 12, 70, Easing.inOut(Easing.quad))}/>
    </svg>
    <Field top={1045}>
      <Rise start={34} style={{fontSize: 36, fontWeight: 600, lineHeight: 1.5, textShadow: '0 3px 22px #050814'}}>从安全恐慌，到杠杆踩踏<br/>一条因果链，看懂四股力量</Rise>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 9, marginTop: 22}}>
        {['安全警报', '钱包异动', '资金压力', '杠杆强平'].map((label, index) =>
          <Rise key={label} start={49 + index * 6} dist={14}>
            <Card style={{padding: '9px 4px', textAlign: 'center', borderRadius: 10, fontSize: 28}}>
              <Mono color={[C.blue, C.gold, C.muted, C.red][index]}>0{index + 1}</Mono> {label}
            </Card>
          </Rise>)}
      </div>
      <Rise start={55} dist={8} style={{marginTop: 18, fontSize: 23, color: C.muted}}>Bitcoin photo · QuoteCatalog / CC BY 2.0</Rise>
    </Field>
  </PortraitStage>;
};

export const PortraitPlunge: React.FC = () => {
  const frame = useCurrentFrame();
  const rescale = ramp(frame, 84, 14, Easing.out(Easing.exp));
  const breach = ramp(frame, 52, 14, Easing.bezier(.7, 0, .36, 1));
  const values = [56, 55.95, 55.99, 55.65, 55.7, 55.35, 55.4, 55, 55.08, 54.5];
  const y = (v: number) => mix(37 + (56 - v) * 124, 37 + (56 - v) * 88, rescale);
  const path = values.map((v, i) => `${i ? 'L' : 'M'}${133 + i * 62} ${y(v)}`).join(' ');
  const tipX = mix(691, 758, breach);
  const tipY = mix(y(54.5), mix(406, y(52.8), rescale), breach);
  const shock = frame - 60;
  return <PortraitStage>
    <PortraitHeading kicker="MARKET / 24H" title="支撑，接连失守" sub="一层支撑失守，下一层压力接踵而至"/>
    <Field top={610}><Stat value="＞10%" label="24 小时跌幅" accent={C.red} size={116} start={5}/></Field>
    <Field top={802}>
      <svg width={CONTENT_WIDTH} height={397} viewBox="0 0 796 397" style={{overflow: 'visible', translate: `0px ${shock >= 0 ? Math.exp(-shock / 4) * Math.sin(shock * 1.9) * 9 : 0}px`}}>
        <defs>
          <GlowDef id="portrait-plunge-line" std={5}/>
          <linearGradient id="portrait-plunge-area" x2="0" y2="1"><stop stopColor={C.red} stopOpacity=".05"/><stop offset="1" stopColor={C.red} stopOpacity=".24"/></linearGradient>
        </defs>
        {[56, 55, 54, 53, 52].map(v => <g key={v} opacity={v >= 54 ? 1 : rescale}>
          <line x1={129} x2={780} y1={y(v)} y2={y(v)} stroke={v === 54 ? C.red : C.line} strokeDasharray={v === 54 ? '7 9' : undefined}/>
          <text x={2} y={y(v) + 9} fill={v === 54 ? C.red : C.muted} fontSize={25}>{v},000</text>
        </g>)}
        {frame >= 52 && <path d={`${path} L${tipX} ${tipY} V394 H133Z`} fill="url(#portrait-plunge-area)" opacity={breach}/>}
        <path d={path} fill="none" stroke="#DBE6F6" strokeWidth={4} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(frame, 4, 42, Easing.inOut(Easing.quad))}/>
        {frame >= 52 && <>
          <line x1={691} y1={y(54.5)} x2={tipX} y2={tipY} stroke={C.red} strokeWidth={7} strokeLinecap="round" filter="url(#portrait-plunge-line)"/>
          <circle cx={tipX} cy={tipY} r={8} fill={C.bg} stroke={C.red} strokeWidth={4}/>
        </>}
        <g opacity={ramp(frame, 96, 13)}>
          <rect x={tipX - 202} y={tipY - 59} width={183} height={48} rx={9} fill={C.red}/>
          <text x={tipX - 110} y={tipY - 25} textAnchor="middle" fill={C.bg} fontWeight="750" fontSize={31}>＜ 53,000</text>
        </g>
      </svg>
    </Field>
    <Field top={1172}>
      <Rise start={voiceOffset('plunge', 1)} style={{fontSize: 36, fontWeight: 640}}>加密总市值 <Mono color={C.red}>＜ $2T</Mono></Rise>
    </Field>
    <PortraitNote>USD / 价格路径示意，非逐笔行情；关键价位据项目信源快照</PortraitNote>
  </PortraitStage>;
};

const rain = Array.from({length: 26}, (_, index) => ({
  x: hash(index + 120) * 1080,
  speed: 7 + hash(index + 170) * 10,
  offset: hash(index + 220) * 1300,
  length: 80 + hash(index + 270) * 210,
}));

export const PortraitLiquidation: React.FC = () => {
  const frame = useCurrentFrame();
  const total = mix(0, 17.9, ramp(frame, 25, 48, Easing.out(Easing.quad)));
  const share = 90 * ramp(frame, 80, 35, Easing.out(Easing.poly(4)));
  return <PortraitStage>
    <AbsoluteFill style={{opacity: .32 * ramp(frame, 0, 22), maskImage: 'linear-gradient(transparent 20%, #000 48%, #000 62%, transparent 76%)'}}>
      {rain.map((drop, index) => <div key={index} style={{position: 'absolute', left: drop.x, top: 230 + (frame * drop.speed + drop.offset) % 1300, height: drop.length, width: 2, background: 'linear-gradient(transparent, #FB7185)'}}/>)}
    </AbsoluteFill>
    <PortraitHeading kicker="LIQUIDATIONS / 24H" title={<>数字背后，<br/>是连锁反应</>}/>
    <Field top={639}>
      <Stat value={total.toFixed(1)} label="亿美元 / 全网爆仓金额" accent={C.red} size={204} start={12}/>
      <div style={{height: 1, background: C.line, margin: '24px 0 19px'}}/>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24}}>
        <Stat value="20万+" label="爆仓人数" size={82} start={32}/>
        <Stat value={`${Math.round(share)}%`} label="多单占比" size={82} start={70} accent={C.red}/>
      </div>
      <div style={{marginTop: 26, height: 13, borderRadius: 8, background: C.line, overflow: 'hidden', opacity: ramp(frame, 72, 14)}}>
        <div style={{width: `${share}%`, height: '100%', borderRadius: 8, background: 'linear-gradient(90deg, #AE4058, #FB7185)'}}/>
      </div>
    </Field>
    <PortraitNote>九成爆仓来自看涨头寸，杠杆让方向性风险集中释放</PortraitNote>
  </PortraitStage>;
};

export const PortraitMacro: React.FC = () => <PortraitStage>
  <PortraitHeading kicker="03 / MACRO PRESSURE" title="钱，正在变贵" sub="通胀与利率预期，先压低风险偏好"/>
  <Field top={610} style={{height: 347}}>
    <Photo file="federal-reserve-eccles.jpg" x={0} y={0} w={CONTENT_WIDTH} h={347} duration={shot('macro').duration} caption="美国联邦储备委员会 / 华盛顿" credit="政府资料图片 / Public Domain" position="50% 57%" start={4}/>
    <Photo file="kevin-warsh-fed-chair.jpg" x={564} y={65} w={206} h={198} duration={shot('macro').duration} position="50% 22%" start={30}/>
    <Rise start={45} style={{position: 'absolute', left: 578, top: 220, width: 176, textAlign: 'center', fontSize: 24, textShadow: '0 1px 9px #050814'}}>Kevin Warsh</Rise>
  </Field>
  <Field top={1000} style={{display: 'grid', gridTemplateColumns: '1fr 1.05fr 1.13fr', gap: 19}}>
    <Stat value="3.8%" label="10 月 PCE 通胀同比" size={78} start={15}/>
    <Stat value="＞92%" label="市场押注加息的概率" accent={C.red} size={74} start={54}/>
    <Stat value="≈5%" label="10 年期美债收益率" accent={C.gold} size={76} start={106}/>
  </Field>
  <PortraitNote>数值为项目文案对应的市场快照；加息预期不等于最终决议</PortraitNote>
</PortraitStage>;

export const PortraitEtf: React.FC = () => {
  const frame = useCurrentFrame();
  const bars = Array.from({length: 10}, (_, i) => ({
    x: 25 + i * 77, height: 43 + (i + 1) * 19, progress: ramp(frame, 30 + i * 7, 22, Easing.out(Easing.poly(4))),
  }));
  return <PortraitStage>
    <PortraitHeading kicker="FUND FLOWS / 现货比特币 ETF" title="买方，也在退场"/>
    <Field top={548} style={{display: 'grid', gridTemplateColumns: '1.08fr 1fr', gap: 24}}>
      <Stat value="−42亿" label="美元 / 10 个交易日累计净流出" size={111} accent={C.red} start={8}/>
      <div style={{alignSelf: 'end'}}>
        <Stat value="约 40%" label="与对冲基金套利平仓有关" size={62} accent={C.gold} start={voiceOffset('etf', 1)}/>
      </div>
    </Field>
    <Field top={795}>
      <Card style={{padding: '22px 0 16px'}}>
        <Rise start={7} style={{fontSize: 31, color: C.muted, padding: '0 24px 14px'}}>累计流出方向示意</Rise>
        <svg width="100%" height={318} viewBox="0 0 796 318">
          <defs><linearGradient id="portrait-etf-bar" x2="0" y2="1"><stop stopColor={C.red} stopOpacity=".22"/><stop offset="1" stopColor={C.red}/></linearGradient></defs>
          <line x1={18} x2={18 + 752 * ramp(frame, 4, 26)} y1={17} y2={17} stroke={C.line}/>
          {bars.map(({x, height, progress}, i) => <g key={i}>
            <rect x={x} y={18} width={48} height={height * progress} rx={4} fill="url(#portrait-etf-bar)" opacity={.54 + .05 * i}/>
            <text x={x + 24} y={284} fill={C.muted} fontSize={29} textAnchor="middle" opacity={progress}>{i + 1}</text>
          </g>)}
          <polyline points={bars.map(bar => `${bar.x + 24},${18 + bar.height}`).join(' ')} fill="none" stroke={C.gold} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(frame, 44, 74, Easing.inOut(Easing.quad))}/>
        </svg>
      </Card>
    </Field>
    <PortraitNote>10 个交易日 / 累计规模示意，不代表各日实际净流出金额</PortraitNote>
  </PortraitStage>;
};

export const PortraitLeverage: React.FC = () => {
  const frame = useCurrentFrame();
  const action = frame - 32;
  const frozen = action >= 45 && action < 112;
  const draw = clamp((action < 112 ? Math.min(action, 45) : mix(45, 75, ramp(action, 112, 22))) / 75);
  const fade = 1 - ramp(frame, 166, 18);
  const highlight = ramp(action, 54, 10) * (1 - ramp(action, 104, 8));
  const participants = ['价格下跌', '系统强平', '卖盘增加'];
  const active = frame >= 250 ? Math.floor((frame - 250) / 14) % participants.length : -1;
  return <PortraitStage>
    <PortraitHeading kicker="04 / LEVERAGE CASCADE" title={<>破位之后，<br/>杠杆接管行情</>}/>
    {fade > 0 && <Field top={666} style={{opacity: fade}}>
      <Card accent={frozen ? C.gold : undefined} style={{padding: '25px 24px 16px'}}>
        <Interactive.Div name="行情状态" style={{fontSize: 29, color: frozen ? C.gold : C.muted}}>{frozen ? 'Ⅱ PAUSED / 划重点' : '▶ PRICE / 破位过程示意'}</Interactive.Div>
        <svg width="100%" height={300} viewBox="0 0 742 300">
          <defs><GlowDef id="portrait-leverage-line" std={5}/></defs>
          <line x1={0} x2={742} y1={147} y2={147} stroke={C.muted} strokeOpacity=".65" strokeDasharray="5 8"/>
          <text x={2} y={181} fontSize={27} fill={C.muted}>54,000 / 关键支撑</text>
          <path d="M2 42L88 62L168 55L242 94L320 83L402 139L486 182L575 213L668 245L737 270" fill="none" stroke={C.red} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} filter="url(#portrait-leverage-line)"/>
          <path d="M343 135C343 85 525 87 525 139C525 191 343 189 343 135Z" fill="none" stroke={C.gold} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(action, 54, 10)} opacity={highlight}/>
          <text x={512} y={76} fontSize={32} fill={C.gold} opacity={highlight}>触发强制平仓</text>
        </svg>
      </Card>
    </Field>}
    {frame >= 166 && <Field top={665}>
      <Rise start={166} dist={12} style={{fontSize: 30, color: C.muted}}>反馈回路 / 每一轮卖出都可能触发下一轮</Rise>
      <div style={{marginTop: 17, width: 634}}>
        {participants.map((label, i) => <React.Fragment key={label}>
          <Rise start={178 + i * 18} dist={16}>
            <Card accent={i === active ? C.red : undefined} style={{padding: '9px 22px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 35, fontWeight: 670}}>
              <Mono color={i === active ? C.red : C.muted}>0{i + 1}</Mono>{label}
            </Card>
          </Rise>
          {i < 2 && <Rise start={198 + i * 18} dist={3} style={{paddingLeft: 44, color: C.red, fontSize: 25}}>↓</Rise>}
        </React.Fragment>)}
      </div>
      <svg width={130} height={300} viewBox="0 0 130 300" style={{position: 'absolute', left: 625, top: 37}}>
        <path d="M8 257C135 257 138 27 6 27m17 11L6 27l17 -10" fill="none" stroke={C.red} strokeWidth={3} strokeDasharray="9 9" strokeDashoffset={-frame * 1.5} opacity={ramp(frame, 236, 12)}/>
      </svg>
      <Rise start={236} style={{marginTop: 18, color: C.red, fontSize: 31}}>更低的价格，再触发下一轮强平</Rise>
    </Field>}
    <Field top={1111}>
      <Rise start={148} style={{fontSize: 34, padding: '13px 18px', borderLeft: '3px solid #FB7185', background: 'linear-gradient(90deg,#FB71851C,transparent)'}}>
        1 小时爆仓 <strong style={{fontSize: 54, color: C.red}}>9.44亿</strong> 美元
      </Rise>
    </Field>
  </PortraitStage>;
};
