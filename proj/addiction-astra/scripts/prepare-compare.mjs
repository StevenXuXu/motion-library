import {execFileSync} from 'node:child_process';
import {copyFileSync, existsSync, linkSync, mkdirSync, rmSync, statSync} from 'node:fs';
import path from 'node:path';

execFileSync(process.execPath, ['scripts/audio.mjs'], {stdio: 'inherit'});

const compareDir = 'public/compare';
mkdirSync(compareDir, {recursive: true});

const sources = [
  ['original.mp4', '../addiction-gpt/assets/BV1h3411i7Qy.mp4'],
  ['astra.mp4', 'out/addiction-astra.mp4'],
  ['gpt.mp4', '../addiction-gpt/out/addiction-gpt.mp4'],
];

for (const [name, relSource] of sources) {
  const src = path.resolve(relSource);
  if (!existsSync(src)) {
    throw new Error(`Missing comparison source video: ${src}`);
  }
  const dest = path.join(compareDir, name);
  const srcStat = statSync(src);
  if (existsSync(dest)) {
    const destStat = statSync(dest);
    if (destStat.ino === srcStat.ino && destStat.dev === srcStat.dev) {
      continue;
    }
    rmSync(dest, {force: true});
  }
  try {
    linkSync(src, dest);
  } catch {
    copyFileSync(src, dest);
  }
}
