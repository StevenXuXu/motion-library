import React from 'react';
import {AbsoluteFill, Easing, Sequence, useCurrentFrame} from 'remotion';
import {BitcoinCrashAudio, type BitcoinCrashProps} from '../BitcoinCrash';
import {CAPTION_UNITS, END_FADE, EndFade, TRANSITIONS} from '../Overlays';
import {SHOTS, TOTAL, shot} from '../timeline';
import {C, FONT, ramp} from '../visuals';
import {Field, Mono, PortraitCaption, SAFE_TOP} from './layout';
import {PortraitEtf, PortraitLeverage, PortraitLiquidation, PortraitMacro, PortraitOpening, PortraitPlunge} from './MarketScenes';
import {PortraitClarify, PortraitConclusion, PortraitCredits, PortraitHistory, PortraitQuantum, PortraitWallet, PortraitWarning} from './StoryScenes';

const PortraitHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const current = SHOTS.find(scene => frame >= scene.from && frame < scene.from + scene.duration) ?? SHOTS[0];
  return <Field top={SAFE_TOP} style={{fontFamily: FONT, opacity: ramp(frame, 6, 24)}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, paddingBottom: 14, color: C.ink, fontSize: 25}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        <span style={{fontSize: 31}}><Mono color={C.gold}>₿</Mono></span>
        市场深度拆解 <Mono>/ BTC</Mono>
        <span style={{marginLeft: 6, fontSize: 17, border: '1px solid #FB71854A', borderRadius: 12, padding: '3px 7px'}}><Mono color={C.red}>ANALYSIS</Mono></span>
      </div>
      <span style={{color: C.muted, opacity: ramp(frame - current.from, 4, 16)}}>{current.chapter}</span>
    </div>
    <div style={{position: 'relative', height: 2, background: C.line}}>
      <div style={{height: 2, width: `${100 * frame / (TOTAL - 1)}%`, background: C.red, boxShadow: '0 0 11px #FB718580'}}/>
      {SHOTS.slice(1).map(scene => <div key={scene.id} style={{position: 'absolute', left: `${100 * scene.from / TOTAL}%`, top: 0, width: 2, height: 2, background: C.bg}}/>)}
    </div>
  </Field>;
};

const PortraitTransition: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const edge = -12 + 127 * ramp(frame, 0, duration - 1, Easing.inOut(Easing.cubic));
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: C.bg, clipPath: `polygon(0 ${edge + 5}%,100% ${edge - 5}%,100% 115%,0 115%)`}}/>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #FBBF24, #FB7185)', opacity: .72, clipPath: `polygon(0 ${edge + 4.8}%,100% ${edge - 5.2}%,100% ${edge - 5}%,0 ${edge + 5}%)`}}/>
  </AbsoluteFill>;
};

export const BitcoinCrashPortrait: React.FC<BitcoinCrashProps> = ({bgm = true}) => <AbsoluteFill style={{background: C.bg}}>
  <Sequence name="开场 / 比特币" from={shot('opening').from} durationInFrames={shot('opening').duration}><PortraitOpening/></Sequence>
  <Sequence name="行情 / 价格破位" from={shot('plunge').from} durationInFrames={shot('plunge').duration}><PortraitPlunge/></Sequence>
  <Sequence name="数据 / 全网爆仓" from={shot('liquidation').from} durationInFrames={shot('liquidation').duration}><PortraitLiquidation/></Sequence>
  <Sequence name="原因一 / 后量子安全" from={shot('quantum').from} durationInFrames={shot('quantum').duration}><PortraitQuantum/></Sequence>
  <Sequence name="消息 / 恐慌扩散" from={shot('warning').from} durationInFrames={shot('warning').duration}><PortraitWarning/></Sequence>
  <Sequence name="澄清 / 未被攻破" from={shot('clarify').from} durationInFrames={shot('clarify').duration}><PortraitClarify/></Sequence>
  <Sequence name="原因二 / 远古钱包" from={shot('history').from} durationInFrames={shot('history').duration}><PortraitHistory/></Sequence>
  <Sequence name="机制 / 地址迁移" from={shot('wallet').from} durationInFrames={shot('wallet').duration}><PortraitWallet/></Sequence>
  <Sequence name="原因三 / 宏观压力" from={shot('macro').from} durationInFrames={shot('macro').duration}><PortraitMacro/></Sequence>
  <Sequence name="资金 / ETF流出" from={shot('etf').from} durationInFrames={shot('etf').duration}><PortraitEtf/></Sequence>
  <Sequence name="原因四 / 杠杆踩踏" from={shot('leverage').from} durationInFrames={shot('leverage').duration}><PortraitLeverage/></Sequence>
  <Sequence name="总结 / 因果汇聚" from={shot('conclusion').from} durationInFrames={shot('conclusion').duration}><PortraitConclusion/></Sequence>
  <Sequence name="资料 / 素材署名" from={shot('credits').from} durationInFrames={shot('credits').duration}><PortraitCredits/></Sequence>
  <PortraitHeader/>
  {CAPTION_UNITS.map(caption => <Sequence key={caption.id} name={caption.text} from={caption.from} durationInFrames={caption.duration}>
    <PortraitCaption text={caption.text} duration={caption.duration}/>
  </Sequence>)}
  {TRANSITIONS.map(transition => <Sequence key={transition.id} name="章节转场" from={transition.from} durationInFrames={transition.duration}>
    <PortraitTransition duration={transition.duration}/>
  </Sequence>)}
  <Sequence name="片尾淡出" from={END_FADE.from} durationInFrames={END_FADE.duration}><EndFade/></Sequence>
  <BitcoinCrashAudio bgm={bgm}/>
</AbsoluteFill>;
