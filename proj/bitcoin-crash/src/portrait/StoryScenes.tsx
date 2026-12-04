import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, GlowDef, Mask, Photo, Rise, mix, ramp, type} from '../visuals';
import {shot, voiceOffset} from '../timeline';
import {Card, CONTENT_WIDTH, Field, Mono, PortraitHeading, PortraitNote, PortraitStage} from './layout';

export const PortraitQuantum: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = voiceOffset('quantum', 1) - 10;
  const swap = ramp(frame, cut, 24, Easing.bezier(.7, 0, .2, 1));
  const duration = shot('quantum').duration;
  return <PortraitStage accent={C.blue}>
    <PortraitHeading kicker="01 / 直接导火索" title={<>安全警报先于答案<br/><span style={{color: C.blue}}>抵达市场</span></>} accent={C.blue}/>
    <Field top={654} style={{height: 432}}>
      <Photo file="quantum-computer.png" x={0} y={0} w={CONTENT_WIDTH} h={432} duration={duration} caption="IBM Quantum System One" credit="IBM 官方资料图"/>
      {frame >= cut && <div style={{position: 'absolute', inset: 0, clipPath: `inset(${(1 - swap) * 100}% 0 0 round 14px)`}}>
        <Photo file="nsa-headquarters.jpg" x={0} y={0} w={CONTENT_WIDTH} h={432} duration={duration} start={-200} caption="美国国家安全局（NSA）" credit="美国政府作品 / Public Domain"/>
      </div>}
      {frame >= cut && swap < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: (1 - swap) * 432, height: 3, background: C.blue, boxShadow: '0 0 20px #38BDF8', opacity: 1 - ramp(swap, .86, .14)}}/>}
    </Field>
    <Field top={1122} style={{fontSize: 39, fontWeight: 690}}>
      {frame < cut + 13 && <div style={{position: 'absolute', width: '100%', opacity: ramp(frame, 22, 17) * (1 - ramp(frame, cut, 12))}}>
        AI × 后量子格密码研究<div style={{marginTop: 10, color: C.muted, fontSize: 32, fontWeight: 500}}>理论算法发现，引发安全担忧</div>
      </div>}
      {frame >= cut && <Rise start={cut + 8} dist={16}>
        政府机构催促加速迁移<div style={{marginTop: 10, color: C.muted, fontSize: 32, fontWeight: 500}}>政策信号，让风险走入公众视野</div>
      </Rise>}
    </Field>
    <PortraitNote top={1275}>技术研究与现实攻击能力，需要分开判断</PortraitNote>
  </PortraitStage>;
};

const signals = [
  {label: '研究信号', text: 'AI × 密码学研究'},
  {label: '机构信号', text: '加速向抗量子加密迁移'},
  {label: '情绪扩散', text: '科技公司联合表态'},
];

export const PortraitWarning: React.FC = () => {
  const frame = useCurrentFrame();
  const hits = [51, 75, 95];
  const scan = ramp(frame, 34, 69, Easing.linear);
  return <PortraitStage accent={C.blue}>
    <PortraitHeading kicker="SIGNALS / 信息如何传导" title="警告，接连传来" accent={C.blue}/>
    <Field top={585} style={{height: 576}}>
      <Photo file="matthew-prince-cloudflare.jpg" x={0} y={0} w={346} h={576} duration={shot('warning').duration} caption="Matthew Prince" credit="资料图片：Forbes" position="50% 38%" start={4}/>
      <Card accent={C.blue} style={{position: 'absolute', left: 370, right: 0, top: 0, height: 576, overflow: 'hidden', padding: '20px 20px 0'}}>
        <Rise start={10} dist={6} style={{fontSize: 29, padding: '13px 0 24px'}}><Mono color={C.blue}>SIGNALS {hits.filter(hit => frame >= hit).length} / 3</Mono></Rise>
        {signals.map(({label, text}, i) => {
          const focus = ramp(frame, hits[i], 10);
          return <Rise key={label} start={6 + i * 5} dist={8} style={{
            display: 'grid', alignContent: 'center', gap: 7, minHeight: 150, padding: '0 7px',
            borderTop: '1px solid #27334A', background: `linear-gradient(90deg, rgba(56,189,248,${focus * .13}), transparent 85%)`,
          }}>
            <div style={{fontSize: 24}}><Mono color={C.blue}>0{i + 1} </Mono><span style={{color: C.blue, opacity: focus}}>{label}</span></div>
            <span style={{fontSize: 33, fontWeight: 640}}>{text}</span>
          </Rise>;
        })}
        {frame >= 34 && frame < 110 && <div style={{position: 'absolute', left: 0, right: 0, top: 93 + scan * 450, height: 2, background: C.blue, boxShadow: '0 0 20px #38BDF8', opacity: 1 - ramp(frame, 100, 10)}}/>}
      </Card>
    </Field>
    <PortraitNote top={1230}>信息传导示意 / 警告的传播速度，快于公众理解的速度</PortraitNote>
  </PortraitStage>;
};

export const PortraitClarify: React.FC = () => {
  const frame = useCurrentFrame();
  const slash = ramp(frame, 42, 9);
  return <PortraitStage accent={C.blue}>
    <AbsoluteFill style={{maskImage: 'linear-gradient(transparent 18%, #000 38%, #000 55%, transparent 70%)', opacity: .15, overflow: 'hidden'}}>
      <Img src={staticFile('images/quantum-computer.png')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)', scale: mix(1.05, 1.13, ramp(frame, 0, 110))}}/>
    </AbsoluteFill>
    <PortraitHeading kicker="先分清这件事" title="安全警报" accent={C.blue} size={100}/>
    <Field top={557}>
      <svg width={188} height={159} viewBox="0 0 188 159">
        <defs><GlowDef id="portrait-neq" std={6}/></defs>
        <g stroke={C.blue} strokeWidth={11} strokeLinecap="round" filter="url(#portrait-neq)">
          {frame >= 28 && <line x1={21} y1={56} x2={21 + 132 * ramp(frame, 28, 10)} y2={56}/>}
          {frame >= 32 && <line x1={21} y1={99} x2={21 + 132 * ramp(frame, 32, 10)} y2={99}/>}
          {frame >= 42 && <line x1={119} y1={16} x2={mix(119, 48, slash)} y2={mix(16, 143, slash)}/>}
        </g>
      </svg>
      <Mask start={47} style={{...type(90, 770)}}>加密算法<br/>已被攻破</Mask>
    </Field>
    <Field top={986}>
      <Rise start={65} style={{borderTop: '1px solid #38BDF85C', paddingTop: 22, fontSize: 36, lineHeight: 1.48}}>
        官方未认定存在<span style={{color: C.blue}}>迫在眉睫的现实威胁</span><br/>
        <span style={{fontSize: 33, color: C.muted}}>市场恐慌来自未知风险，以及去中心化网络升级的难度</span>
      </Rise>
      <Rise start={80} dist={14} style={{display: 'flex', gap: 14, marginTop: 23, fontSize: 28}}>
        <Card accent={C.blue} style={{padding: '6px 12px'}}>理论发现</Card>
        <Card style={{padding: '6px 12px'}}>现实攻击能力</Card>
      </Rise>
      <Rise start={92} dist={10} style={{marginTop: 16, color: C.muted, fontSize: 30}}>两者之间，不能直接画等号</Rise>
    </Field>
  </PortraitStage>;
};

const milestones = [
  {year: '2009', era: 'Satoshi Era', label: '早期挖矿', from: 45},
  {year: '2010', era: 'Satoshi Era', label: '长期沉睡', from: 84},
  {year: '2026', era: '近 17 年后', label: '地址转移', from: 137},
];

export const PortraitHistory: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = frame < 84 ? ramp(frame, 40, 44, Easing.inOut(Easing.quad)) * .5 : .5 + ramp(frame, 84, 60, Easing.inOut(Easing.quad)) * .5;
  return <PortraitStage accent={C.gold}>
    <PortraitHeading kicker="02 / 情绪催化剂" title="沉睡的钱包，醒了" accent={C.gold}/>
    <Field top={582} style={{height: 566}}>
      <Photo file="satoshi-nakamoto-statue.jpg" x={0} y={0} w={402} h={566} duration={shot('history').duration} caption="中本聪雕像 / 布达佩斯" credit="Fekist / CC BY-SA 4.0" position="50% 39%" start={4}/>
      <div style={{position: 'absolute', width: 2, left: 441, top: 89, height: 388, background: C.line}}>
        <div style={{height: `${progress * 100}%`, width: 3, background: C.gold, boxShadow: '0 0 11px #FBBF2499'}}/>
      </div>
      {milestones.map(({year, era, label, from}, i) => <Rise key={year} start={from} dist={15} style={{position: 'absolute', left: 433, right: 0, top: 15 + i * 194, display: 'grid', gridTemplateColumns: '18px 1fr', alignItems: 'center', gap: 23}}>
        <div style={{width: 18, height: 18, borderRadius: 20, background: i === 2 ? C.gold : C.muted, boxShadow: '0 0 16px #FBBF2455'}}/>
        <Card accent={i === 2 ? C.gold : undefined} style={{padding: '13px 18px'}}>
          <div style={{fontSize: 36, fontWeight: 670}}><Mono color={i === 2 ? C.gold : C.ink}>{year}</Mono></div>
          <div style={{fontSize: 32, marginTop: 3}}>{label}</div>
          <div style={{fontSize: 24, color: C.muted, marginTop: 7}}>{era}</div>
        </Card>
      </Rise>)}
    </Field>
    <PortraitNote>早期矿工钱包发生转移，时间反差放大了市场关注</PortraitNote>
  </PortraitStage>;
};

export const PortraitWallet: React.FC = () => {
  const frame = useCurrentFrame();
  const start = voiceOffset('wallet') + 36;
  const travel = ramp(frame, start, 22);
  const landing = frame >= start + 22;
  return <PortraitStage accent={C.gold}>
    <PortraitHeading kicker="ON-CHAIN / 链上动作" title={<>钱包搬家<br/>≠ 交易所抛售</>} sub="资金去了哪里，比“钱包醒了”更重要" accent={C.gold}/>
    <Field top={735}>
      <Rise start={10} style={{width: 438}}>
        <Card accent={C.gold} style={{padding: '16px 25px'}}>
          <div style={{fontSize: 26, color: C.muted}}>FROM / 老地址</div>
          <div style={{fontSize: 54, fontWeight: 700, margin: '2px 0'}}><Mono color={C.gold}>P2PK</Mono></div>
          <div style={{fontSize: 31}}>公钥已暴露</div>
        </Card>
      </Rise>
    </Field>
    <Field top={913}>
      <svg width={CONTENT_WIDTH} height={115} viewBox="0 0 796 115" style={{position: 'absolute', top: -6, overflow: 'visible'}}>
        <defs><GlowDef id="portrait-wallet-path" std={5}/></defs>
        <path d="M211 0C244 78 532 4 576 111" fill="none" stroke={C.blue} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - travel} filter="url(#portrait-wallet-path)"/>
        {landing && <circle cx={576} cy={111} r={7 + 26 * ramp(frame, start + 22, 18)} fill="none" stroke={C.blue} strokeWidth={2} opacity={1 - ramp(frame, start + 22, 18)}/>}
      </svg>
      <Rise start={start + 34} style={{position: 'absolute', top: 59, left: 0, fontSize: 31, color: C.blue}}>地址安全迁移</Rise>
    </Field>
    <Field top={1018} style={{display: 'flex', justifyContent: 'flex-end'}}>
      <Rise start={16} style={{width: 438}}>
        <Card accent={landing ? C.blue : undefined} style={{padding: '16px 25px'}}>
          <div style={{fontSize: 26, color: C.muted}}>TO / 新地址</div>
          <div style={{fontSize: 54, fontWeight: 700, margin: '2px 0'}}><Mono color={C.blue}>bc1q...</Mono></div>
          <div style={{fontSize: 31}}>隐藏公钥</div>
        </Card>
      </Rise>
    </Field>
    <Field top={1220}><Rise start={voiceOffset('wallet', 1)} dist={8} style={{fontSize: 35}}>交易所：<span style={{color: C.blue, fontWeight: 650}}>未见资金流入</span></Rise></Field>
    <PortraitNote top={1278}>转移本身不等于卖出，市场情绪却可能先行反应</PortraitNote>
  </PortraitStage>;
};

const sources = [
  {label: '量子恐慌', color: C.blue},
  {label: '钱包迁移', color: C.gold},
  {label: '宏观与资金压力', color: C.muted},
  {label: '高杠杆', color: C.red},
];

export const PortraitConclusion: React.FC = () => {
  const frame = useCurrentFrame();
  const end = voiceOffset('conclusion', 1);
  const t = (frame - 20) / (end - 20);
  const merge = ramp(t, .34, .4, Easing.inOut(Easing.cubic));
  const pulse = ramp(t, .74, .18);
  return <PortraitStage>
    <PortraitHeading kicker="THE CHAIN REACTION / 回到核心" title={<>四股力量，<br/>汇成一场踩踏</>}/>
    <Field top={653} style={{height: 526}}>
      <svg width={CONTENT_WIDTH} height={526} viewBox="0 0 796 526" style={{position: 'absolute', inset: 0}}>
        {sources.map(({label, color}, i) => {
          const x = i % 2 === 0 ? 190 : 606;
          const y = i < 2 ? 54 : 163;
          return <path key={label} d={`M${x} ${y} Q${x} ${y + 177} 398 376`} fill="none" stroke={color} strokeWidth={3} strokeOpacity={.7 * (1 - ramp(t, .74, .19))} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(t, .04 + i * .045, .3)}/>;
        })}
      </svg>
      {sources.map(({label, color}, i) => {
        const p = ramp(t, .01 + i * .036, .14);
        return <div key={label} style={{
          position: 'absolute', left: mix(i % 2 === 0 ? 190 : 606, 398, merge) - 177,
          top: mix(i < 2 ? 17 : 126, 339, merge), width: 354,
          opacity: p * (1 - ramp(merge, .7, .3)), scale: mix(.86, 1, p) * (1 - merge * .7),
        }}><Card accent={color} style={{padding: '13px 8px', textAlign: 'center', fontSize: 34, fontWeight: 650}}>{label}</Card></div>;
      })}
      {[0, 1, 2].map((i) => {
        const phase = ((Math.max(0, frame - 109) + i * 18) % 54) / 54;
        return <div key={i} style={{
          position: 'absolute', left: 282, top: 260, width: 232, height: 232,
          borderRadius: '50%', border: '1px solid #FB7185', boxSizing: 'border-box',
          scale: 1 + phase * .9, opacity: pulse * (1 - phase) * .6,
        }}/>;
      })}
      <div style={{
        position: 'absolute', left: 282, top: 260, width: 232, height: 232, borderRadius: '50%',
        border: '2px solid #FB71859A', background: 'radial-gradient(circle at 50% 40%,#34182C,#10192B 77%)',
        boxShadow: `0 0 ${40 + 39 * pulse}px #FB718568, inset 0 0 28px #FB718527`,
        display: 'grid', placeItems: 'center', color: C.red, fontSize: 67, fontWeight: 780,
        scale: mix(.7, 1, ramp(t, .16, .13)) + .10 * ramp(t, .7, .07) * (1 - ramp(t, .77, .09)),
        opacity: ramp(t, .16, .15),
      }}>踩踏</div>
    </Field>
    <Field top={1169}>
      <Rise start={end} style={{fontSize: 40, textAlign: 'center', lineHeight: 1.5}}>
        分清<span style={{color: C.blue, fontWeight: 680}}>消息、事实与情绪</span><br/>
        <span style={{fontSize: 33, color: C.muted}}>看懂价格背后的连锁反应</span>
      </Rise>
    </Field>
  </PortraitStage>;
};

export const PortraitCredits: React.FC = () => <PortraitStage accent={C.blue}>
  <PortraitHeading kicker="SOURCES & VISUAL CREDITS" title="资料来源与图片署名" size={68} accent={C.blue}/>
  <Field top={548}>
    <Rise start={14} style={{fontSize: 31, lineHeight: 1.45, color: C.muted}}>
      <Card style={{padding: '19px 24px'}}>
        <strong style={{color: C.ink, fontSize: 35}}>行情与事件资料</strong><br/>
        Decrypt · Reuters · 财联社 · The Block<br/>
        NSA · CISA · Anthropic · 项目 SOURCES.md
        <div style={{marginTop: 15}}><strong style={{color: C.ink, fontSize: 35}}>图表口径</strong><br/>行情路径、资金流向均为叙事示意</div>
      </Card>
    </Rise>
    <Rise start={20} style={{fontSize: 31, lineHeight: 1.45, color: C.muted, marginTop: 20}}>
      <Card style={{padding: '19px 24px'}}>
        <strong style={{color: C.ink, fontSize: 35}}>图片与声音</strong><br/>
        Bitcoin：QuoteCatalog / CC BY 2.0<br/>
        中本聪雕像：Fekist / CC BY-SA 4.0<br/>
        量子计算机：IBM 官方资料图<br/>
        NSA / 美联储 / 肖像：政府资料图片<br/>
        Matthew Prince：Forbes 资料图<br/>
        音效：Qvantor / Freesound CC0<br/>
        背景音乐：本项目原创氛围音轨
      </Card>
    </Rise>
  </Field>
</PortraitStage>;
