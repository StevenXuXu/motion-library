import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, renameSync} from 'node:fs';

const target = 'public/soundtrack.m4a';
const source = process.argv[2] ?? '../addiction-gpt/assets/BV1h3411i7Qy.mp4';
if (process.argv[2] || !existsSync(target)) {
  mkdirSync('public', {recursive: true});
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-i',
      source,
      '-map',
      '0:a:0',
      '-c:a',
      'copy',
      '-map_metadata',
      '-1',
      '-movflags',
      '+faststart',
      target + '.tmp.m4a',
    ],
    {stdio: 'inherit'},
  );
  renameSync(target + '.tmp.m4a', target);
}
