import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {NARRATION, FPS} from '../src/timeline.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/audio');
const generation = {
  voice: 'Tingting',
  rate: '215',
  filter: 'loudnorm=I=-18:TP=-2:LRA=8',
  codec: 'aac',
  bitrate: '160k',
  revision: 1,
};
await fs.mkdir(out, {recursive: true});
try {
  const previous = JSON.parse(
    await fs.readFile(path.join(out, 'manifest.json'), 'utf8'),
  );
  if (
    NARRATION.every((clip) =>
      previous.some(
        (p) =>
          p.id === clip.id &&
          p.text === clip.text &&
          p.from === clip.from &&
          p.durationInFrames === clip.duration &&
          JSON.stringify(p.generation) === JSON.stringify(generation),
      ),
    )
  ) {
    await Promise.all(
      NARRATION.map((clip) => fs.access(path.join(out, `${clip.id}.m4a`))),
    );
    console.log('Narration assets are up to date.');
    process.exit(0);
  }
} catch {
  /* Generate missing or stale assets below. */
}
const manifest = [];
for (const clip of NARRATION) {
  const aiff = path.join(out, `${clip.id}.aiff`);
  execFileSync('say', [
    '-v',
    generation.voice,
    '-r',
    generation.rate,
    '-o',
    aiff,
    clip.text,
  ]);
  const seconds = Number(
    execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=nw=1:nk=1',
        aiff,
      ],
      {encoding: 'utf8'},
    ).trim(),
  );
  const available = clip.duration / FPS - 0.12;
  const rate = Math.max(1, seconds / available);
  if (rate > 2)
    throw new Error(`${clip.id}: narration is too long for the reading window`);
  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    '-i',
    aiff,
    '-af',
    `atempo=${rate.toFixed(6)},${generation.filter}`,
    '-c:a',
    generation.codec,
    '-b:a',
    generation.bitrate,
    path.join(out, `${clip.id}.m4a`),
  ]);
  await fs.unlink(aiff);
  manifest.push({
    id: clip.id,
    voice: 'macOS Tingting',
    text: clip.text,
    from: clip.from,
    durationInFrames: clip.duration,
    rawSeconds: seconds,
    tempo: rate,
    generation,
  });
  console.log(
    `${clip.id}: ${seconds.toFixed(2)}s → ${(seconds / rate).toFixed(2)}s`,
  );
}
await fs.writeFile(
  path.join(out, 'manifest.json'),
  JSON.stringify(manifest, null, 2),
);
