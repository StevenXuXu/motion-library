// Extract the reference soundtrack from the provided reference clip into public/audio.
// The public/ directory is git-ignored, so this script rebuilds it on demand.
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(here, '..');
const repoRoot = path.resolve(projectDir, '../..');
const source = path.join(repoRoot, 'proj/addiction-gpt/assets/BV1h3411i7Qy.mp4');
const outDir = path.join(projectDir, 'public/audio');
mkdirSync(outDir, {recursive: true});
const outFile = path.join(outDir, 'soundtrack.wav');
execFileSync(
  'ffmpeg',
  [
    '-y',
    '-v',
    'error',
    '-i',
    source,
    '-vn',
    '-ac',
    '2',
    '-ar',
    '48000',
    '-c:a',
    'pcm_s16le',
    outFile,
  ],
  {stdio: 'inherit'},
);
console.log('Wrote', outFile);
