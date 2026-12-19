import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../public/audio/soundtrack.wav');

const SAMPLE_RATE = 48000;
const DURATION_SEC = 32.0;
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const left = new Float32Array(NUM_SAMPLES);
const right = new Float32Array(NUM_SAMPLES);

const mixSample = (idx, l, r) => {
  if (idx < 0 || idx >= NUM_SAMPLES) return;
  left[idx] += l;
  right[idx] += r;
};

// Deterministic PRNG for filtered air swoosh noise
let seed = 20261219;
const nextRand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
};

// Warm sine + subtle 2nd/3rd harmonic bell/marimba pluck
const addPluck = (timeSec, freq, durSec, gain, pan = 0) => {
  const start = Math.floor(timeSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  const lGain = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const rGain = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * (5.2 / durSec));
    const wave =
      Math.sin(2 * Math.PI * freq * t) +
      0.28 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 9) +
      0.08 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 14);
    mixSample(start + i, wave * env * lGain, wave * env * rGain);
  }
};

// Velvety evolving ambient chord pad
const addPadChord = (timeSec, freqs, durSec, gain) => {
  const start = Math.floor(timeSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.9);
    const release = Math.min(1, (durSec - t) / 1.1);
    const env = attack * release;
    let sumL = 0;
    let sumR = 0;
    for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
      const f = freqs[fIdx];
      const detune = (fIdx % 2 === 0 ? 1 : -1) * 0.35;
      const wL = Math.sin(2 * Math.PI * (f + detune) * t);
      const wR = Math.sin(2 * Math.PI * (f - detune) * t + 0.4);
      sumL += wL;
      sumR += wR;
    }
    const norm = gain / freqs.length;
    mixSample(start + i, sumL * env * norm, sumR * env * norm);
  }
};

// Filtered air swoosh for continuous Euler stroke drawing & speed-line wipe
const addSwoosh = (timeSec, durSec, gain, startCut = 320, peakCut = 1800) => {
  const start = Math.floor(timeSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const env = Math.sin(Math.PI * u) ** 1.6;
    const cutoff = startCut + (peakCut - startCut) * Math.sin(Math.PI * u);
    const alpha = Math.min(0.6, (2 * Math.PI * cutoff) / SAMPLE_RATE);
    lpL += alpha * (nextRand() - lpL);
    lpR += alpha * (nextRand() - lpR);
    mixSample(start + i, lpL * env * gain, lpR * env * gain);
  }
};

// Deep clean sub-impact for Act 6 title slam
const addSubImpact = (timeSec, startFreq, endFreq, durSec, gain) => {
  const start = Math.floor(timeSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const u = i / len;
    const freq = endFreq + (startFreq - endFreq) * Math.exp(-u * 6);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 3.8);
    const s = Math.sin(phase) * env * gain;
    mixSample(start + i, s, s);
  }
};

// 1. Minimalist ambient pad progression across the 6 acts (C minor 9 -> Ab maj7 -> Eb maj7 -> Bb sus4 -> F min9 -> C maj9)
addPadChord(0.0, [130.81, 196.0, 233.08, 293.66, 311.13], 5.6, 0.14);
addPadChord(5.4, [103.83, 155.56, 207.65, 246.94, 311.13], 5.6, 0.14);
addPadChord(10.9, [155.56, 233.08, 293.66, 349.23, 392.0], 5.6, 0.14);
addPadChord(16.4, [116.54, 174.61, 233.08, 293.66, 349.23], 5.6, 0.14);
addPadChord(21.9, [174.61, 261.63, 311.13, 392.0, 415.3], 6.2, 0.15);
addPadChord(28.0, [130.81, 196.0, 261.63, 329.63, 392.0, 493.88], 4.0, 0.18);

// 2. Act 1: Duck (0.0s - 5.5s)
addPluck(0.05, 523.25, 0.5, 0.16, 0);
addPluck(0.75, 587.33, 0.45, 0.14, -0.2); // line -> poly
addPluck(1.6, 659.25, 0.55, 0.16, 0.2); // poly -> duck
addPluck(2.6, 783.99, 0.45, 0.18, -0.25); // odd dot 1
addPluck(2.74, 880.0, 0.45, 0.18, 0.25); // odd dot 2
addSwoosh(3.05, 1.75, 0.16, 260, 1400); // yellow-orange Euler trace
addPluck(4.78, 1046.5, 0.7, 0.14, 0);

// 3. Act 2: Dragonfly (5.5s - 11.0s)
addSwoosh(5.55, 0.75, 0.11, 220, 950);
addPluck(6.4, 523.25, 0.5, 0.14, -0.2); // circle -> clover
addPluck(7.25, 622.25, 0.55, 0.16, 0.2); // clover -> dragonfly
addPluck(8.3, 932.33, 0.55, 0.19, 0); // green start dot (0 odd)
addSwoosh(8.62, 1.8, 0.16, 300, 1650); // green-cyan-blue loop
addPluck(10.42, 1174.66, 0.65, 0.14, 0);

// 4. Act 3: Pigeon Merge (11.0s - 16.5s)
addPluck(11.1, 466.16, 0.5, 0.14, -0.45); // left open curve
addPluck(11.45, 587.33, 0.5, 0.14, 0.45); // right closed bird
addPluck(11.65, 783.99, 0.45, 0.16, -0.35); // orange dots pop
addSwoosh(12.4, 1.05, 0.14, 240, 1200); // magnetic merge slide
addPluck(13.48, 698.46, 0.6, 0.2, 0); // merge lock chime
addSwoosh(14.0, 1.85, 0.16, 320, 1750); // cyan-blue Euler trace
addPluck(15.85, 1046.5, 0.7, 0.15, 0);

// 5. Act 4: Fish Two-Stroke (16.5s - 22.0s)
addSwoosh(16.55, 0.95, 0.12, 220, 1050); // stroke 1 white fish
addPluck(17.28, 783.99, 0.4, 0.15, -0.2); // eye pop
addSwoosh(17.75, 0.95, 0.13, 300, 1450); // stroke 2 electric blue fins
addPluck(18.75, 659.25, 0.5, 0.16, 0.2); // refine snap
addPluck(19.15, 880.0, 0.45, 0.16, -0.2); // odd dots
addSwoosh(19.5, 1.85, 0.16, 280, 1600); // yellow-coral Euler fish
addPluck(21.35, 1174.66, 0.65, 0.15, 0);

// 6. Act 5: Bison Two-Stroke (22.0s - 28.0s)
addSwoosh(22.05, 1.35, 0.13, 180, 950); // stroke 1 white bison
addPluck(23.4, 349.23, 0.55, 0.16, 0);
addSwoosh(23.62, 1.15, 0.14, 260, 1250); // stroke 2 rust tail/leg
addPluck(25.05, 698.46, 0.5, 0.17, -0.2); // odd dots
addPluck(25.2, 783.99, 0.5, 0.17, 0.2);
addSwoosh(25.48, 2.0, 0.17, 250, 1650); // heroic golden Euler bison
addPluck(27.46, 1046.5, 0.7, 0.16, 0);

// 7. Act 6: Speed-lines + Title Reveal "二笔画" (28.0s - 32.0s)
addSwoosh(28.12, 0.68, 0.26, 420, 3200); // speed-lines whip
addSubImpact(28.5, 130, 42, 1.4, 0.34); // crisp title slam
addPluck(28.52, 523.25, 1.8, 0.2, -0.25); // C5 resolution chord shimmer
addPluck(28.56, 659.25, 1.8, 0.18, 0.25); // E5
addPluck(28.61, 783.99, 2.0, 0.18, 0); // G5
addPluck(28.68, 1046.5, 2.2, 0.16, 0.1); // C6

// Soft-clip / normalize peak safely <= 0.90 + smooth end fade
let peak = 0;
for (let i = 0; i < NUM_SAMPLES; i++) {
  const fadeOut =
    i > NUM_SAMPLES - SAMPLE_RATE * 0.6
      ? (NUM_SAMPLES - i) / (SAMPLE_RATE * 0.6)
      : 1;
  left[i] *= fadeOut;
  right[i] *= fadeOut;
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
const scale = peak > 0.88 ? 0.88 / peak : 1;

// Write 16-bit PCM Stereo WAV
const dataSize = NUM_SAMPLES * 2 * 2;
const buffer = Buffer.alloc(44 + dataSize);
buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20); // PCM format
buffer.writeUInt16LE(2, 22); // stereo
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(SAMPLE_RATE * 4, 28); // byte rate
buffer.writeUInt16LE(4, 32); // block align
buffer.writeUInt16LE(16, 34); // bits per sample
buffer.write('data', 36);
buffer.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < NUM_SAMPLES; i++) {
  const sL = Math.max(-1, Math.min(1, left[i] * scale));
  const sR = Math.max(-1, Math.min(1, right[i] * scale));
  buffer.writeInt16LE(Math.round(sL * 32767), offset);
  buffer.writeInt16LE(Math.round(sR * 32767), offset + 2);
  offset += 4;
}

fs.mkdirSync(path.dirname(OUT_PATH), {recursive: true});
fs.writeFileSync(OUT_PATH, buffer);
console.log(
  `Generated soundtrack: ${OUT_PATH} (${DURATION_SEC}s, 48kHz stereo, peak=${(peak * scale).toFixed(3)})`,
);
