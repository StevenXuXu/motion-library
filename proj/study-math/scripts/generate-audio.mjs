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
const s3Start = s2Start + (d.primes - tr) / FPS;
const s4Start = s3Start + (d.buildMap - tr) / FPS;
const s5Start = s4Start + (d.map - tr) / FPS;
const s6Start = s5Start + (d.music - tr) / FPS;
const s7Start = s6Start + (d.proved - tr) / FPS;
const s8Start = s7Start + (d.proofMethod - tr) / FPS;

const CHORDS = [
  { start: s1Start, end: s2Start, freqs: [146.83, 220.0, 261.63, 329.63] }, // Dm9
  { start: s2Start, end: s3Start, freqs: [130.81, 196.0, 246.94, 293.66] }, // Cmaj9
  { start: s3Start, end: s4Start, freqs: [164.81, 246.94, 293.66, 392.0] }, // Em7/9
  { start: s4Start, end: s5Start, freqs: [116.54, 174.61, 220.0, 261.63] }, // Bbmaj7
  { start: s5Start, end: s6Start, freqs: [174.61, 220.0, 261.63, 329.63] }, // Fmaj7
  { start: s6Start, end: s7Start, freqs: [146.83, 220.0, 293.66, 369.99] }, // Dmaj9 (historic triumph)
  { start: s7Start, end: s8Start, freqs: [130.81, 196.0, 261.63, 329.63] }, // Cmaj7 (analytical clarity)
  { start: s8Start, end: DURATION_SEC, freqs: [146.83, 220.0, 293.66, 369.99] }, // Dmaj9 resolution
];

// Sync chimes to: zero pit discovery in Scene 3 (buildMap) + all 5 zero hits in Scene 4 (map) + wave superposition in Scene 5 (music)
const FIRST_FIVE_ZEROS = [
  14.13472514, 21.02203964, 25.01085758, 30.42487613, 32.93506159,
];
const sweepStartFrame = Math.round(d.map * 0.21);
const sweepEndFrame = Math.round(d.map * 0.90);
const zeroChimeFreqs = [880.0, 1046.5, 1174.66, 1318.51, 1567.98];

const buildMapLines = narration.captions.filter((c) => c.scene === 'buildMap');
const zeroDiscoverySec =
  buildMapLines.length >= 6
    ? (buildMapLines[5].startMs + (buildMapLines[5].endMs - buildMapLines[5].startMs) * 0.52) / 1000
    : s3Start + (d.buildMap / FPS) * 0.88;

const musicLines = narration.captions.filter((c) => c.scene === 'music');
const wavePreviewSec =
  musicLines.length >= 3 ? musicLines[2].startMs / 1000 : s5Start + (d.music / FPS) * 0.36;
const waveStackSec =
  musicLines.length >= 5
    ? musicLines[4].startMs / 1000
    : musicLines.length >= 4
      ? musicLines[3].startMs / 1000
      : s5Start + (d.music / FPS) * 0.72;

const provedLines = narration.captions.filter((c) => c.scene === 'proved');
const leanCertSec =
  provedLines.length >= 4 ? provedLines[3].startMs / 1000 : s6Start + 18;
const proofMethodLines = narration.captions.filter((c) => c.scene === 'proofMethod');
const cancelMainSec =
  proofMethodLines.length >= 5 ? proofMethodLines[4].startMs / 1000 : s7Start + 24;
const balanceLockSec =
  proofMethodLines.length >= 6 ? proofMethodLines[5].startMs / 1000 : s7Start + 34;

const CHIMES = [
  { time: 0.4, freq: 587.33, amp: 0.08 },
  { time: s2Start + 0.3, freq: 523.25, amp: 0.07 },
  { time: s3Start + 0.3, freq: 659.25, amp: 0.07 },
  // Zero pit discovery chime in Scene 3 (buildMap)
  { time: zeroDiscoverySec, freq: 880.0, amp: 0.14 },
  // All 5 zero hits in Scene 4 (map)
  ...FIRST_FIVE_ZEROS.map((zt, idx) => {
    const frac = (zt - 0.5) / (35.0 - 0.5);
    const localFrame = sweepStartFrame + frac * (sweepEndFrame - sweepStartFrame);
    return {
      time: s4Start + localFrame / FPS,
      freq: zeroChimeFreqs[idx],
      amp: 0.14,
    };
  }),
  { time: wavePreviewSec, freq: 587.33, amp: 0.08 },
  { time: waveStackSec, freq: 783.99, amp: 0.09 },
  // Historic proof announcement & Lean verification chimes
  { time: s6Start + 0.35, freq: 880.0, amp: 0.11 },
  { time: leanCertSec, freq: 1046.5, amp: 0.11 },
  // Proof mechanism & climax lock chimes
  { time: s7Start + 0.35, freq: 659.25, amp: 0.08 },
  { time: cancelMainSec, freq: 880.0, amp: 0.11 },
  { time: balanceLockSec, freq: 1174.66, amp: 0.12 },
  // Grand finale chime
  { time: s8Start + 0.35, freq: 1174.66, amp: 0.1 },
];

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

for (const chord of CHORDS) {
  const s0 = Math.max(0, Math.floor((chord.start - 1.2) * SAMPLE_RATE));
  const s1 = Math.min(TOTAL_SAMPLES, Math.floor((chord.end + 1.2) * SAMPLE_RATE));
  for (let i = s0; i < s1; i++) {
    const t = i / SAMPLE_RATE;
    const fadeIn = Math.min(1, Math.max(0, (t - (chord.start - 1.2)) / 2.2));
    const fadeOut = Math.min(1, Math.max(0, (chord.end + 1.2 - t) / 2.2));
    const env = fadeIn * fadeOut * 0.036;
    let lVal = 0;
    let rVal = 0;
    for (let k = 0; k < chord.freqs.length; k++) {
      const f = chord.freqs[k];
      const detune = (k % 2 === 0 ? 1 : -1) * 0.3;
      const shimmer = 1 + 0.0018 * Math.sin(2 * Math.PI * 0.2 * t + k);
      lVal +=
        Math.sin(2 * Math.PI * (f + detune) * shimmer * t) +
        0.18 * Math.sin(2 * Math.PI * f * 2 * t);
      rVal +=
        Math.sin(2 * Math.PI * (f - detune) * shimmer * t) +
        0.18 * Math.sin(2 * Math.PI * f * 2 * t + 0.4);
    }
    left[i] += lVal * env;
    right[i] += rVal * env;
  }
}

for (const chime of CHIMES) {
  const s0 = Math.floor(chime.time * SAMPLE_RATE);
  const s1 = Math.min(TOTAL_SAMPLES, s0 + Math.floor(2.2 * SAMPLE_RATE));
  for (let i = s0; i < s1; i++) {
    const dt = (i - s0) / SAMPLE_RATE;
    const attack = Math.min(1, dt / 0.012);
    const decay = Math.exp(-dt * 2.5);
    const env = attack * decay * chime.amp;
    const tone =
      Math.sin(2 * Math.PI * chime.freq * dt) +
      0.28 * Math.sin(2 * Math.PI * chime.freq * 2.0 * dt) * Math.exp(-dt * 4.5);
    const pan = 0.5 + 0.16 * Math.sin(chime.freq);
    left[i] += tone * env * (1 - pan * 0.35);
    right[i] += tone * env * (0.65 + pan * 0.35);
  }
}

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const masterIn = Math.min(1, t / 1.2);
  const masterOut = Math.min(1, Math.max(0, (DURATION_SEC - t) / 2.0));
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

const outPath = path.join(ROOT, 'public/riemann-ambient.wav');
fs.writeFileSync(outPath, buf);
console.log(
  `Generated 8-scene synced ambient bed: ${outPath} (${DURATION_SEC.toFixed(1)}s, ${(buf.length / 1024 / 1024).toFixed(2)} MB)`,
);
