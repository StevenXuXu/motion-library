import {mkdirSync, writeFileSync} from 'node:fs';

const rate = 48000;
const seconds = 34;
const output = Buffer.alloc(44 + seconds * rate * 4);
const audioDir = new URL('../public/audio/', import.meta.url);
const tau = Math.PI * 2;
const sin = (cycles) => Math.sin(tau * cycles);
const clamp = (value) => Math.max(0, Math.min(1, value));

output.write('RIFF');
output.writeUInt32LE(output.length - 8, 4);
output.write('WAVEfmt ', 8);
output.writeUInt32LE(16, 16);
output.writeUInt16LE(1, 20);
output.writeUInt16LE(2, 22);
output.writeUInt32LE(rate, 24);
output.writeUInt32LE(rate * 4, 28);
output.writeUInt16LE(4, 32);
output.writeUInt16LE(16, 34);
output.write('data', 36);
output.writeUInt32LE(output.length - 44, 40);

const bells = [
  [0.2, 293.66], [1.9, 440], [3.15, 523.25],
  [5.01, 349.23], [9.51, 440], [14.01, 523.25],
  [18.51, 196], [22.3, 261.63], [24.5, 587.33],
  [25.2, 783.99], [26.24, 659.26], [27.95, 880],
  [29.45, 783.99], [31.5, 587.33],
];
const cuts = [5, 9.5, 14, 18.5, 24.5, 31.5];
let random = 84392;
let water = 0;
let deep = 0;
for (let i = 0; i < seconds * rate; i++) {
  const t = i / rate;
  const inFilm = clamp(t / 0.9) * clamp((seconds - t) / 1.5);
  const tension = clamp((t - 17.6) / 3.8) * clamp((25.5 - t) / 3.2);
  const reveal = clamp((t - 24.4) / 1.2) * clamp((33.9 - t) / 3.6);
  random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
  water = water * 0.91 + 0.09 * (random / 2147483648 - 1);
  deep = deep * 0.99 + water * 0.01;

  let center = (0.037 + tension * 0.025) * sin(36.7 * t + 0.11 * sin(t * 0.33));
  center += (0.020 + reveal * 0.026) * sin(73.42 * t + 0.13 * sin(t * 0.19));
  center += 0.012 * sin(110.09 * t) * (0.43 + 0.57 * sin(t * 0.23) ** 2);
  center += deep * (0.17 + tension * 0.29);
  let sides = 0.007 * (sin(146.83 * t) - sin(147.06 * t));

  for (const [at, pitch] of bells) {
    const age = t - at;
    if (age < 0 || age > 3.8) continue;
    const gain = clamp(age * 76) * Math.exp(-age * 2.3);
    center += gain * (0.041 * sin(pitch * age) + 0.013 * sin(pitch * 2.01 * age));
    sides += 0.011 * gain * sin(pitch * 1.503 * age);
  }
  for (const at of cuts) {
    const age = t - at;
    if (age < -0.3 || age > 0.75) continue;
    const sweep = Math.exp(-((age * 7.2) ** 2));
    center += water * 0.23 * sweep;
    if (age >= 0) center += 0.083 * sin(45 * age + 1.6 * (1 - Math.exp(-age * 20))) * Math.exp(-age * 6.1) * clamp(age * 145);
  }
  if (t > 18.5 && t < 24.5) {
    const beat = (t - 18.5) * 1.7 % 1;
    center += tension * 0.052 * sin(46 * t) * clamp(beat * 38) * Math.exp(-beat * 8);
  }
  for (const side of [0, 1]) {
    const value = (center + (side ? sides : -sides)) * inFilm;
    output.writeInt16LE(Math.round(Math.max(-1, Math.min(1, value * 1.8)) * 32767), 44 + i * 4 + side * 2);
  }
}

mkdirSync(audioDir, {recursive: true});
writeFileSync(new URL('bait-ball.wav', audioDir), output);
