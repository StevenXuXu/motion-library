import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createTtsClient} from '../../../scripts/tts/index.mjs';

const project = fileURLToPath(new URL('..', import.meta.url));
const story = JSON.parse(readFileSync(path.join(project, 'src/story.json'), 'utf8'));
const audioDirectory = path.join(project, 'public/audio');
const cacheDirectory = path.join(project, 'tmp-tts');
const tts = createTtsClient({provider: 'elevenlabs', env: {}});
const fps = 30;
const sampleRate = 48000;
const samplesPerFrame = sampleRate / fps;
const run = (cmd, args) => execFileSync(cmd, args, {encoding: 'utf8'});
const lengthInFrames = (file) => Math.ceil(fps * Number(run('ffprobe', [
  '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
])));
const wav = (input, filter, output) => run('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y', '-i', input, '-af', filter,
  '-ar', String(sampleRate), '-ac', '1', output,
]);

mkdirSync(cacheDirectory, {recursive: true});
const temporary = mkdtempSync(path.join(tmpdir(), 'liang-voice-'));
const canvas = story.map((scene) => scene.lines.map((line) => ({
  ...line,
  text: line.text.replaceAll('\n', ''),
})));
const queue = canvas.flat();
let next = 0;

try {
  await Promise.all(Array.from({length: 3}, async () => {
    while (next < queue.length) {
      const index = next++;
      const line = queue[index];
      const key = createHash('sha256').update(JSON.stringify([tts.provider, tts.config, line.text])).digest('hex').slice(0, 18);
      const raw = path.join(cacheDirectory, `${key}.wav`);
      if (!existsSync(raw)) await tts.synthesizeToFile(line.text, raw);
      line.file = path.join(temporary, `trim-${index}.wav`);
      wav(raw, 'silenceremove=start_periods=1:start_duration=0.025:start_threshold=-52dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_duration=0.025:start_threshold=-52dB:start_silence=0.06,areverse', line.file);
      line.duration = lengthInFrames(line.file);
      console.log(`第 ${index + 1} 句 ${(line.duration / fps).toFixed(2)} 秒`);
    }
  }));

  const clips = [];
  const timing = canvas.map((lines, sceneIndex) => {
    const sceneFrames = lines.reduce((total, line) => total + line.seconds * fps, 0);
    const lead = sceneIndex === 0 ? 24 : 10;
    const tail = sceneIndex === canvas.length - 1 ? 105 : 15;
    const totalVoice = lines.reduce((total, line) => total + line.duration, 0);
    const minimumGap = 13;
    const target = sceneFrames - lead - tail - minimumGap * (lines.length - 1) - lines.length;
    const rate = Math.max(0.88, totalVoice / target);
    let cursor = lead;

    const cues = lines.map((line, lineIndex) => {
      const out = path.join(temporary, `voice-${sceneIndex}-${lineIndex}.wav`);
      wav(line.file, `atempo=${rate.toFixed(5)},loudnorm=I=-16:TP=-2:LRA=7`, out);
      return {file: out, duration: lengthInFrames(out)};
    });
    const filled = cues.reduce((total, cue) => total + cue.duration, 0);
    const slack = sceneFrames - lead - tail - filled;
    if (slack < 0) throw new Error(`第 ${sceneIndex + 1} 段旁白超出画面时长。`);
    const gap = Math.min(40, Math.floor(slack / Math.max(1, cues.length - 1)));

    const cuesOnTimeline = cues.map((cue) => {
      const start = cursor;
      cursor += cue.duration + gap;
      return {start, end: start + cue.duration};
    });

    for (const [index, cue] of cues.entries()) {
      const slot = cuesOnTimeline[index];
      const out = path.join(temporary, `slot-${sceneIndex}-${index}.wav`);
      const from = index === 0 ? 0 : slot.start;
      const to = cuesOnTimeline[index + 1]?.start ?? sceneFrames;
      const delaySamples = (slot.start - from) * samplesPerFrame;
      wav(cue.file, `adelay=${delaySamples}S,apad,atrim=end_sample=${(to - from) * samplesPerFrame}`, out);
      clips.push(out);
    }
    console.log(`第 ${sceneIndex + 1} 段 ${(sceneFrames / fps).toFixed(2)} 秒，语速系数 ${rate.toFixed(3)}`);
    return cuesOnTimeline;
  });

  const manifest = path.join(temporary, 'concat.txt');
  writeFileSync(manifest, clips.map((file) => `file '${file}'`).join('\n') + '\n');
  const temporaryVoice = path.join(audioDirectory, 'narration.tmp.wav');
  run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', manifest, '-c', 'copy', temporaryVoice]);
  renameSync(temporaryVoice, path.join(audioDirectory, 'narration.wav'));
  writeFileSync(path.join(project, 'src/voice-timing.json'), JSON.stringify(timing, null, 2) + '\n');
} finally {
  rmSync(temporary, {recursive: true, force: true});
}
