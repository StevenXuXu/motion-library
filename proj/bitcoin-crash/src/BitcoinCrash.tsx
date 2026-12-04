import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile} from 'remotion';
import {Opening,Plunge,Liquidation,Quantum,Warning,Clarify,History,Wallet,Macro,Etf,Leverage,Conclusion,Credits} from './Scenes';
import {FrameOverlay,CaptionUnit,TransitionUnit,TRANSITIONS,CAPTION_UNITS,EndFade,END_FADE} from './Overlays';
import {VOICE,shot} from './timeline';
import {BGM_SRC,SFX,bgmVolume} from './audio';
import {C} from './visuals';
export type BitcoinCrashProps={bgm?:boolean};
export const BitcoinCrashAudio: React.FC<BitcoinCrashProps> = ({bgm = true}) => <>
 {VOICE.map((v,i)=><Sequence key={i} name={`旁白 ${i+1}`} from={v.from} durationInFrames={v.duration}><Audio src={staticFile(v.src)} volume={v.volume}/></Sequence>)}
 {SFX.map((s,i)=><Sequence key={i} name={s.label} from={s.from} durationInFrames={s.duration}><Audio src={staticFile(s.src)} volume={s.volume}/></Sequence>)}
 {bgm&&<Audio src={staticFile(BGM_SRC)} volume={bgmVolume}/>}
</>;
export const BitcoinCrash:React.FC<BitcoinCrashProps>=({bgm=true})=><AbsoluteFill style={{background:C.bg}}>
 <Sequence name="开场 / 比特币" from={shot('opening').from} durationInFrames={shot('opening').duration}><Opening/></Sequence>
 <Sequence name="行情 / 价格破位" from={shot('plunge').from} durationInFrames={shot('plunge').duration}><Plunge/></Sequence>
 <Sequence name="数据 / 全网爆仓" from={shot('liquidation').from} durationInFrames={shot('liquidation').duration}><Liquidation/></Sequence>
 <Sequence name="原因一 / 后量子安全" from={shot('quantum').from} durationInFrames={shot('quantum').duration}><Quantum/></Sequence>
 <Sequence name="消息 / 恐慌扩散" from={shot('warning').from} durationInFrames={shot('warning').duration}><Warning/></Sequence>
 <Sequence name="澄清 / 未被攻破" from={shot('clarify').from} durationInFrames={shot('clarify').duration}><Clarify/></Sequence>
 <Sequence name="原因二 / 远古钱包" from={shot('history').from} durationInFrames={shot('history').duration}><History/></Sequence>
 <Sequence name="机制 / 地址迁移" from={shot('wallet').from} durationInFrames={shot('wallet').duration}><Wallet/></Sequence>
 <Sequence name="原因三 / 宏观压力" from={shot('macro').from} durationInFrames={shot('macro').duration}><Macro/></Sequence>
 <Sequence name="资金 / ETF流出" from={shot('etf').from} durationInFrames={shot('etf').duration}><Etf/></Sequence>
 <Sequence name="原因四 / 杠杆踩踏" from={shot('leverage').from} durationInFrames={shot('leverage').duration}><Leverage/></Sequence>
 <Sequence name="总结 / 因果汇聚" from={shot('conclusion').from} durationInFrames={shot('conclusion').duration}><Conclusion/></Sequence>
 <Sequence name="资料 / 素材署名" from={shot('credits').from} durationInFrames={shot('credits').duration}><Credits/></Sequence>
 <FrameOverlay/>
 {CAPTION_UNITS.map(c=><Sequence key={c.id} name={c.text} from={c.from} durationInFrames={c.duration}><CaptionUnit text={c.text} duration={c.duration}/></Sequence>)}
 {TRANSITIONS.map(t=><Sequence key={t.id} name="章节转场" from={t.from} durationInFrames={t.duration}><TransitionUnit duration={t.duration}/></Sequence>)}
 <Sequence name="片尾淡出" from={END_FADE.from} durationInFrames={END_FADE.duration}><EndFade/></Sequence>
 <BitcoinCrashAudio bgm={bgm}/>
 </AbsoluteFill>;
