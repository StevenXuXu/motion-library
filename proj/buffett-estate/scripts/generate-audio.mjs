import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const narration = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/narration.json'), 'utf8'),
);

const SAMPLE_RATE = 44100;
const FPS = narration.fps;
const DURATION_SEC = narration.totalDurationSec + 0.3;
const TOTAL_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const d = narration.sceneDurations;
const tr = narration.transitionFrames;
const s1Start = 0;
const s2Start = (d.intro - tr) / FPS;
const s3Start = s2Start + (d.split - tr) / FPS;
const s4Start = s3Start + (d.gatesPivot - tr) / FPS;
const s5Start = s4Start + (d.foundations - tr) / FPS;
const s6Start = s5Start + (d.rules - tr) / FPS;

/**
 * Warm, dignified documentary editorial score (piano-like warm harmonics + gentle newsprint stamp cues).
 */
const CHORDS = [
  { start: s1Start, end: s2Start, freqs: [130.81, 196.0, 246.94, 329.63] }, // Cmaj7 solemn opening
  { start: s2Start, end: s3Start, freqs: [146.83, 220.0, 261.63, 329.63] }, // Dm9 thoughtful
  { start: s3Start, end: s4Start, freqs: [110.0, 164.81, 196.0, 261.63] },  // Am7 pivot
  { start: s4Start, end: s5Start, freqs: [174.61, 220.0, 261.63, 329.63] }, // Fmaj7 stewardship
  { start: s5Start, end: s6Start, freqs: [164.81, 246.94, 293.66, 392.0] }, // Em7/9 structure
  { start: s6Start, end: DURATION_SEC, freqs: [130.81, 196.0, 261.63, 329.63] }, // Cmaj warm resolution
];

// Sync soft piano/bell accents to scene entries and key narrative reveals
const splitLines = narration.captions.filter((c) => c.scene === 'split');
const pivotLines = narration.captions.filter((c) => c.scene === 'gatesPivot');
const ruleLines = narration.captions.filter((c) => c.scene === 'rules');

const ACCENTS = [
  { time: 0.35, freq: 523.25, amp: 0.09 },
  { time: s2Start + 0.3, freq: 587.33, amp: 0.08 },
  ...(splitLines[2] ? [{ time: splitLines[2].startMs / 1000, freq: 659.25, amp: 0.08 }] : []),
  { time: s3Start + 0.3, freq: 440.0, amp: 0.08 },
  ...(pivotLines[2] ? [{ time: pivotLines[2].startMs / 1000, freq: 392.0, amp: 0.1 }] : []),
  { time: s4Start + 0.3, freq: 523.25, amp: 0.08 },
  { time: s5Start + 0.3, freq: 659.25, amp: 0.08 },
  ...(ruleLines[1] ? [{ time: ruleLines[1].startMs / 1000, freq: 587.33, amp: 0.07 }] : []),
  ...(ruleLines[2] ? [{ time: ruleLines[2].startMs / 1000, freq: 659.25, amp: 0.08 }] : []),
  ...(ruleLines[3] ? [{ time: ruleLines[3].startMs / 1000, freq: 783.99, amp: 0.09 }] : []),
  { time: s6Start + 0.35, freq: 523.25, amp: 0.1 },
];

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

// Warm sustained string/felt-piano pad
for (const chord of CHORDS) {
  const s0 = Math.max(0, Math.floor((chord.start - 1.0) * SAMPLE_RATE));
  const s1 = Math.min(TOTAL_SAMPLES, Math.floor((chord.end + 1.0) * SAMPLE_RATE));
  for (let i = s0; i < s1; i++) {
    const t = i / SAMPLE_RATE;
    const fadeIn = Math.min(1, Math.max(0, (t - (chord.start - 1.0)) / 2.0));
    const fadeOut = Math.min(1, Math.max(0, (chord.end + 1.0 - t) / 2.0));
    const pulse = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.35 * t);
    const env = fadeIn * fadeOut * pulse * 0.032;
    let lVal = 0;
    let rVal = 0;
    for (let k = 0; k < chord.freqs.length; k++) {
      const f = chord.freqs[k];
      const detune = (k % 2 === 0 ? 1 : -1) * 0.22;
      lVal +=
        Math.sin(2 * Math.PI * (f + detune) * t) +
        0.14 * Math.sin(2 * Math.PI * f * 2 * t);
      rVal +=
        Math.sin(2 * Math.PI * (f - detune) * t) +
        0.14 * Math.sin(2 * Math.PI * f * 2 * t + 0.35);
    }
    left[i] += lVal * env;
    right[i] += rVal * env;
  }
}

// Gentle felt-piano harmonic accents
for (const note of ACCENTS) {
  const s0 = Math.floor(note.time * SAMPLE_RATE);
  const s1 = Math.min(TOTAL_SAMPLES, s0 + Math.floor(2.4 * SAMPLE_RATE));
  for (let i = s0; i < s1; i++) {
    const dt = (i - s0) / SAMPLE_RATE;
    const attack = Math.min(1, dt / 0.018);
    const decay = Math.exp(-dt * 2.2);
    const env = attack * decay * note.amp;
    const tone =
      Math.sin(2 * Math.PI * note.freq * dt) +
      0.22 * Math.sin(2 * Math.PI * note.freq * 2.0 * dt) * Math.exp(-dt * 4.0) +
      0.08 * Math.sin(2 * Math.PI * note.freq * 3.0 * dt) * Math.exp(-dt * 6.5);
    left[i] += tone * env * 0.92;
    right[i] += tone * env * 1.0;
  }
}

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const masterIn = Math.min(1, t / 1.0);
  const masterOut = Math.min(1, Math.max(0, (DURATION_SEC - t) / 2.2));
  const g = masterIn * masterOut;
  left[i] = Math.tanh(left[i] * g);
  right[i] = Math.tanh(right[i] * g);
}

const numChannels = 2;
const bytesPerSample = 2;
const dataSize = TOTAL_SAMPLES * numChannels * bytesPerSample;
const buf = Buffer.alloc(44 + dataSize);

buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataSize, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(numChannels, 22);
buf.writeUInt32LE(SAMPLE_RATE, 24);
buf.writeUInt32LE(SAMPLE_RATE * numChannels * bytesPerSample, 28);
buf.writeUInt16LE(numChannels * bytesPerSample, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, left[i]));
  const r = Math.max(-1, Math.min(1, right[i]));
  buf.writeInt16LE(Math.round(l * 32767), offset);
  buf.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

fs.mkdirSync(path.join(ROOT, 'public'), { recursive: true });
const outPath = path.join(ROOT, 'public/buffett-ambient.wav');
fs.writeFileSync(outPath, buf);
console.log(
  `Generated 6-scene documentary ambient score: ${outPath} (${DURATION_SEC.toFixed(1)}s, ${(buf.length / 1024 / 1024).toFixed(2)} MB)`,
);
