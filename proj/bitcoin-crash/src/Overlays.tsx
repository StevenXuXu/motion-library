import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {C,FONT,MONO,clamp,mix,ramp,expo} from './visuals';
import {TOTAL,SHOTS,CAPTIONS} from './timeline';
export const FrameOverlay:React.FC=()=>{const f=useCurrentFrame();const current=SHOTS.find(s=>f>=s.from&&f<s.from+s.duration)??SHOTS[0];const local=f-current.from;const chap=ramp(local,4,16);const live=.55+.45*Math.cos(f/9);const intro=ramp(f,6,24);return <AbsoluteFill style={{pointerEvents:'none',fontFamily:FONT,color:C.ink}}>
 <div style={{position:'absolute',top:56,left:96,right:96,display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:24,letterSpacing:2,opacity:intro}}>
  <div style={{display:'flex',alignItems:'center',gap:15}}><span style={{fontFamily:MONO,color:C.gold,fontSize:32,textShadow:`0 0 14px ${C.gold}99`}}>₿</span><span>市场深度拆解</span><span style={{color:C.muted,fontFamily:MONO,fontSize:20}}> / BTC</span>
   <span style={{marginLeft:14,display:'flex',alignItems:'center',gap:8,padding:'4px 12px',borderRadius:999,border:`1px solid ${C.red}55`,background:`${C.red}14`,fontFamily:MONO,fontSize:16,color:C.red,letterSpacing:2}}><span style={{width:7,height:7,borderRadius:7,background:C.red,opacity:live,boxShadow:`0 0 ${8*live}px ${C.red}`}}/>ANALYSIS</span></div>
  <span style={{color:C.muted,fontSize:22,opacity:chap,translate:`${(1-chap)*16}px 0px`}}>{current.chapter}</span></div>
 <div style={{position:'absolute',left:96,right:96,top:115,height:1,background:'linear-gradient(90deg,#ffffff26,#ffffff10 60%,transparent)',transformOrigin:'0 0',scale:`${intro} 1`}}/>
 <div style={{position:'absolute',bottom:0,left:0,right:0,height:4,background:'#0E1626'}}>
  <div style={{height:'100%',width:`${100*clamp(f/(TOTAL-1))}%`,background:`linear-gradient(90deg,${C.red}AA,${C.red})`,boxShadow:`0 0 12px ${C.red}`}}/>
  {SHOTS.slice(1).map(s=><div key={s.id} style={{position:'absolute',left:`${100*s.from/TOTAL}%`,top:0,width:2,height:4,background:f>=s.from?'#05081488':'#ffffff22'}}/>)}
 </div>
 </AbsoluteFill>};
export const CaptionUnit:React.FC<{text?:string;duration?:number;color?:string;fontSize?:number}>=({text='',duration=90,color=C.ink,fontSize=62})=>{const f=useCurrentFrame();const p=clamp(f/Math.max(1,duration-1));const a=ramp(f,0,7);const q=ramp(f,0,10,expo);return <div style={{position:'absolute',left:128,right:128,top:914,height:120,display:'flex',justifyContent:'center',alignItems:'center',fontFamily:FONT,fontSize,fontWeight:560,lineHeight:1.18,letterSpacing:.4,color,textAlign:'center'}}><div style={{padding:'14px 36px 19px',background:'linear-gradient(180deg,rgba(10,16,30,.86),rgba(3,7,15,.92))',backdropFilter:'blur(14px)',borderRadius:12,border:'1px solid #ffffff17',boxShadow:'0 18px 40px -16px #000000F0, inset 0 1px 0 #ffffff12',position:'relative',whiteSpace:'nowrap',maxWidth:1664,overflow:'hidden'}}><div style={{opacity:a,translate:`0px ${(1-q)*10}px`,textShadow:'0 2px 10px #000'}}>{text}</div><div style={{position:'absolute',left:0,bottom:0,height:2,width:`${p*100}%`,background:`linear-gradient(90deg,${C.blue}00,${C.blue})`,opacity:.8}}/></div></div>};
// Chapter cut: diagonal dark wipe with a glowing accent leading edge.
export const TransitionUnit:React.FC<{duration?:number}>=({duration=18})=>{const f=useCurrentFrame();const p=ramp(f,0,duration,Easing_in_out);const a=mix(-15,115,p),b=mix(-25,105,p);return <AbsoluteFill style={{pointerEvents:'none'}}>
 <AbsoluteFill style={{background:C.bg,clipPath:`polygon(${a}% 0,115% 0,115% 100%,${b}% 100%)`}}/>
 <AbsoluteFill style={{background:`linear-gradient(90deg,${C.red},${C.gold})`,opacity:.9*(1-p*.4),clipPath:`polygon(${a-1.6}% 0,${a}% 0,${b}% 100%,${b-1.6}% 100%)`,filter:`drop-shadow(0 0 18px ${C.red})`}}/>
 <AbsoluteFill style={{background:`${C.red}`,opacity:.18*(1-p),clipPath:`polygon(${a-7}% 0,${a-1.6}% 0,${b-1.6}% 100%,${b-7}% 100%)`}}/>
 </AbsoluteFill>};
const Easing_in_out=(x:number)=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const TRANSITIONS=SHOTS.slice(1).map(s=>({id:`cut-${s.id}`,from:s.from,duration:8}));
export const CAPTION_UNITS=CAPTIONS.map((c,i)=>({id:`caption-${i}`,from:Math.round(c.startMs*30/1000),duration:Math.round((c.endMs-c.startMs)*30/1000),text:c.text}));

export const EndFade:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:C.bg,opacity:ramp(f,0,23),pointerEvents:'none'}}/>};
export const END_FADE={id:'end-fade',from:TOTAL-24,duration:24};
