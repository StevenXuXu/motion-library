import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project = fileURLToPath(new URL('..', import.meta.url));
const directory = path.join(project, 'public/audio');
const story = JSON.parse(readFileSync(path.join(project, 'src/story.json'), 'utf8'));
const duration = story.flatMap((chapter) => chapter.lines).reduce((total, line) => total + line.seconds, 0);
const sampleRate = 48000;
const stereo = new Float32Array(duration * sampleRate * 2);

// Each chord overlaps the next, with sparse felt-piano notes above it.
const score = [
  {at: 0, chord: [38, 50, 57, 64], notes: [[2.2, 69], [7.0, 64]]},
  {at: 12, chord: [45, 53, 60, 64], notes: [[2.8, 67], [8.1, 64]]},
  {at: 24, chord: [43, 53, 58, 62], notes: [[3.5, 65]]},
  {at: 36, chord: [38, 50, 57, 60], notes: [[3.7, 69], [9.0, 65]]},
  {at: 48, chord: [46, 53, 57, 62], notes: [[2.2, 64], [8.4, 62]]},
  {at: 60, chord: [43, 50, 58, 62], notes: [[3.3, 65]]},
  {at: 72, chord: [38, 53, 57, 64], notes: [[2.2, 64], [8.5, 69]]},
  {at: 84, chord: [45, 52, 57, 62], notes: [[4.1, 67], [9.3, 64]]},
  {at: 96, chord: [46, 53, 57, 60], notes: [[2.9, 65], [8.1, 62]]},
  {at: 108, chord: [38, 50, 57, 64], notes: [[2.0, 64], [6.9, 62]]},
];

const hz = (note) => 440 * 2 ** ((note - 69) / 12);
const tau = 2 * Math.PI;
const smooth = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};

function pad(at, note, span, level, pan) {
  const begin = Math.round(at * sampleRate);
  const length = Math.min(Math.round(span * sampleRate), stereo.length / 2 - begin);
  const angle = hz(note) * tau;
  for (let sample = 0; sample < length; sample++) {
    const time = sample / sampleRate;
    const edge = level * smooth(time / 2.8) * smooth((span - time) / 3.9);
    const center = 0.68 * Math.sin(angle * time) + 0.14 * Math.sin(2 * angle * time + 0.5);
    const position = (begin + sample) * 2;
    stereo[position] += edge * (center + 0.20 * Math.sin(angle * 0.9988 * time + 1.4)) * (1 - pan);
    stereo[position + 1] += edge * (center + 0.20 * Math.sin(angle * 1.0012 * time + 1.4)) * pan;
  }
}

function piano(at, note, level, pan) {
  const frequency = hz(note) * tau;
  const partials = [0.70, 0.24, 0.105, 0.045, 0.018];
  const taps = [[0, 1, pan], [0.087, 0.16, 1 - pan], [0.19, 0.13, 0.27], [0.33, 0.085, 0.77], [0.57, 0.043, 0.42]];
  const begin = Math.round(at * sampleRate);
  const length = Math.min(3.6 * sampleRate, stereo.length / 2 - begin);
  for (let sample = 0; sample < length; sample++) {
    const time = sample / sampleRate;
    let tone = 0;
    for (let harmonic = 0; harmonic < partials.length; harmonic++) {
      const order = harmonic + 1;
      const stretch = order * Math.sqrt(1 + 0.0008 * order ** 2);
      tone += partials[harmonic] * Math.exp(-time * (1.34 + 0.72 * harmonic)) *
        Math.sin(frequency * stretch * time + harmonic * 0.36);
    }
    const value = tone * level * smooth(time / 0.024) * smooth((3.6 - time) / 0.32);
    for (const [delay, gain, balance] of taps) {
      const position = (begin + sample + Math.round(delay * sampleRate)) * 2;
      if (position >= stereo.length) continue;
      stereo[position] += value * gain * (1 - balance);
      stereo[position + 1] += value * gain * balance;
    }
  }
}

for (const [index, part] of score.entries()) {
  const pan = index % 2 === 0 ? 0.39 : 0.61;
  [0.13, 0.095, 0.083, 0.055].forEach((level, voice) => {
    pad(Math.max(0, part.at - 1.6 + voice * 0.23), part.chord[voice], 16.3, level, voice % 2 ? pan : 1 - pan);
  });
  part.notes.forEach(([offset, note], index) => piano(part.at + offset, note, index === 0 ? 0.135 : 0.095, pan));
}

const temporary = mkdtempSync(path.join(directory, '.prepare-music-'));
try {
  const raw = path.join(temporary, 'music.f32');
  const bed = path.join(temporary, 'music.wav');
  writeFileSync(raw, new Uint8Array(stereo.buffer));
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'f32le', '-ar', String(sampleRate), '-ac', '2', '-i', raw,
    '-i', path.join(directory, 'narration.wav'),
    '-filter_complex',
    '[0:a]highpass=f=62,lowpass=f=4200,loudnorm=I=-26:TP=-8:LRA=7,aresample=48000[music];' +
    '[1:a]aformat=sample_fmts=fltp:channel_layouts=stereo[voice];' +
    '[music][voice]sidechaincompress=threshold=0.055:ratio=3:attack=32:release=720:knee=3,' +
    `afade=t=in:d=1.2,afade=t=out:st=${duration - 3.8}:d=3.8,atrim=end=${duration}[bed]`,
    '-map', '[bed]', '-c:a', 'pcm_s16le', bed,
  ]);
  renameSync(bed, path.join(directory, 'music-bed.wav'));
} finally {
  rmSync(temporary, {recursive: true, force: true});
}
