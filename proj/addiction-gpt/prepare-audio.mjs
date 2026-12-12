import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, renameSync, rmSync, statSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const project = dirname(fileURLToPath(import.meta.url));
const source = resolve(project, 'assets/BV1h3411i7Qy.mp4');
const audio = resolve(project, 'public/reference-audio.m4a');

if (!existsSync(source) || (existsSync(audio) && statSync(audio).mtimeMs >= statSync(source).mtimeMs)) {
  process.exit(0);
}

mkdirSync(dirname(audio), {recursive: true});
const temporaryAudio = resolve(dirname(audio), `.reference-audio-${process.pid}.m4a`);
try {
  const extraction = spawnSync('ffmpeg', [
    '-nostdin', '-v', 'error', '-i', source,
    '-map', '0:a:0', '-c:a', 'copy', '-movflags', '+faststart', temporaryAudio,
  ], {stdio: 'inherit'});
  if (extraction.error?.code === 'ENOENT') {
    console.warn('FFmpeg is unavailable. The composition can run without the reference soundtrack.');
  } else {
    if (extraction.error) throw extraction.error;
    if (extraction.status !== 0) throw new Error('Unable to extract the reference soundtrack.');
    renameSync(temporaryAudio, audio);
  }
} finally {
  rmSync(temporaryAudio, {force: true});
}
