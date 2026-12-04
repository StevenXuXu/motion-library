import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const out=fileURLToPath(new URL('../public/audio/ambient.wav',import.meta.url));
const timing=JSON.parse(fs.readFileSync(fileURLToPath(new URL('../src/data/timing.json',import.meta.url)),'utf8'));
const sr=48000,secs=timing.total/30,n=Math.ceil(sr*secs),data=Buffer.alloc(n*4);
// Original, beatless minor ambient bed. No third-party music samples.
for(let i=0;i<n;i++){const t=i/sr;const fade=Math.min(1,t/4,(secs-t)/5);const move=.72+.14*Math.sin(t*.19);let l=0,r=0;
 for(const [f,a] of [[98,.10],[146.832,.045],[233.082,.028],[293.665,.020]]){l+=a*Math.sin(2*Math.PI*f*t+.12*Math.sin(t*.13));r+=a*Math.sin(2*Math.PI*(f+.12)*t+.12*Math.sin(t*.11));}
 const air=.012*Math.sin(2*Math.PI*587.33*t)*(.5+.5*Math.sin(t*.33));
 data.writeInt16LE(Math.round((l*move+air)*fade*32767),i*4);data.writeInt16LE(Math.round((r*move+air)*fade*32767),i*4+2);
}
const h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(36+data.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(data.length,40);fs.writeFileSync(out,Buffer.concat([h,data]));console.log(`Original ambient: ${secs}s`);
