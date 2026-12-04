import {BitcoinCrash} from './BitcoinCrash';
import {SCENE_COMPONENTS} from './Scenes';
import {FrameOverlay,CaptionUnit,TransitionUnit,TRANSITIONS,CAPTION_UNITS,EndFade,END_FADE} from './Overlays';
import {SHOTS,TOTAL,VOICE} from './timeline';
import {BGM_SRC,SFX} from './audio';
import {C} from './visuals';
export const WORKBENCH={name:'比特币暴跌 · 1080p',fps:30,width:1920,height:1080,total:TOTAL,background:C.bg,
 shots:SHOTS.map(s=>({id:s.id,label:s.title,from:s.from,duration:s.duration,component:SCENE_COMPONENTS[s.id],props:{duration:s.duration},durationProp:'duration',schema:[...(['plunge','liquidation','warning','history','wallet','macro','etf','leverage','conclusion'].includes(s.id)?[{type:'text',key:'title',label:'标题'}]:[]),...(['opening','plunge','liquidation','etf','leverage','conclusion'].includes(s.id)?[{type:'color',key:'accent',label:'强调色',default:C.red}]:[])]})),
 captions:CAPTION_UNITS.map(c=>({id:c.id,label:c.text,from:c.from,duration:c.duration,component:CaptionUnit,props:{text:c.text,duration:c.duration,fontSize:62,color:C.ink},durationProp:'duration',cardId:'caption',schema:[{type:'textarea',key:'text',label:'字幕'},{type:'number',key:'fontSize',label:'字号',min:36,max:96},{type:'color',key:'color',label:'颜色'}]})),
 transitions:[...TRANSITIONS.map(t=>({...t,label:'章节暗场转场',component:TransitionUnit,props:{duration:t.duration},durationProp:'duration',cardId:'chapter-cut'})),{...END_FADE,label:'片尾淡出',component:EndFade}],
 overlays:[{id:'frame',label:'章节角标与进度',from:0,duration:TOTAL,component:FrameOverlay}],
 sfx:[...VOICE.map((v,i)=>({...v,label:`旁白 ${i+1}`})),...SFX],
 bgm:[{from:0,duration:TOTAL,src:BGM_SRC,volume:.32}],
 order:['transitions','captions','overlays'],original:BitcoinCrash};
