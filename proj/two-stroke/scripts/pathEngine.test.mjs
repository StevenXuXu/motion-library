import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBoundingBox,
  measurePathLength,
  morphPoints,
  pointsToSvgPath,
  resamplePath,
} from '../src/lib/pathEngine.ts';
import {
  BISON_EULER_LENGTH,
  BISON_EULER_PATH,
  BISON_ODD_VERTICES,
  BISON_STROKE1_LENGTH,
  BISON_STROKE1_PATH,
  BISON_STROKE2_LENGTH,
  BISON_STROKE2_PATH,
  DRAGONFLY_CIRCLE_PATH,
  DRAGONFLY_CLOVER_PATH,
  DRAGONFLY_LENGTH,
  DRAGONFLY_EULER_PATH,
  DRAGONFLY_MORPH_SAMPLES,
  DUCK_EULER_PATH,
  DUCK_LENGTH,
  DUCK_MORPH_SAMPLES,
  DUCK_ODD_VERTICES,
  FISH_EULER_LENGTH,
  FISH_EULER_PATH,
  FISH_ODD_VERTICES,
  FISH_STROKE1_LENGTH,
  FISH_STROKE1_PATH,
  FISH_STROKE2_LENGTH,
  FISH_STROKE2_REFINED_PATH,
  MORPH_SAMPLES,
  PIGEON_CLOSED_LENGTH,
  PIGEON_CLOSED_LOOP_PATH,
  PIGEON_EULER_LENGTH,
  PIGEON_EULER_PATH,
  PIGEON_ODD_VERTICES,
  PIGEON_OPEN_CURVE_PATH,
  PIGEON_OPEN_LENGTH,
} from '../src/lib/shapes.ts';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

test('pathEngine: resamplePath preserves length and endpoints', () => {
  const pts = resamplePath('M 0 0 L 100 0 L 100 100', 101);
  assert.equal(pts.length, 101);
  assert.ok(dist(pts[0], {x: 0, y: 0}) < 1e-6);
  assert.ok(dist(pts[50], {x: 100, y: 0}) < 1e-3);
  assert.ok(dist(pts[100], {x: 100, y: 100}) < 1e-6);
});

test('pathEngine: morphPoints honors exact boundaries t=0, t=0.5, t=1', () => {
  const a = DUCK_MORPH_SAMPLES.line;
  const b = DUCK_MORPH_SAMPLES.duck;
  assert.equal(a.length, MORPH_SAMPLES);
  assert.equal(b.length, MORPH_SAMPLES);

  const at0 = morphPoints(a, b, 0);
  const atMid = morphPoints(a, b, 0.5);
  const at1 = morphPoints(a, b, 1);

  assert.ok(dist(at0[0], a[0]) < 1e-6);
  assert.ok(dist(at1[MORPH_SAMPLES - 1], b[MORPH_SAMPLES - 1]) < 1e-6);
  assert.ok(
    Math.abs(atMid[10].x - (a[10].x + b[10].x) / 2) < 1e-6 &&
      Math.abs(atMid[10].y - (a[10].y + b[10].y) / 2) < 1e-6,
  );
  assert.ok(pointsToSvgPath(atMid).startsWith('M '));
});

test('Act 1 Duck: open Euler path starts & ends at exact odd vertices', () => {
  const pts = resamplePath(DUCK_EULER_PATH, 200);
  assert.ok(DUCK_LENGTH > 1500, `Duck length too small: ${DUCK_LENGTH}`);
  assert.ok(dist(pts[0], DUCK_ODD_VERTICES[0]) < 1);
  assert.ok(dist(pts[pts.length - 1], DUCK_ODD_VERTICES[1]) < 1);
  const box = getBoundingBox(pts);
  assert.ok(box.minX > 150 && box.maxX < 850 && box.minY > 100 && box.maxY < 900);
});

test('Act 2 Dragonfly: all 3 morph states are strictly closed 0-odd-vertex loops', () => {
  for (const [label, d] of [
    ['circle', DRAGONFLY_CIRCLE_PATH],
    ['clover', DRAGONFLY_CLOVER_PATH],
    ['dragonfly', DRAGONFLY_EULER_PATH],
  ]) {
    const pts = resamplePath(d, 200);
    assert.ok(
      dist(pts[0], pts[pts.length - 1]) < 1,
      `${label} loop must close cleanly`,
    );
  }
  assert.equal(DRAGONFLY_MORPH_SAMPLES.dragonfly.length, MORPH_SAMPLES);
  assert.ok(DRAGONFLY_LENGTH > 3500);
});

test('Act 3 Pigeon: open + closed combine into exact length-additive Euler trail', () => {
  const closedPts = resamplePath(PIGEON_CLOSED_LOOP_PATH, 200);
  assert.ok(dist(closedPts[0], closedPts[closedPts.length - 1]) < 1);

  const openPts = resamplePath(PIGEON_OPEN_CURVE_PATH, 100);
  assert.ok(dist(openPts[0], PIGEON_ODD_VERTICES[0]) < 1);
  assert.ok(dist(openPts[openPts.length - 1], PIGEON_ODD_VERTICES[1]) < 1);

  const eulerPts = resamplePath(PIGEON_EULER_PATH, 300);
  assert.ok(dist(eulerPts[0], PIGEON_ODD_VERTICES[1]) < 1);
  assert.ok(dist(eulerPts[eulerPts.length - 1], PIGEON_ODD_VERTICES[0]) < 1);
  assert.ok(
    Math.abs(PIGEON_EULER_LENGTH - (PIGEON_OPEN_LENGTH + PIGEON_CLOSED_LENGTH)) <
      2,
    'Euler trail must equal open + closed length with zero repeated edges',
  );
});

test('Act 4 Fish: closed body + open fin combine into exact Euler trail', () => {
  const bodyPts = resamplePath(FISH_STROKE1_PATH, 200);
  assert.ok(dist(bodyPts[0], bodyPts[bodyPts.length - 1]) < 1);

  const eulerPts = resamplePath(FISH_EULER_PATH, 300);
  assert.ok(dist(eulerPts[0], FISH_ODD_VERTICES[0]) < 1);
  assert.ok(dist(eulerPts[eulerPts.length - 1], FISH_ODD_VERTICES[1]) < 1);

  const refinedStroke2Len = measurePathLength(FISH_STROKE2_REFINED_PATH);
  assert.ok(
    Math.abs(FISH_EULER_LENGTH - (FISH_STROKE1_LENGTH + refinedStroke2Len)) < 2,
    'Fish Euler length must equal stroke1 + refined stroke2',
  );
  assert.ok(FISH_STROKE2_LENGTH > 800);
});

test('Act 5 Bison: closed outline + rust tail/leg combine into exact Euler trail', () => {
  const bodyPts = resamplePath(BISON_STROKE1_PATH, 200);
  assert.ok(dist(bodyPts[0], bodyPts[bodyPts.length - 1]) < 1);

  const s2Pts = resamplePath(BISON_STROKE2_PATH, 120);
  assert.ok(dist(s2Pts[0], BISON_ODD_VERTICES[0]) < 1);
  assert.ok(dist(s2Pts[s2Pts.length - 1], BISON_ODD_VERTICES[1]) < 1);

  const eulerPts = resamplePath(BISON_EULER_PATH, 320);
  assert.ok(dist(eulerPts[0], BISON_ODD_VERTICES[0]) < 1);
  assert.ok(dist(eulerPts[eulerPts.length - 1], BISON_ODD_VERTICES[1]) < 1);
  assert.ok(
    Math.abs(BISON_EULER_LENGTH - (BISON_STROKE1_LENGTH + BISON_STROKE2_LENGTH)) <
      2,
    'Bison Euler length must equal stroke1 + stroke2',
  );
});
