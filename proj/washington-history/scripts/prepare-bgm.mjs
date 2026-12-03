import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FPS, NARRATION, SHOTS, TOTAL_FRAMES} from '../src/timeline.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const audioDir = path.join(root, 'public/audio');
const dataDir = path.join(root, 'src/data');
const renderSwift = path.join(root, 'scripts/render-score.swift');
const bgmOut = path.join(audioDir, 'bgm.m4a');
const bgmManifestPath = path.join(audioDir, 'bgm-manifest.json');
const envelopePath = path.join(dataDir, 'bgm-envelope.json');
const force = process.argv.includes('--force');

const SAMPLE_RATE = 48000;
const DURATION_SEC = TOTAL_FRAMES / FPS; // 64.0s
const SCORE_REVISION = 2;
const BPM = 60; // 1.000s per beat (30 frames exact), eighth-note pulse = 0.500s (15 frames exact)

// Note name to MIDI helper (e.g. "D4" -> 62, "F#3" -> 54, "Bb3" -> 58)
const NOTE_BASE = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const midi = (name) => {
  const m = /^([A-G])([#b]?)(-?\d+)$/.exec(name);
  if (!m) throw new Error(`Invalid note name: ${name}`);
  const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return (Number(m[3]) + 1) * 12 + NOTE_BASE[m[1]] + accidental;
};

// Deterministic hash for subtle human velocity shading (no Math.random)
const shade = (seed, span = 4) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return Math.round(((x - Math.floor(x)) * 2 - 1) * span);
};

const clampMidi = (v, lo = 1, hi = 127) => Math.max(lo, Math.min(hi, Math.round(v)));

// Measure narration speech windows from actual rendered narration files if available
const detectSpeechWindows = async () => {
  const windows = [];
  for (const clip of NARRATION) {
    const file = path.join(audioDir, `${clip.id}.m4a`);
    const startSec = clip.from / FPS;
    try {
      const raw = execFileSync('ffmpeg', [
        '-v',
        'error',
        '-i',
        file,
        '-ac',
        '1',
        '-ar',
        '1000',
        '-f',
        's16le',
        '-',
      ]);
      const sampleCount = Math.floor(raw.length / 2);
      const win = 50; // 50ms
      let cur = null;
      for (let i = 0; i < sampleCount; i += win) {
        const end = Math.min(sampleCount, i + win);
        let sumSq = 0;
        for (let j = i; j < end; j++) {
          const s = raw.readInt16LE(j * 2) / 32768;
          sumSq += s * s;
        }
        const rms = Math.sqrt(sumSq / Math.max(1, end - i));
        const db = 20 * Math.log10(Math.max(rms, 1e-6));
        const t = i / 1000;
        if (db > -36) {
          if (!cur) cur = [t, t + 0.05];
          else cur[1] = t + 0.05;
        } else if (cur && t - cur[1] >= 0.45) {
          windows.push([startSec + cur[0], startSec + cur[1]]);
          cur = null;
        }
      }
      if (cur) windows.push([startSec + cur[0], startSec + cur[1]]);
    } catch {
      // Fallback to declared timeline window if narration file is not yet generated
      windows.push([startSec, startSec + clip.duration / FPS - 0.15]);
    }
  }
  return windows;
};

// Build the 6-act neoclassical documentary chamber score synced directly to SHOTS & NARRATION
const buildScore = () => {
  const T = {
    intro: SHOTS.intro.from / FPS,            // 0.0s
    capitolHop: SHOTS.capitol.from / FPS,     // 6.0s
    capitolHit: (SHOTS.capitol.from + 90) / FPS, // 9.0s
    monumentHop: SHOTS.monument.from / FPS,   // 18.0s
    monumentHit: (SHOTS.monument.from + 90) / FPS, // 21.0s
    whitehouseHop: SHOTS.whitehouse.from / FPS, // 31.0s
    whitehouseHit: (SHOTS.whitehouse.from + 90) / FPS, // 34.0s
    lincolnHop: SHOTS.lincoln.from / FPS,     // 44.0s
    lincolnHit: (SHOTS.lincoln.from + 90) / FPS, // 47.0s
    outroPull: SHOTS.outro.from / FPS,        // 57.0s
    outroReveal: (SHOTS.outro.from + 90) / FPS, // 60.0s
    end: DURATION_SEC,                        // 64.0s
  };

  const piano = [];
  const pianoCC = [];
  const strings = [];
  const stringsCC = [];
  const cello = [];
  const celloCC = [];
  const harp = [];
  const horn = [];
  const hornCC = [];
  const celesta = [];
  const timpani = [];

  const addNote = (arr, time, duration, noteName, velocity, seed = 1) => {
    if (time >= DURATION_SEC - 0.15) return;
    const d = Math.min(duration, DURATION_SEC - 0.08 - time);
    if (d <= 0.04) return;
    arr.push({
      time: Number(time.toFixed(4)),
      duration: Number(d.toFixed(4)),
      midi: midi(noteName),
      velocity: clampMidi(velocity + shade(seed + time * 13, 3), 18, 118),
    });
  };

  const addChord = (arr, time, duration, noteNames, velocity, strum = 0.0) => {
    noteNames.forEach((n, idx) => {
      addNote(arr, time + idx * strum, duration - idx * strum * 0.5, n, velocity - idx * 2, idx + 1);
    });
  };

  const addSustain = (ccArr, time, down) => {
    ccArr.push({time: Number(time.toFixed(4)), cc: 64, value: down ? 127 : 0});
  };

  const addCurve = (ccArr, t0, t1, v0, v1, steps = 16, shape = 'linear') => {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const t = t0 + (t1 - t0) * u;
      let f = u;
      if (shape === 'swell') f = Math.sin(Math.PI * u) ** 2;
      else if (shape === 'ease') f = u * u * (3 - 2 * u);
      const val = shape === 'swell' ? v0 + (v1 - v0) * f : v0 + (v1 - v0) * f;
      ccArr.push({time: Number(t.toFixed(4)), cc: 11, value: clampMidi(val, 24, 125)});
    }
  };

  // Helper: flowing chamber piano arpeggio across a chord span
  const addPianoArp = (t0, beats, pattern, vel = 54, step = 0.5) => {
    addSustain(pianoCC, t0 + 0.02, true);
    const count = Math.round(beats / step);
    for (let i = 0; i < count; i++) {
      const t = t0 + i * step;
      const note = pattern[i % pattern.length];
      const accent = i === 0 ? 7 : i % 2 === 0 ? 2 : -4;
      addNote(piano, t, step * 1.85, note, vel + accent, i + 10);
    }
    addSustain(pianoCC, t0 + beats - 0.06, false);
  };

  // Helper: rising harp sweep timed to a camera transit hop
  const addHarpSweep = (t0, dur, notes, velStart = 44, velEnd = 74) => {
    const step = dur / notes.length;
    notes.forEach((n, i) => {
      const u = i / Math.max(1, notes.length - 1);
      const v = velStart + (velEnd - velStart) * u;
      addNote(harp, t0 + i * step, Math.max(1.4, dur - i * step + 0.8), n, v, i + 50);
    });
  };

  // =========================================================================
  // ACT 0: INTRO (0.0s - 6.0s) — Panoramic Atlas Reveal (Dadd9 -> A/C# -> Gmaj7)
  // =========================================================================
  // Soft atmospheric string bed enters smoothly
  addCurve(stringsCC, 0.0, 2.2, 28, 72, 14, 'ease');
  addCurve(stringsCC, 2.2, 5.0, 72, 62, 10, 'linear');
  addChord(strings, 0.05, 3.9, ['D4', 'F#4', 'A4', 'E5'], 54);
  addChord(strings, 4.0, 2.05, ['D4', 'G4', 'B4', 'D5'], 56);

  // Warm cello pedal
  addCurve(celloCC, 0.0, 2.0, 30, 68, 10, 'ease');
  addNote(cello, 0.05, 3.95, 'D2', 58);
  addNote(cello, 4.0, 2.0, 'G2', 56);

  // Opening delicate piano motif (gives voice space between 1.05s - 4.45s)
  addSustain(pianoCC, 0.02, true);
  addNote(piano, 0.06, 2.5, 'D3', 58);
  addNote(piano, 0.14, 2.4, 'A3', 54);
  addNote(piano, 0.24, 1.9, 'F#4', 62);
  addNote(piano, 0.75, 1.4, 'E4', 54);
  addNote(piano, 1.5, 1.6, 'D4', 50);
  addNote(piano, 2.5, 1.6, 'A4', 52);
  addNote(piano, 3.5, 1.2, 'F#4', 50);
  addSustain(pianoCC, 3.95, false);

  // Anticipatory lift (4.0s - 6.0s) after intro narration ends at 4.45s
  addSustain(pianoCC, 4.02, true);
  addNote(piano, 4.0, 1.9, 'G3', 54);
  addNote(piano, 4.5, 1.5, 'D4', 54);
  addNote(piano, 5.0, 1.2, 'B4', 58);
  addNote(piano, 5.5, 0.9, 'A4', 62);
  addSustain(pianoCC, 5.94, false);
  addHarpSweep(4.8, 1.2, ['G3', 'B3', 'D4', 'F#4', 'A4', 'D5'], 42, 62);

  // =========================================================================
  // ACT 1: CAPITOL (6.0s - 18.0s) — 1793 Founding the Republic
  // =========================================================================
  // TRANSIT DIVE (6.0s - 9.0s): Camera swoops 5500m -> 510m to the Capitol Dome!
  addCurve(stringsCC, 6.0, 8.95, 68, 108, 18, 'ease');
  addChord(strings, 6.0, 1.5, ['G3', 'B3', 'D4', 'F#4', 'B4'], 66);
  addChord(strings, 7.5, 1.5, ['A3', 'C#4', 'E4', 'A4', 'C#5'], 74);
  addNote(cello, 6.0, 1.5, 'G2', 66);
  addNote(cello, 7.5, 1.5, 'A2', 72);
  addPianoArp(6.0, 1.5, ['G3', 'D4', 'B4'], 62, 0.5);
  addPianoArp(7.5, 1.5, ['A3', 'E4', 'C#5'], 66, 0.5);
  addHarpSweep(6.2, 2.75, ['G3', 'A3', 'B3', 'D4', 'E4', 'F#4', 'A4', 'B4', 'C#5', 'E5'], 46, 74);
  // Subtle timpani swell into arrival
  addNote(timpani, 8.5, 0.5, 'A2', 42);

  // ARRIVAL DOWNBEAT (9.0s, f270): Capitol locks into frame & Card 01 enters!
  addNote(timpani, 9.0, 1.6, 'D2', 62);
  addNote(cello, 9.0, 3.0, 'D2', 72);
  addCurve(celloCC, 9.0, 12.0, 86, 62, 12, 'ease');
  addCurve(stringsCC, 9.0, 10.2, 102, 64, 12, 'ease');
  addChord(strings, 9.0, 3.0, ['D4', 'F#4', 'A4', 'D5'], 68);
  // Noble French Horn welcoming fifth (A3 -> D4) right on Capitol landing
  addCurve(hornCC, 8.95, 11.4, 58, 86, 12, 'swell');
  addNote(horn, 9.0, 1.0, 'A3', 64);
  addNote(horn, 10.0, 2.2, 'D4', 60);
  // Piano stately arrival chord
  addSustain(pianoCC, 9.02, true);
  addChord(piano, 9.0, 2.8, ['D3', 'A3', 'F#4', 'A4'], 72, 0.03);
  addNote(piano, 10.5, 1.4, 'E4', 50);
  addNote(piano, 11.0, 1.2, 'F#4', 52);
  addSustain(pianoCC, 11.94, false);

  // Capitol dwell progression (12.0s - 18.0s): A/C# -> Bm7 -> Gmaj7
  addCurve(stringsCC, 12.0, 18.0, 62, 70, 12, 'linear');
  addChord(strings, 12.0, 2.0, ['C#4', 'E4', 'A4', 'E5'], 54);
  addChord(strings, 14.0, 2.0, ['B3', 'D4', 'F#4', 'A4'], 56);
  addChord(strings, 16.0, 2.0, ['B3', 'D4', 'G4', 'B4'], 60);
  addNote(cello, 12.0, 2.0, 'C#3', 58);
  addNote(cello, 14.0, 2.0, 'B2', 60);
  addNote(cello, 16.0, 2.0, 'G2', 62);
  addPianoArp(12.0, 2.0, ['C#3', 'A3', 'E4', 'A4'], 48, 0.5);
  addPianoArp(14.0, 2.0, ['B2', 'F#3', 'D4', 'F#4'], 50, 0.5);
  addPianoArp(16.0, 2.0, ['G3', 'D4', 'B4', 'A4'], 54, 0.5);
  // Delicate chime in narration pause around 13.6s ("1793..." -> "1800...")
  addNote(celesta, 13.75, 1.4, 'A5', 46);

  // =========================================================================
  // ACT 2: WASHINGTON MONUMENT (18.0s - 31.0s) — 1884 Rising Obelisk
  // =========================================================================
  // TRANSIT HOP (18.0s - 21.0s): Camera lifts +650m over the Mall!
  addCurve(stringsCC, 18.0, 20.95, 70, 112, 18, 'ease');
  addChord(strings, 18.0, 1.0, ['E4', 'G4', 'B4', 'D5'], 68);
  addChord(strings, 19.0, 1.0, ['F#4', 'A4', 'C#5', 'E5'], 74);
  addChord(strings, 20.0, 1.0, ['G4', 'B4', 'D5', 'F#5'], 80);
  addNote(cello, 18.0, 1.0, 'E2', 66);
  addNote(cello, 19.0, 1.0, 'F#2', 70);
  addNote(cello, 20.0, 1.0, 'G2', 74);
  addPianoArp(18.0, 1.0, ['E3', 'B3'], 60, 0.5);
  addPianoArp(19.0, 1.0, ['F#3', 'C#4'], 64, 0.5);
  addPianoArp(20.0, 1.0, ['G3', 'D4'], 68, 0.5);
  // Upward soaring harp + celesta mirroring the 169m obelisk
  addHarpSweep(18.15, 2.75, ['E3', 'G3', 'B3', 'D4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5'], 48, 76);
  addNote(celesta, 19.5, 1.2, 'E5', 52);
  addNote(celesta, 20.0, 1.2, 'F#5', 56);
  addNote(celesta, 20.5, 1.2, 'A5', 60);
  addNote(timpani, 20.5, 0.5, 'A2', 44);

  // ARRIVAL DOWNBEAT (21.0s, f630): Obelisk locks in & Card 02 enters!
  addNote(timpani, 21.0, 1.5, 'D2', 60);
  addNote(celesta, 21.0, 2.2, 'D6', 64); // Spire crystalline glint
  addNote(celesta, 21.25, 1.8, 'A5', 48);
  addCurve(stringsCC, 21.0, 22.4, 106, 66, 12, 'ease');
  addChord(strings, 21.0, 3.0, ['F#4', 'A4', 'D5', 'F#5'], 68);
  addNote(cello, 21.0, 3.0, 'F#2', 68);
  addSustain(pianoCC, 21.02, true);
  addChord(piano, 21.0, 2.6, ['D3', 'F#3', 'A4', 'D5'], 70, 0.03);
  addNote(piano, 22.0, 1.4, 'B4', 52);
  addNote(piano, 23.0, 1.4, 'A4', 50);
  addSustain(pianoCC, 23.94, false);

  // Monument dwell (24.0s - 31.0s): Gmaj7 -> A6 -> Bm7 -> F#m7 (29.5s-31.0s bridge)
  addCurve(stringsCC, 24.0, 29.0, 62, 68, 12, 'linear');
  addCurve(stringsCC, 29.0, 31.0, 68, 82, 10, 'ease');
  addChord(strings, 24.0, 2.0, ['G3', 'B3', 'D4', 'F#4'], 56);
  addChord(strings, 26.0, 2.0, ['A3', 'C#4', 'E4', 'F#4'], 58);
  addChord(strings, 28.0, 1.5, ['B3', 'D4', 'F#4', 'A4'], 58);
  addChord(strings, 29.5, 1.5, ['A3', 'C#4', 'F#4', 'A4'], 64);
  addNote(cello, 24.0, 2.0, 'G2', 58);
  addNote(cello, 26.0, 2.0, 'A2', 60);
  addNote(cello, 28.0, 1.5, 'B2', 60);
  addNote(cello, 29.5, 1.5, 'F#2', 62);
  addPianoArp(24.0, 2.0, ['G3', 'D4', 'F#4', 'B4'], 48, 0.5);
  addPianoArp(26.0, 2.0, ['A3', 'E4', 'F#4', 'C#5'], 50, 0.5);
  addPianoArp(28.0, 1.5, ['B2', 'F#3', 'D4'], 50, 0.5);
  addPianoArp(29.5, 1.5, ['F#3', 'C#4', 'A4'], 56, 0.5);
  // Subtle accent at 27.3s ("次年举行落成典礼")
  addNote(celesta, 27.3, 1.4, 'F#5', 46);

  // =========================================================================
  // ACT 3: THE WHITE HOUSE (31.0s - 44.0s) — 1800 Adams / 1814 Fire & Rebirth
  // =========================================================================
  // TRANSIT HOP (31.0s - 34.0s): Camera lifts +530m turning North!
  addCurve(stringsCC, 31.0, 33.95, 76, 108, 16, 'ease');
  addChord(strings, 31.0, 1.5, ['E4', 'G4', 'B4', 'D5'], 68);
  addChord(strings, 32.5, 1.5, ['F#4', 'A4', 'C#5', 'E5'], 74);
  addNote(cello, 31.0, 1.5, 'E2', 68);
  addNote(cello, 32.5, 1.5, 'F#2', 72);
  addPianoArp(31.0, 1.5, ['E3', 'B3', 'G4'], 60, 0.5);
  addPianoArp(32.5, 1.5, ['F#3', 'C#4', 'A4'], 64, 0.5);
  addHarpSweep(31.2, 2.7, ['E3', 'G3', 'B3', 'D4', 'F#4', 'A4', 'C#5', 'E5'], 46, 72);
  addNote(timpani, 33.5, 0.5, 'F#2', 42);

  // ARRIVAL DOWNBEAT (34.0s, f1020): White House locks in & Card 03 enters (Poised Bm9)!
  addNote(timpani, 34.0, 1.6, 'B1', 58);
  addCurve(stringsCC, 34.0, 35.4, 100, 62, 12, 'ease');
  addChord(strings, 34.0, 3.0, ['B3', 'D4', 'F#4', 'C#5'], 64);
  addNote(cello, 34.0, 3.0, 'B2', 68);
  addSustain(pianoCC, 34.02, true);
  addChord(piano, 34.0, 2.6, ['B2', 'F#3', 'D4', 'C#5'], 68, 0.03);
  addNote(piano, 35.5, 1.3, 'B4', 50);
  addNote(piano, 36.25, 1.2, 'A4', 48);
  addSustain(pianoCC, 36.94, false);

  // 37.0s - 39.0s: Adams presidency ("首位入住的总统") — dignified F#m7
  addChord(strings, 37.0, 2.0, ['A3', 'C#4', 'F#4', 'A4'], 56);
  addNote(cello, 37.0, 2.0, 'F#2', 60);
  addPianoArp(37.0, 2.0, ['F#3', 'C#4', 'A4', 'F#4'], 48, 0.5);

  // 39.0s - 41.8s: DRAMATIC SHADOW — "一八一四年，建筑遭英军纵火" (38.95s - 41.6s)
  addCurve(stringsCC, 39.0, 41.6, 62, 84, 14, 'ease');
  addChord(strings, 39.0, 1.5, ['G3', 'B3', 'E4', 'G4'], 62);    // Em
  addChord(strings, 40.5, 1.3, ['E3', 'A3', 'C4', 'E4'], 66);   // Am poignant historical gravity
  // Deep poignant cello line + soft timpani heartbeat
  addCurve(celloCC, 39.0, 41.6, 68, 90, 12, 'ease');
  addNote(cello, 39.0, 1.5, 'E2', 70);
  addNote(cello, 40.5, 1.3, 'A2', 72);
  addNote(timpani, 39.0, 1.2, 'E2', 50);
  addNote(timpani, 40.5, 1.1, 'A2', 54);
  addSustain(pianoCC, 39.02, true);
  addNote(piano, 39.0, 1.4, 'E3', 56);
  addNote(piano, 39.5, 1.2, 'G4', 54);
  addNote(piano, 40.0, 1.2, 'F#4', 52);
  addNote(piano, 40.5, 1.3, 'A2', 58);
  addNote(piano, 41.0, 1.0, 'E4', 54);
  addSustain(pianoCC, 41.75, false);

  // 41.8s - 44.0s: WARM REBIRTH — "随后重建" (41.9s - 42.55s) -> lift toward Lincoln!
  addCurve(stringsCC, 41.8, 44.0, 74, 88, 12, 'ease');
  addChord(strings, 41.8, 1.2, ['G3', 'B3', 'D4', 'G4'], 64);    // Warm G major rebirth!
  addChord(strings, 43.0, 1.0, ['A3', 'C#4', 'E4', 'A4'], 68);   // A major bright resolve
  addNote(cello, 41.8, 1.2, 'G2', 66);
  addNote(cello, 43.0, 1.0, 'A2', 68);
  addPianoArp(41.8, 1.2, ['G3', 'D4', 'B4'], 56, 0.4);
  addPianoArp(43.0, 1.0, ['A3', 'E4', 'C#5'], 60, 0.5);
  addNote(celesta, 42.0, 1.5, 'B5', 50);

  // =========================================================================
  // ACT 4: LINCOLN MEMORIAL (44.0s - 57.0s) — 1922 Temple & 1963 MLK Dream (CLIMAX)
  // =========================================================================
  // TRANSIT HOP (44.0s - 47.0s): Longest, highest arc (+700m) over Reflecting Pool!
  addCurve(stringsCC, 44.0, 46.95, 84, 120, 18, 'ease');
  addChord(strings, 44.0, 1.0, ['G3', 'B3', 'D4', 'G4', 'B4'], 74);
  addChord(strings, 45.0, 1.0, ['A3', 'D4', 'F#4', 'A4', 'D5'], 80);
  addChord(strings, 46.0, 1.0, ['A3', 'C#4', 'E4', 'G4', 'C#5'], 84);
  addNote(cello, 44.0, 1.0, 'G2', 74);
  addNote(cello, 45.0, 1.0, 'F#2', 78);
  addNote(cello, 46.0, 1.0, 'A2', 82);
  // Noble French Horn soaring motif across the Reflecting Pool
  addCurve(hornCC, 44.0, 47.2, 66, 102, 16, 'ease');
  addNote(horn, 44.0, 1.0, 'B3', 66);
  addNote(horn, 45.0, 1.0, 'D4', 72);
  addNote(horn, 46.0, 1.0, 'E4', 76);
  addPianoArp(44.0, 1.0, ['G3', 'D4'], 64, 0.5);
  addPianoArp(45.0, 1.0, ['F#3', 'D4'], 68, 0.5);
  addPianoArp(46.0, 1.0, ['A3', 'E4'], 72, 0.5);
  addHarpSweep(44.1, 2.8, ['G3', 'B3', 'D4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5'], 52, 82);
  addNote(timpani, 46.5, 0.5, 'A2', 52);

  // ARRIVAL DOWNBEAT (47.0s, f1410): Lincoln Memorial temple & Card 04!
  addNote(timpani, 47.0, 2.0, 'D2', 68);
  addNote(horn, 47.0, 2.6, 'F#4', 72);
  addCurve(hornCC, 47.0, 49.6, 94, 52, 12, 'ease');
  addCurve(stringsCC, 47.0, 48.6, 114, 72, 14, 'ease');
  addChord(strings, 47.0, 3.5, ['D4', 'F#4', 'A4', 'E5'], 74);
  addNote(cello, 47.0, 3.5, 'D2', 76);
  addSustain(pianoCC, 47.02, true);
  addChord(piano, 47.0, 3.0, ['D2', 'D3', 'A3', 'F#4', 'D5'], 76, 0.03);
  addNote(piano, 48.5, 1.6, 'E4', 52);
  addNote(piano, 49.5, 1.4, 'F#4', 54);
  addSustain(pianoCC, 50.44, false);

  // 50.5s - 57.0s: EMOTIONAL CLIMAX — "1963年，马丁·路德·金在这里发表《我有一个梦想》演讲"
  addCurve(stringsCC, 50.5, 55.0, 72, 96, 16, 'ease');
  addCurve(stringsCC, 55.0, 57.0, 96, 104, 10, 'linear');
  addChord(strings, 50.5, 2.0, ['G3', 'B3', 'D4', 'F#4', 'B4'], 66);  // Gmaj7 heartfelt lift
  addChord(strings, 52.5, 1.5, ['F#3', 'A3', 'D4', 'F#4', 'A4'], 70); // D/F#
  addChord(strings, 54.0, 1.5, ['G3', 'B3', 'E4', 'G4', 'B4'], 72);   // Em7
  addChord(strings, 55.5, 1.5, ['A3', 'C#4', 'E4', 'A4', 'C#5'], 76); // Aadd9
  addNote(cello, 50.5, 2.0, 'G2', 68);
  addNote(cello, 52.5, 1.5, 'F#2', 70);
  addNote(cello, 54.0, 1.5, 'E2', 72);
  addNote(cello, 55.5, 1.5, 'A2', 74);
  // Warm French Horn emotional halo under MLK climax
  addCurve(hornCC, 50.5, 55.5, 48, 78, 14, 'swell');
  addNote(horn, 50.5, 2.0, 'D4', 58);
  addNote(horn, 52.5, 1.5, 'F#4', 62);
  addNote(horn, 54.0, 1.5, 'G4', 64);
  addNote(horn, 55.5, 1.5, 'E4', 62);
  addPianoArp(50.5, 2.0, ['G3', 'D4', 'B4', 'F#4'], 54, 0.5);
  addPianoArp(52.5, 1.5, ['F#3', 'D4', 'A4'], 56, 0.5);
  addPianoArp(54.0, 1.5, ['E3', 'B3', 'G4'], 58, 0.5);
  addPianoArp(55.5, 1.5, ['A3', 'E4', 'C#5'], 62, 0.5);
  addNote(celesta, 53.0, 1.8, 'A5', 52);

  // =========================================================================
  // ACT 5: PANORAMIC OUTRO (57.0s - 64.0s) — "历史，仍在这里回响。"
  // =========================================================================
  // GRAND PULL-BACK ASCENT (57.0s - 60.0s): No narration! Camera soars 270m -> 5250m!
  addCurve(stringsCC, 57.0, 59.95, 96, 124, 18, 'ease');
  addChord(strings, 57.0, 1.0, ['G3', 'B3', 'D4', 'G4', 'B4'], 78);
  addChord(strings, 58.0, 1.0, ['F#3', 'A3', 'D4', 'F#4', 'A4'], 82);
  addChord(strings, 59.0, 1.0, ['A3', 'D4', 'E4', 'G4', 'C#5'], 86); // A7sus4 -> A7
  addNote(cello, 57.0, 1.0, 'G2', 78);
  addNote(cello, 58.0, 1.0, 'F#2', 80);
  addNote(cello, 59.0, 1.0, 'A2', 84);
  addCurve(hornCC, 57.0, 60.2, 68, 98, 16, 'ease');
  addNote(horn, 57.0, 1.0, 'D4', 70);
  addNote(horn, 58.0, 1.0, 'F#4', 74);
  addNote(horn, 59.0, 1.0, 'E4', 78);
  addPianoArp(57.0, 1.0, ['G3', 'D4'], 68, 0.5);
  addPianoArp(58.0, 1.0, ['F#3', 'D4'], 70, 0.5);
  addPianoArp(59.0, 1.0, ['A3', 'E4'], 74, 0.5);
  addHarpSweep(57.1, 2.85, ['G3', 'A3', 'B3', 'D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5'], 54, 84);
  addNote(timpani, 59.5, 0.5, 'A2', 52);

  // GRAND RESOLUTION (60.0s, f1800): Panoramic map locks & 4 Landmark Tags stagger-reveal!
  addNote(timpani, 60.0, 2.5, 'D2', 66);
  addCurve(stringsCC, 60.0, 63.8, 114, 24, 24, 'ease');
  addChord(strings, 60.0, 3.85, ['D4', 'F#4', 'A4', 'D5', 'E5'], 74);
  addCurve(celloCC, 60.0, 63.8, 86, 22, 20, 'ease');
  addNote(cello, 60.0, 3.85, 'D2', 74);
  addCurve(hornCC, 60.0, 62.6, 86, 24, 14, 'ease');
  addNote(horn, 60.0, 2.6, 'D4', 68);

  // 4 ascending harp & celesta pings synchronized 1-to-1 with the 4 landmark labels!
  // Frames 1800, 1806, 1812, 1818 => 60.00s, 60.20s, 60.40s, 60.60s
  const pinNotes = [
    {t: 60.0, harpNote: 'D4', bellNote: 'D5', vel: 64},
    {t: 60.2, harpNote: 'F#4', bellNote: 'F#5', vel: 66},
    {t: 60.4, harpNote: 'A4', bellNote: 'A5', vel: 68},
    {t: 60.6, harpNote: 'D5', bellNote: 'D6', vel: 72},
  ];
  for (const [idx, p] of pinNotes.entries()) {
    addNote(harp, p.t, 3.0 - idx * 0.2, p.harpNote, p.vel, idx + 80);
    addNote(celesta, p.t, 2.8 - idx * 0.2, p.bellNote, p.vel - 6, idx + 90);
  }

  // Final warm resonant piano cadence & echoing memory ("历史，仍在这座城市中回响")
  addSustain(pianoCC, 60.02, true);
  addChord(piano, 60.0, 3.7, ['D2', 'D3', 'A3', 'F#4', 'A4'], 72, 0.03);
  addNote(piano, 61.5, 2.2, 'E5', 46);
  addNote(piano, 62.25, 1.6, 'F#5', 42);
  addNote(piano, 63.0, 0.9, 'D5', 36);
  addSustain(pianoCC, 63.85, false);

  return {
    sampleRate: SAMPLE_RATE,
    durationSec: DURATION_SEC + 0.5, // small tail before crisp master fade to 64.0s
    reverbWet: 34,
    tracks: [
      {
        id: 'piano',
        program: 0, // Acoustic Grand Piano
        volume: 1.55,
        pan: -0.14,
        lowpassHz: 4600, // Warm felt-piano tone
        highpassHz: 55,
        warmBoostDb: 2.0,
        notes: piano,
        controls: pianoCC,
      },
      {
        id: 'strings',
        program: 49, // Slow Strings / Chamber Legato
        volume: 0.68,
        pan: 0.16,
        lowpassHz: 3400, // Silky velvety orchestral sheen, zero GM fizz
        highpassHz: 110,
        warmBoostDb: 2.0,
        notes: strings,
        controls: stringsCC,
      },
      {
        id: 'cello',
        program: 42, // Cello
        volume: 0.56,
        pan: -0.22,
        lowpassHz: 2200,
        highpassHz: 48,
        warmBoostDb: 2.5,
        notes: cello,
        controls: celloCC,
      },
      {
        id: 'harp',
        program: 46, // Orchestral Harp
        volume: 0.92,
        pan: 0.28,
        lowpassHz: 5800,
        highpassHz: 140,
        warmBoostDb: 1.0,
        notes: harp,
        controls: [],
      },
      {
        id: 'horn',
        program: 60, // French Horn
        volume: 0.42,
        pan: -0.06,
        lowpassHz: 2000, // Mellow cinema brass warmth
        highpassHz: 85,
        warmBoostDb: 2.0,
        notes: horn,
        controls: hornCC,
      },
      {
        id: 'celesta',
        program: 8, // Celesta
        volume: 0.85,
        pan: 0.18,
        lowpassHz: 6800,
        highpassHz: 260,
        warmBoostDb: 0.0,
        notes: celesta,
        controls: [],
      },
      {
        id: 'timpani',
        program: 47, // Timpani (soft orchestral weight only)
        volume: 0.22,
        pan: 0.0,
        lowpassHz: 420, // Soft felt mallet resonance, no boom
        highpassHz: 38,
        warmBoostDb: 0.5,
        notes: timpani,
        controls: [],
      },
    ],
  };
};

// Apply smooth narration-aware ducking + studio warmth master + exact 64.0s trim
// and extract deterministic per-frame audio envelope for visual linkage.
const duckMasterAndAnalyze = (rawWavPath, speechWindows, outWavPath) => {
  const pcm = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      rawWavPath,
      '-t',
      String(DURATION_SEC),
      '-ac',
      '2',
      '-ar',
      String(SAMPLE_RATE),
      '-f',
      'f32le',
      '-',
    ],
    {maxBuffer: 64 * 1024 * 1024},
  );

  const totalSamples = Math.floor(DURATION_SEC * SAMPLE_RATE);
  const availSamples = Math.min(totalSamples, Math.floor(pcm.length / 8));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);
  for (let i = 0; i < availSamples; i++) {
    left[i] = pcm.readFloatLE(i * 8);
    right[i] = pcm.readFloatLE(i * 8 + 4);
  }

  // Compute smooth ducking gain curve (1.0 during transit/open music, 0.58 ≈ -4.7dB during narration)
  // Smooth lookahead attack (0.28s) and gentle release (0.58s) so it breathes like a film mixer.
  const DUCK_LEVEL = 0.58;
  const targetGain = new Float32Array(totalSamples);
  targetGain.fill(1.0);
  for (const [s0, s1] of speechWindows) {
    const a = Math.max(0, Math.floor((s0 - 0.22) * SAMPLE_RATE));
    const b = Math.min(totalSamples, Math.ceil((s1 + 0.18) * SAMPLE_RATE));
    for (let i = a; i < b; i++) targetGain[i] = DUCK_LEVEL;
  }

  // Smooth one-pole asymmetric follower (fast-ish duck down, gentle bloom back up)
  const attackCoeff = Math.exp(-1 / (0.28 * SAMPLE_RATE));
  const releaseCoeff = Math.exp(-1 / (0.58 * SAMPLE_RATE));
  let envGain = 1.0;
  let peakRaw = 0;
  for (let i = 0; i < totalSamples; i++) {
    const tgt = targetGain[i];
    const coeff = tgt < envGain ? attackCoeff : releaseCoeff;
    envGain = coeff * envGain + (1 - coeff) * tgt;
    const t = i / SAMPLE_RATE;
    const fadeIn = Math.min(1, t / 0.35);
    const fadeOut = Math.min(1, Math.max(0, (DURATION_SEC - t) / 1.5));
    // Smooth cosine fadeOut
    const fadeOutSmooth = 0.5 - 0.5 * Math.cos(Math.PI * fadeOut);
    const g = envGain * fadeIn * fadeOutSmooth;
    left[i] *= g;
    right[i] *= g;
    const ap = Math.max(Math.abs(left[i]), Math.abs(right[i]));
    if (ap > peakRaw) peakRaw = ap;
  }

  // Normalize cleanly so the mastered BGM sits harmoniously under -18 LUFS narration:
  // Target RMS around -22.5 dBFS (blooming during hops, gently cushioned under speech)
  let sumSq = 0;
  for (let i = 0; i < totalSamples; i++) {
    sumSq += 0.5 * (left[i] * left[i] + right[i] * right[i]);
  }
  const curRms = Math.sqrt(sumSq / totalSamples);
  const targetRms = 0.082; // ≈ -21.7 dBFS
  const scale = curRms > 1e-6 ? Math.min(targetRms / curRms, 0.56 / Math.max(peakRaw, 1e-6)) : 1.0;

  // Soft-knee gentle tape saturation & write 24-bit WAV
  const outBuf = Buffer.alloc(44 + totalSamples * 4);
  outBuf.write('RIFF', 0);
  outBuf.writeUInt32LE(36 + totalSamples * 4, 4);
  outBuf.write('WAVE', 8);
  outBuf.write('fmt ', 12);
  outBuf.writeUInt32LE(16, 16);
  outBuf.writeUInt16LE(1, 20);
  outBuf.writeUInt16LE(2, 22);
  outBuf.writeUInt32LE(SAMPLE_RATE, 24);
  outBuf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  outBuf.writeUInt16LE(4, 32);
  outBuf.writeUInt16LE(16, 34);
  outBuf.write('data', 36);
  outBuf.writeUInt32LE(totalSamples * 4, 40);

  let maxFinal = 0;
  let finalSq = 0;
  for (let i = 0; i < totalSamples; i++) {
    const l = Math.tanh(left[i] * scale * 1.08) / 1.08;
    const r = Math.tanh(right[i] * scale * 1.08) / 1.08;
    left[i] = l;
    right[i] = r;
    maxFinal = Math.max(maxFinal, Math.abs(l), Math.abs(r));
    finalSq += 0.5 * (l * l + r * r);
    outBuf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32767))), 44 + i * 4);
    outBuf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32767))), 44 + i * 4 + 2);
  }

  // Extract per-frame deterministic audio-reactive features (1920 frames)
  // Using lightweight 1-pole crossover filters + per-frame RMS so visuals truly follow the music.
  const samplesPerFrame = SAMPLE_RATE / FPS; // 1600 exact
  const rawEnergy = new Float32Array(TOTAL_FRAMES);
  const rawBass = new Float32Array(TOTAL_FRAMES);
  const rawMid = new Float32Array(TOTAL_FRAMES);
  const rawHigh = new Float32Array(TOTAL_FRAMES);
  const rawBands = Array.from({length: 5}, () => new Float32Array(TOTAL_FRAMES));

  // Simple 1-pole filter states for 4 crossover points: 180Hz, 450Hz, 1200Hz, 3000Hz
  const alpha = (hz) => 1 - Math.exp((-2 * Math.PI * hz) / SAMPLE_RATE);
  const a1 = alpha(180);
  const a2 = alpha(450);
  const a3 = alpha(1200);
  const a4 = alpha(3000);
  let lp1 = 0, lp2 = 0, lp3 = 0, lp4 = 0;

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(totalSamples, start + samplesPerFrame);
    let eSq = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0;
    for (let i = start; i < end; i++) {
      const m = 0.5 * (left[i] + right[i]);
      eSq += m * m;
      lp1 += a1 * (m - lp1);
      lp2 += a2 * (m - lp2);
      lp3 += a3 * (m - lp3);
      lp4 += a4 * (m - lp4);
      const s0 = lp1;
      const s1 = lp2 - lp1;
      const s2 = lp3 - lp2;
      const s3 = lp4 - lp3;
      const s4 = m - lp4;
      b0 += s0 * s0;
      b1 += s1 * s1;
      b2 += s2 * s2;
      b3 += s3 * s3;
      b4 += s4 * s4;
    }
    const n = Math.max(1, end - start);
    rawEnergy[f] = Math.sqrt(eSq / n);
    rawBass[f] = Math.sqrt(b0 / n);
    rawMid[f] = Math.sqrt((b1 + b2) / n);
    rawHigh[f] = Math.sqrt((b3 + b4) / n);
    rawBands[0][f] = Math.sqrt(b0 / n);
    rawBands[1][f] = Math.sqrt(b1 / n);
    rawBands[2][f] = Math.sqrt(b2 / n);
    rawBands[3][f] = Math.sqrt(b3 / n);
    rawBands[4][f] = Math.sqrt(b4 / n);
  }

  // Smooth & normalize each channel gently (perceptual gamma 0.65 so gentle dynamics remain visible)
  const smoothNorm = (arr, smoothFactor = 0.25) => {
    const sm = new Float32Array(arr.length);
    let prev = 0;
    let peak = 1e-6;
    for (let i = 0; i < arr.length; i++) {
      prev = prev * (1 - smoothFactor) + arr[i] * smoothFactor;
      sm[i] = prev;
      if (prev > peak) peak = prev;
    }
    return Array.from(sm, (v) => Number(Math.min(1, Math.pow(v / peak, 0.68)).toFixed(3)));
  };

  const energy = smoothNorm(rawEnergy, 0.22);
  const bass = smoothNorm(rawBass, 0.22);
  const shimmer = smoothNorm(rawHigh, 0.30);
  const bands = rawBands.map((b) => smoothNorm(b, 0.28));

  return {
    outBuf,
    stats: {
      peakDbfs: Number((20 * Math.log10(Math.max(maxFinal, 1e-6))).toFixed(2)),
      rmsDbfs: Number((20 * Math.log10(Math.max(Math.sqrt(finalSq / totalSamples), 1e-6))).toFixed(2)),
    },
    envelope: {
      fps: FPS,
      bpm: BPM,
      totalFrames: TOTAL_FRAMES,
      arrivalFrames: [
        SHOTS.capitol.from + 90,
        SHOTS.monument.from + 90,
        SHOTS.whitehouse.from + 90,
        SHOTS.lincoln.from + 90,
      ],
      outroPinFrames: [
        SHOTS.outro.from + 90,
        SHOTS.outro.from + 96,
        SHOTS.outro.from + 102,
        SHOTS.outro.from + 108,
      ],
      energy,
      bass,
      shimmer,
      bands,
    },
  };
};

const computeCacheKey = async (speechWindows) => {
  const hash = crypto.createHash('sha256');
  hash.update(String(SCORE_REVISION));
  hash.update(await fs.readFile(renderSwift));
  hash.update(await fs.readFile(fileURLToPath(import.meta.url)));
  hash.update(JSON.stringify({FPS, TOTAL_FRAMES, SHOTS, NARRATION, speechWindows}));
  return hash.digest('hex');
};

await fs.mkdir(audioDir, {recursive: true});
await fs.mkdir(dataDir, {recursive: true});

const speechWindows = await detectSpeechWindows();
const cacheKey = await computeCacheKey(speechWindows);

if (!force) {
  try {
    const prev = JSON.parse(await fs.readFile(bgmManifestPath, 'utf8'));
    if (prev.cacheKey === cacheKey) {
      await fs.access(bgmOut);
      await fs.access(envelopePath);
      console.log(`bgm: cached (${prev.durationSec}s, ${prev.stats.rmsDbfs} dBFS RMS, ${prev.stats.peakDbfs} dBFS peak)`);
      process.exit(0);
    }
  } catch {
    // Regenerate below
  }
}

const staging = await fs.mkdtemp(path.join(audioDir, '.bgm-'));
try {
  const score = buildScore();
  const scoreJson = path.join(staging, 'score.json');
  const rawWav = path.join(staging, 'raw.wav');
  const masterWav = path.join(staging, 'master.wav');
  const outM4a = path.join(staging, 'bgm.m4a');

  await fs.writeFile(scoreJson, JSON.stringify(score));
  console.log('bgm: rendering 7-track chamber orchestral score via macOS CoreAudio DLS…');
  execFileSync('swift', [renderSwift, scoreJson, rawWav], {stdio: 'inherit'});

  console.log('bgm: mastering, narration ducking & extracting per-frame visual envelope…');
  const {outBuf, stats, envelope} = duckMasterAndAnalyze(rawWav, speechWindows, masterWav);
  await fs.writeFile(masterWav, outBuf);

  // Subtle stereo warmth mastering EQ + encode 48kHz AAC 192kbps
  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    '-i',
    masterWav,
    '-af',
    'highpass=f=36,equalizer=f=220:t=q:w=1.1:g=1.4,equalizer=f=3200:t=q:w=1.4:g=-1.2,alimiter=limit=0.88:attack=5:release=60',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    String(SAMPLE_RATE),
    outM4a,
  ]);

  const finalDur = Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', outM4a],
      {encoding: 'utf8'},
    ).trim(),
  );

  const manifest = {
    id: 'bgm',
    title: 'Washington, D.C. — Chamber Documentary Score in D Major',
    bpm: BPM,
    durationSec: Number(finalDur.toFixed(3)),
    sampleRate: SAMPLE_RATE,
    codec: 'aac',
    bitrate: '192k',
    renderer: 'macOS CoreAudio AVAudioUnitSampler (gs_instruments.dls) + LargeHall2',
    tracks: score.tracks.map((t) => ({id: t.id, program: t.program, noteCount: t.notes.length})),
    speechDuckingWindows: speechWindows.map(([a, b]) => [Number(a.toFixed(2)), Number(b.toFixed(2))]),
    cues: {
      intro: 0.0,
      capitolHop: SHOTS.capitol.from / FPS,
      capitolArrival: (SHOTS.capitol.from + 90) / FPS,
      monumentHop: SHOTS.monument.from / FPS,
      monumentArrival: (SHOTS.monument.from + 90) / FPS,
      whitehouseHop: SHOTS.whitehouse.from / FPS,
      whitehouseArrival: (SHOTS.whitehouse.from + 90) / FPS,
      whitehouseFireShadow: 39.0,
      whitehouseRebuild: 41.8,
      lincolnHop: SHOTS.lincoln.from / FPS,
      lincolnArrival: (SHOTS.lincoln.from + 90) / FPS,
      lincolnClimax: 50.5,
      outroPullback: SHOTS.outro.from / FPS,
      outroPins: [60.0, 60.2, 60.4, 60.6],
    },
    stats,
    cacheKey,
    revision: SCORE_REVISION,
  };

  await fs.writeFile(path.join(staging, 'bgm-envelope.json'), JSON.stringify(envelope));
  await fs.writeFile(path.join(staging, 'bgm-manifest.json'), JSON.stringify(manifest, null, 2));

  await fs.rename(outM4a, bgmOut);
  await fs.rename(path.join(staging, 'bgm-envelope.json'), envelopePath);
  await fs.rename(path.join(staging, 'bgm-manifest.json'), bgmManifestPath);

  console.log(
    `bgm: ready -> public/audio/bgm.m4a (${finalDur.toFixed(2)}s, RMS ${stats.rmsDbfs} dBFS, Peak ${stats.peakDbfs} dBFS)`,
  );
} finally {
  await fs.rm(staging, {recursive: true, force: true});
}
