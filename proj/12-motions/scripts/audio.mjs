import {mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {BGM, FPS, SFX, SHOTS, TOTAL} from '../src/timeline.ts';

const rate = 48_000;
const masterGain = 10 ** (9 / 20);
const tau = Math.PI * 2;
const root = new URL('../public/', import.meta.url);
mkdirSync(new URL('letter-audio/', root), {recursive: true});

const tone = (cycles) => Math.sin(tau * cycles);
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
const ease = (x) => x * x * (3 - 2 * x);
const unit = (x) => Math.min(1, Math.max(0, x));
const env = (t, a, r, d) => ease(unit(t / a)) * ease(unit((d - t) / r));
const note = (t, f, bend = 0) => tone(f * t + bend * t * t);
let seed = 10383;
const noise = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
  return seed / 2147483648;
};

const stereo = (duration) => new Float32Array(Math.ceil(duration * rate) * 2);

/** Add one voice with an equal-power stereo image. */
const add = (mix, start, duration, pan, voice) => {
  const offset = Math.round(start * rate);
  const end = Math.min(mix.length / 2, offset + Math.round(duration * rate));
  const left = Math.sqrt((1 - pan) / 2);
  const right = Math.sqrt((1 + pan) / 2);
  for (let i = Math.max(0, offset); i < end; i += 1) {
    const sample = voice((i - offset) / rate);
    mix[i * 2] += sample * left;
    mix[i * 2 + 1] += sample * right;
  }
};

const write = (file, samples) => {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.min(1, Math.max(-1, samples[i] * masterGain));
    buf.writeInt16LE(Math.round(sample * 32767), i * 2 + 44);
  }
  writeFileSync(fileURLToPath(new URL(file, root)), buf);
};

const bell = (mix, t, midi, gain, pan, duration = 1.5) => {
  const f = hz(midi);
  add(mix, t, duration, pan, (s) => gain * env(s, .009, .31, duration) * Math.exp(-s * 3.3)
    * (tone(f * s) * .75 + tone(f * 2.007 * s + .12 * Math.exp(-12 * s) * tone(f * 3.01 * s)) * .25));
};

const sweep = (mix, t, duration, gain, pan, low, high) => {
  let filtered = 0;
  add(mix, t, duration, pan, (s) => {
    filtered = .72 * filtered + .28 * noise();
    const sweepTone = note(s, low, (high - low) / (2 * duration));
    return gain * env(s, duration * .66, duration * .25, duration) * (.72 * filtered + .28 * sweepTone);
  });
};

const thud = (mix, t, gain, pan = 0) => add(mix, t, .52, pan,
  (s) => gain * env(s, .003, .13, .52) * Math.exp(-s * 10)
    * (.93 * tone(54 * s + 1.2 * (1 - Math.exp(-s * 25))) + .07 * noise()));

const click = (mix, t, gain, pan, frequency = 1000) => add(mix, t, .13, pan,
  (s) => gain * env(s, .0015, .05, .13) * Math.exp(-34 * s)
    * (.59 * tone(frequency * s) + .41 * noise()));

const song = stereo(TOTAL / FPS);
const beat = .60;
const harmony = [
  [43, 50, 58, 62], [39, 46, 53, 58], [41, 48, 55, 60], [38, 45, 53, 57],
  [43, 50, 58, 62], [39, 46, 55, 58], [41, 48, 53, 60], [38, 45, 52, 57],
  [43, 50, 58, 62], [39, 46, 55, 58], [46, 53, 60, 65], [41, 48, 57, 65],
  [43, 50, 57, 62], [46, 53, 57, 62], [46, 53, 62, 65], [46, 53, 60, 65], [43, 50, 58, 62],
];
for (const [bar, chord] of harmony.entries()) {
  const t = bar * beat * 5;
  for (const [n, midi] of chord.entries()) {
    const f = hz(midi);
    const gain = (bar > 11 ? .073 : .053) / (1 + .18 * n);
    const pan = [-.04, -.61, .52, .21][n];
    add(song, t - .28, 4.28, pan, (s) => gain * env(s, 1.12, 1.3, 4.28)
      * (tone(f * s + .10 * tone(s * .17 + n)) * .72 + tone(f * 2.003 * s) * .18 + tone(f * 3 * s) * .10));
  }
  if (bar > 0 && bar !== 8 && bar < 14) {
    for (const [n, step] of [0, 1.5, 3, 4].entries()) {
      bell(song, t + step * beat, chord[(n + 1) % chord.length] + 12, n === 0 ? .045 : .031, n % 2 ? .33 : -.28);
    }
  }
}
for (let i = 0; i < 78; i += 1) {
  if (i % 5 === 2 || i === 42 || i === 43 || i === 44) continue;
  if (i < 8) continue;
  const t = i * beat;
  if (i % 5 === 0 || i % 5 === 3) thud(song, t, i > 46 ? .125 : .084);
  else click(song, t, .023, i % 2 ? -.42 : .37, 1880);
}
for (const [i, midi] of [65, 69, 72, 77, 81].entries()) bell(song, 40.8 + i * .26, midi, .056, -.43 + .2 * i, 2.28);
for (let i = 0; i < song.length; i += 2) {
  const t = i / 2 / rate;
  const gain = env(t, 1.05, 2.75, TOTAL / FPS);
  song[i] *= gain;
  song[i + 1] *= gain;
}
write(BGM.src, song);

for (const [i, cue] of SFX.entries()) {
  const shot = SHOTS[i];
  const sfx = stereo(cue.duration / FPS);
  const hit = (shot.from + shot.sound - cue.from) / FPS;
  switch (shot.id) {
    case 'finale':
      for (let n = 0; n < 6; n += 1) {
        click(sfx, n * .20, .16, (n - 2.5) * .2, 1300 + n * 160);
      }
      thud(sfx, 1.20, .28);
      bell(sfx, 1.38, 81, .18, 0, 1.6);
      break;
    case 'squash':
      sweep(sfx, 0, hit, .18, -.15, 410, 110);
      thud(sfx, hit, .27);
      bell(sfx, hit + .11, 76, .16, .22);
      bell(sfx, hit + .29, 83, .08, .41);
      break;
    case 'stagger':
      for (let n = 0; n < 9; n += 1) {
        bell(sfx, n * .105, [57, 64, 69, 71, 74, 76, 79, 81, 83][n], .084 - n * .004, (n - 4) * .16, .67);
      }
      break;
    case 'easing':
      click(sfx, hit - .08, .09, -.51, 1130);
      bell(sfx, hit, 81, .12, .22);
      break;
    case 'liquid':
      for (let n = 0; n < 5; n += 1) {
        const t = n * .12;
        add(sfx, t, .34, (n - 2) * .28, (s) => .105 * env(s, .012, .14, .34) * Math.exp(-8 * s)
          * note(s, 376 - n * 45, 540));
      }
      thud(sfx, hit + .13, .09);
      break;
    case 'morph':
      sweep(sfx, 0, .69, .17, -.25, 160, 650);
      bell(sfx, hit + .15, 79, .081, .31);
      break;
    case 'mask':
      sweep(sfx, 0, .65, .23, .17, 85, 51);
      thud(sfx, hit + .22, .21);
      break;
    case 'blur':
      sweep(sfx, 0, 1.17, .26, .48, 220, 930);
      break;
    case 'glitch':
      for (const t of [.01, .60, .77, 1.36, 1.53]) {
        add(sfx, t, .13, (t % .62) * 1.8 - .55, (s) => .16 * env(s, .003, .055, .13)
          * (.66 * noise() + .34 * note(s, 220 + t * 800, -480)));
      }
      bell(sfx, 1.77, 83, .18, .2);
      break;
    case 'path':
      bell(sfx, hit, 74, .11, -.12);
      bell(sfx, hit + .23, 78, .075, .1);
      bell(sfx, hit + .46, 81, .059, .31);
      break;
    case 'parallax':
      sweep(sfx, 0, .93, .19, -.46, 140, 47);
      sweep(sfx, .42, 1.04, .13, .42, 64, 172);
      break;
    case 'flip':
      sweep(sfx, 0, .53, .24, -.14, 270, 710);
      click(sfx, hit, .18, .21, 503);
      bell(sfx, hit + .14, 77, .07, .1);
      break;
    case 'particles':
      for (let n = 0; n < 8; n += 1) {
        bell(sfx, .13 + n * .106, [65, 67, 69, 72, 74, 77, 81, 84][n], .072 - n * .004, (n - 4) * .13, .89);
      }
      bell(sfx, hit, 84, .082, 0);
      break;
    default:
      throw new Error(`Missing audio cue for ${shot.id}`);
  }
  write(cue.src, sfx);
}
console.log(`Generated original score and ${SFX.length} timed effects.`);
