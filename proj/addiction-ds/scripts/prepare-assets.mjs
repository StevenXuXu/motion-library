import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

/**
 * Restores the two runtime media files that are intentionally git-ignored:
 *   public/audio.mp3  — the reference soundtrack, kept for timing and sync.
 *   public/grain.png  — a tiny generated paper-grain texture.
 *
 * The audio is taken from the study reference that lives next to this project:
 *   proj/addiction-gpt/assets/BV1h3411i7Qy.mp4
 */
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(projectRoot, 'public');
mkdirSync(publicDir, {recursive: true});

const reference = path.resolve(projectRoot, '../addiction-gpt/assets/BV1h3411i7Qy.mp4');
const audio = path.join(publicDir, 'audio.mp3');
if (!existsSync(audio)) {
  if (!existsSync(reference)) {
    throw new Error(`Reference video not found at ${reference}`);
  }
  execFileSync(
    'ffmpeg',
    ['-hide_banner', '-loglevel', 'error', '-y', '-i', reference, '-vn', '-c:a', 'libmp3lame', '-q:a', '2', audio],
    {stdio: 'inherit'},
  );
  console.log('extracted soundtrack ->', audio);
} else {
  console.log('soundtrack already present ->', audio);
}

const grain = path.join(publicDir, 'grain.png');
if (!existsSync(grain)) {
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'lavfi',
      '-i',
      "nullsrc=s=512x512,geq=lum='128+random(1)*40'",
      '-frames:v',
      '1',
      grain,
    ],
    {stdio: 'inherit'},
  );
  console.log('generated grain ->', grain);
}
