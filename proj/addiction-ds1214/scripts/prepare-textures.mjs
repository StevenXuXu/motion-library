// Generate the subtle paper-grain texture used as a global overlay.
// public/ is git-ignored, so regenerate it on demand with `npm run prepare:textures`.
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(here, '..');
const outDir = path.join(projectDir, 'public/textures');
mkdirSync(outDir, {recursive: true});
const outFile = path.join(outDir, 'grain.png');

execFileSync(
  'ffmpeg',
  [
    '-y',
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'color=c=0x808080:s=1024x1024,noise=alls=42:allf=t+u',
    '-frames:v',
    '1',
    outFile,
  ],
  {stdio: 'inherit'},
);
console.log('Wrote', outFile);
