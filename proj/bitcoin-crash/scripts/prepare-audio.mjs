import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createTtsClient} from '../../../scripts/tts/index.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
const scenes=JSON.parse(fs.readFileSync(path.join(root,'src/data/script.json'),'utf8'));
const dir=path.join(root,'public/audio/voice');fs.mkdirSync(dir,{recursive:true});
const TEMPO=1.23;
const tts=createTtsClient();
const probe=p=>Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',p],{encoding:'utf8'}).trim());
const jobs=scenes.flatMap(s=>s.lines.map((line,i)=>({scene:s.id,line,i})));
let cursor=0;
async function worker(){
 while(cursor<jobs.length){
  const j=jobs[cursor++]; const rawHash=crypto.createHash('sha256').update(JSON.stringify([j.line.spoken,tts.config])).digest('hex').slice(0,12);
  const hash=crypto.createHash('sha256').update(JSON.stringify([rawHash,TEMPO])).digest('hex').slice(0,12);
  j.file=`${j.scene}-${j.i}-${hash}.wav`;const dest=path.join(dir,j.file);
  if(!fs.existsSync(dest)){
   const raw=path.join(dir,`${rawHash}.raw.wav`);
   if(!fs.existsSync(raw))await tts.synthesizeToFile(j.line.spoken,raw);
   execFileSync('ffmpeg',['-y','-i',raw,'-af',`silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,atempo=${TEMPO},loudnorm=I=-17:TP=-2:LRA=8`,'-ar','48000','-ac','1',dest],{stdio:'pipe'});
  }
  j.seconds=probe(dest);console.log(`${j.scene}/${j.i}: ${j.seconds.toFixed(2)}s`);
 }
}
await Promise.all([worker(),worker(),worker()]);
const fps=30;let global=0; const shots=[],voice=[],captions=[];
// Full action arcs remain; ordinary cards no longer add a blanket 1s hold.
const minimum={opening:120,plunge:152,liquidation:132,quantum:150,warning:126,clarify:123,history:176,wallet:148,macro:145,etf:144,leverage:290,conclusion:230};
const secondLineAt={plunge:96,leverage:173,conclusion:140};
for(const scene of scenes){
 const from=global;let local=9;
 for(const j of jobs.filter(x=>x.scene===scene.id)){
  if(j.i===1&&secondLineAt[scene.id])local=Math.max(local,secondLineAt[scene.id]);
  const frames=Math.ceil(j.seconds*fps);
  voice.push({from:from+local,duration:frames,src:`audio/voice/${j.file}`,volume:1});
  // All subtitles share the exact clock of the independently synthesized sentence.
  const parts=[j.line.text];
  let used=0; const count=parts.reduce((s,x)=>s+x.length,0);
  parts.forEach((text,i)=>{const d=i===parts.length-1?frames-used:Math.round(frames*text.length/count);captions.push({text,startMs:(from+local+used)*1000/fps,endMs:(from+local+used+d)*1000/fps,timestampMs:null,confidence:null});used+=d;});
  local+=frames+3;
 }
 const duration=Math.max(local+10,minimum[scene.id]);
 shots.push({id:scene.id,chapter:scene.chapter,title:scene.title,from,duration});global+=duration;
}
shots.push({id:'credits',chapter:'资料与素材',title:'来源与图片署名',from:global,duration:120});global+=120;
fs.writeFileSync(path.join(root,'src/data/timing.json'),JSON.stringify({fps,total:global,shots,voice,captions},null,2));
const stamp=ms=>{let n=Math.round(ms);const h=Math.floor(n/3600000);n%=3600000;const m=Math.floor(n/60000);n%=60000;const s=Math.floor(n/1000);const f=n%1000;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(f).padStart(3,'0')}`};
fs.writeFileSync(path.join(root,'out/bitcoin-crash.srt'),captions.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
console.log(`TOTAL ${global}f / ${(global/fps).toFixed(2)}s; ${captions.length} captions`);
