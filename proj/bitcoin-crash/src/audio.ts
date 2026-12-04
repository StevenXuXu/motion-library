import {interpolate} from 'remotion';
import {TOTAL,VOICE,shot,voiceOffset} from './timeline';
// Source energy-peak corrections from downloaded-file measurements, 48 kHz.
// Measured output offset: 0 frames; three reliable 48 kHz probes yielded 0..2 samples.
// See out/qa/audio-sync.json (2026-12-03, Remotion 4.0.548 + AAC/48 kHz/MP4).
export const OUTPUT_AUDIO_OFFSET_F=0;
export const BGM_SRC='audio/bgm/fs-868504.mp3';
// Voice RMS is -21.4 dBFS; BGM RMS is -16.9 dBFS (peak -0.65 dBFS).
// Keep BGM clearly present under speech (0.28) and fuller during gaps/transitions (0.42), with fade in/out.
export const bgmVolume=(f:number)=>{
 const env=Math.min(
  interpolate(f,[0,24],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}),
  interpolate(f,[TOTAL-90,TOTAL],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}),
 );
 let duck=1;
 for(const v of VOICE){
  const start=v.from,end=v.from+v.duration;
  if(f>=start-6&&f<=end+10){
   const d=f<start
    ?interpolate(f,[start-6,start],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})
    :f<=end?0
    :interpolate(f,[end,end+10],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
   if(d<duck)duck=d;
  }
 }
 return env*(0.28+0.14*duck);
};
const sourcePeak:Record<string,number>={'swish':.035*30,'thud':.015*30};
const cue=(id:string,offset:number,kind:'swish'|'thud',volume:number)=>({label:`${id} / ${kind}`,target:shot(id).from+offset,from:Math.max(0,Math.round(shot(id).from+offset-sourcePeak[kind]-OUTPUT_AUDIO_OFFSET_F)),duration:kind==='swish'?8:18,src:`audio/sfx/fs-${kind==='swish'?'878248':'879272'}.mp3`,volume});
export const SFX=[cue('plunge',60,'thud',.36),cue('quantum',voiceOffset('quantum',1),'swish',.45),cue('warning',95,'swish',.40),cue('history',144,'thud',.25),cue('wallet',voiceOffset('wallet')+58,'swish',.45),cue('leverage',77,'thud',.33),cue('conclusion',Math.round(20+.74*(voiceOffset('conclusion',1)-20)),'thud',.25)];
