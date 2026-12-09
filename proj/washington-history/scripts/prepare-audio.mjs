import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createTtsClient} from '../../../scripts/tts/index.mjs';
import {NARRATION, FPS} from '../src/timeline.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/audio');
const force = process.argv.includes('--force');
const tts = createTtsClient();
const generation = {
  provider: tts.provider === 'qwen-tts' ? 'Qwen-TTS' : tts.provider,
  endpoint: tts.config.endpoint,
  model: tts.config.model,
  voice: tts.config.voice,
  language: tts.config.language,
  filter: 'loudnorm=I=-18:TP=-2:LRA=8',
  codec: 'aac',
  bitrate: '160k',
  revision: 2,
};

const durationOf = (file) => {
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
        file,
      ],
      {encoding: 'utf8'},
    ).trim(),
  );
  if (!Number.isFinite(seconds) || seconds <= 0) {
    throw new Error(`Invalid narration duration: ${path.basename(file)}`);
  }
  return seconds;
};

await fs.mkdir(out, {recursive: true});
let previous = [];
try {
  previous = JSON.parse(
    await fs.readFile(path.join(out, 'manifest.json'), 'utf8'),
  );
  if (!Array.isArray(previous)) previous = [];
} catch (error) {
  if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
}

// Stage the entire generation before publishing any clip. A failed API request
// leaves the previous complete narration and manifest available for preview.
const staging = await fs.mkdtemp(path.join(out, `.${tts.provider}-`));
const manifest = [];
const generated = [];
try {
  for (const clip of NARRATION) {
    const file = path.join(out, `${clip.id}.m4a`);
    const cached = previous.find(
      (p) =>
        p.id === clip.id &&
        p.text === clip.text &&
        p.from === clip.from &&
        p.durationInFrames === clip.duration &&
        JSON.stringify(p.generation) === JSON.stringify(generation),
    );
    if (!force && cached) {
      try {
        const seconds = durationOf(file);
        if (seconds <= clip.duration / FPS) {
          manifest.push({...cached, outputSeconds: seconds});
          console.log(
            `${clip.id}: cached ${generation.model} / ${generation.voice}`,
          );
          continue;
        }
      } catch {
        /* Regenerate missing or invalid cached audio below. */
      }
    }

    console.log(
      `${clip.id}: synthesizing ${generation.model} / ${generation.voice}…`,
    );
    const wav = path.join(staging, `${clip.id}.wav`);
    const result = await tts.synthesizeToFile(clip.text, wav);
    const seconds = durationOf(wav);
    const available = clip.duration / FPS - 0.12;
    const rate = Math.max(1, seconds / available);
    if (rate > 2) {
      throw new Error(
        `${clip.id}: narration is too long for the reading window (${seconds.toFixed(2)}s). Shorten the text or extend its window.`,
      );
    }
    const output = path.join(staging, `${clip.id}.m4a`);
    execFileSync('ffmpeg', [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      wav,
      '-af',
      `atempo=${rate.toFixed(6)},${generation.filter}`,
      '-c:a',
      generation.codec,
      '-b:a',
      generation.bitrate,
      output,
    ]);
    const outputSeconds = durationOf(output);
    if (outputSeconds > clip.duration / FPS) {
      throw new Error(
        `${clip.id}: processed narration exceeds its frame window.`,
      );
    }
    manifest.push({
      id: clip.id,
      text: clip.text,
      from: clip.from,
      durationInFrames: clip.duration,
      rawSeconds: seconds,
      outputSeconds,
      tempo: rate,
      generation,
      requestId: result.requestId,
      audioId: result.audioId,
      usage: result.usage,
    });
    generated.push(clip.id);
    console.log(
      `${clip.id}: ${seconds.toFixed(2)}s → ${outputSeconds.toFixed(2)}s (${rate.toFixed(3)}×)`,
    );
  }
  for (const id of generated) {
    await fs.rename(
      path.join(staging, `${id}.m4a`),
      path.join(out, `${id}.m4a`),
    );
  }
  await fs.writeFile(
    path.join(staging, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
  );
  await fs.rename(
    path.join(staging, 'manifest.json'),
    path.join(out, 'manifest.json'),
  );
  console.log(
    `Narration ready: ${generated.length} generated, ${manifest.length - generated.length} cached.`,
  );
} finally {
  await fs.rm(staging, {recursive: true, force: true});
}
