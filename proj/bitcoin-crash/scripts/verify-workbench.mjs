import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {mkdirSync,cpSync,rmSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('..',import.meta.url));
const repo=path.resolve(root,'../..');
const browserExecutable=execFileSync(process.execPath,[path.join(repo,'scripts/ensure-browser.mjs')],{cwd:repo,encoding:'utf8'}).trim();
const wb=path.join(repo,'.agents/skills/video-shotcraft/workbench');
const out=path.join(root,'out/qa/parity');mkdirSync(out,{recursive:true});
const pub=path.join(wb,'.render-public');rmSync(pub,{recursive:true,force:true});cpSync(path.join(wb,'public'),pub,{recursive:true,dereference:true,filter:s=>!s.endsWith('cardpreviews')});
const url=await bundle({entryPoint:path.join(wb,'src/remotion/index.ts'),publicDir:pub,webpackOverride:c=>({...c,resolve:{...c.resolve,symlinks:false,alias:{...c.resolve?.alias,'@proj':path.join(wb,'proj'),'@demos':path.join(wb,'demosrc')}}})});
const results=[];
for(const frame of [90,230,560,1010,1150,1730,2020]){
 const files=[];
 for(const id of ['ProjImported','ProjOriginal']){
  const composition=await selectComposition({serveUrl:url,id,inputProps:{},browserExecutable});
  const file=path.join(out,`${id}-${frame}.png`);
  await renderStill({serveUrl:url,composition,frame,output:file,imageFormat:'png',browserExecutable,chromiumOptions:{gl:'angle'}});files.push(file);
 }
 const raw=files.map(file=>execFileSync('ffmpeg',['-loglevel','error','-i',file,'-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{maxBuffer:20*1024*1024}));
 let bad=0,max=0;for(let i=0;i<raw[0].length;i+=3){let delta=0;for(let j=0;j<3;j++)delta=Math.max(delta,Math.abs(raw[0][i+j]-raw[1][i+j]));max=Math.max(max,delta);if(delta>2)bad++;}
 const fraction=bad/(1920*1080);results.push({frame,badPixels:bad,fraction,maxDelta:max,passed:fraction<.001});console.log(results.at(-1));
}
writeFileSync(path.join(out,'report.json'),JSON.stringify(results,null,2));if(results.some(x=>!x.passed))process.exitCode=1;
