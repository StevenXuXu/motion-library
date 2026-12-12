import reach from './drawings/reach.json';
import hand from './drawings/hand.json';
import {face} from './Room';
import {box, curve, draw, grain, hold, linear, oval, place, scope, stage, type Brush} from './paint';

const paper = '#f1f0e4',
  teal = '#00a7aa',
  red = '#ff5400';

// Coordinates of the black body followed by the brushed metal side.
// The hinge changes edges twice as the phone tumbles.
const tumble = {
  1038: ['M347 159L587 118L607 168L610 191L377 229L350 184Z', 347, 159, 587, 118, 350, 181, 589, 140],
  1040: ['M363 120L582 87L597 197L379 230Z', 363, 119, 582, 87, 364, 122, 583, 90],
  1044: ['M381 103L577 118L582 160L580 178L380 163Z', 381, 145, 582, 160, 380, 163, 580, 178],
  1045: ['M384 107L576 124L580 148L578 169L380 152Z', 382, 133, 580, 149, 380, 152, 578, 169],
  1046: ['M385 109L576 128L579 145L577 165L381 145Z', 383, 126, 579, 145, 381, 145, 577, 165],
  1049: ['M386 107L576 130L578 145L576 164L381 141Z', 383, 122, 578, 144, 381, 141, 576, 164],
  1052: ['M389 105L576 133L576 165L381 139Z', 383, 118, 577, 146, 381, 139, 575, 167],
  1053: ['M391 129L575 170L577 181L573 197L381 156L384 136Z', 384, 136, 577, 178, 381, 156, 573, 197],
  1054: ['M390 117L579 156L580 169L575 207L384 153L384 136Z', 391, 130, 580, 169, 385, 153, 575, 207],
  1055: ['M395 149L580 192L582 209L574 259L388 187L387 173Z', 398, 163, 582, 207, 388, 187, 574, 259],
  1057: ['M411 182L584 255L583 274L564 329L397 221L398 204Z', 411, 198, 583, 273, 397, 221, 564, 329],
  1058: ['M381 269L575 246L596 255L597 277L399 299L381 291Z', 399, 277, 596, 255, 399, 299, 597, 277],
  1059: ['M381 259L579 237L597 241L598 263L399 286L382 283Z', 399, 263, 597, 241, 399, 286, 598, 263],
  1060: ['M382 259L564 239L597 239L598 261L401 283L382 282Z', 400, 261, 597, 239, 401, 283, 598, 261],
  1061: ['M382 275L599 247L601 269L382 298Z', 403, 273, 599, 247, 405, 295, 601, 269],
  1062: ['M380 312L599 267L602 289L383 334Z', 404, 308, 599, 267, 407, 330, 602, 289],
  1063: ['M382 311L605 311L603 334L381 334Z', 406, 312, 605, 312, 405, 334, 603, 334],
} satisfies Record<number, [string, ...number[]]>;

export function landing(c: Brush, f: number) {
  stage(c, paper);
  const [body, x, y, u, v, l, b, r, t] = hold<[string, ...number[]]>(f, tumble);
  draw(c, body, '#020203');
  const metal = new Path2D();
  metal.moveTo(x, y);
  metal.lineTo(u, v);
  metal.lineTo(r, t);
  metal.lineTo(l, b);
  metal.closePath();
  draw(c, metal, linear(c, x, y, u, v, '#acabab', '#aaa9aa', '#77777a', '#5e5d60'));
  if (f < 1040 || f >= 1044)
    scope(c, () => {
      c.transform((u - x) / 200, (v - y) / 200, (l - x) / 20, (b - y) / 20, x, y);
      for (let i = 0; i < (f < 1040 ? 1 : 2); i++)
        box(c, 18 + i * 31, 5, 24, 10, undefined, 0.9, 1, '#f7f6f4');
    });
  if (f >= 1053 || f < 1040)
    draw(
      c,
      'M0 ' + hold(f, {1038: 539, 1053: 375, 1054: 339, 1055: 334}) + 'h960',
      undefined,
      0.85,
      '#44443f',
    );
  grain(c, 0.03);
}

function alert(c: Brush, x: number, y: number, s: number) {
  place(c, x, y, 0, s, s, () => {
    draw(c, 'M0 8L-4 16', undefined, 1.1);
    box(c, -18, -10, 36, 20, paper, s < 1 ? 1.95 : 1, 10);
    for (let i = -1; i <= 1; i++) oval(c, i * 6, 0, s < 1 ? 1.5 : 0.8, s < 1 ? 1.5 : 0.8, '#080809');
  });
}

function handset(c: Brush) {
  box(c, 502, 394, 101, 11, '#aeadaf');
  for (const x of [566, 583]) box(c, x, 397, 13, 5, undefined, 0.8, 0, '#f6f6f7');
}

function arm(c: Brush, f: number, close = false) {
  const [sleeve, fingers] = hold<string[]>(f, close ? hand : reach);
  scope(c, () => {
    c.scale(0.5, 0.5);
    draw(c, sleeve, red, close ? 1 : 2, red);
    draw(c, fingers, close ? '#341200' : '#6e2304', close ? 0.91 : 0.54, '#361500');
  });
}

export function aftermath(c: Brush, f: number) {
  stage(c, paper);
  draw(
    c,
    'M298 404L317 202L456 144L512 144L634 204L615 404ZM405 189L512 144M456 144L482 157M503 168L578 204L563 358',
    undefined,
    0.82,
    '#242220',
  );
  const reachOut = curve(f, {
    1258: 0,
    1259: 0.05,
    1261: 0.22,
    1263: 0.45,
    1266: 0.76,
    1267: 0.9,
    1270: 1,
  });
  const settle = curve(f, {1105: 0, 1107: 0.2, 1112: 0.5, 1117: 0.87, 1122: 1});
  const turn = curve(f, {1230: 0, 1235: 0.56, 1244: 1}) * (1 - reachOut);
  const x = 448 + 33 * reachOut + 4 * turn;
  const y = 226 + 8 * reachOut + 1.5 * (1 - settle);
  const shoulder =
    'M' +
    (328 + 14 * reachOut) +
    ' ' +
    (362 - 12 * reachOut + 12 * (1 - settle)) +
    ' C' +
    (301 + 6 * reachOut) +
    ' 283 ' +
    (379 + 34 * reachOut) +
    ' ' +
    (136 + 20 * reachOut) +
    ' ' +
    (x + 3) +
    ' ' +
    (y + 1);
  draw(c, shoulder, undefined, 0.89);
  scope(c, () => {
    const clip = new Path2D();
    clip.rect(295, 179, 320, 225);
    c.clip(clip);
    const hipX = 328 + 15 * reachOut,
      hipY = 362 - 12 * reachOut + 12 * (1 - settle);
    const kneeX = 361 + 14 * reachOut,
      kneeY = 346 - 3 * reachOut + 10 * (1 - settle);
    const bend = 442 - 6 * turn + 32 * reachOut + 3 * (1 - settle);
    const crease = 384 - 22 * reachOut + 7 * turn;
    const topX = 391 - 6 * turn + 35 * reachOut;
    const topY = 281 + 12 * turn - 15 * reachOut;
    const thigh = new Path2D();
    thigh.moveTo(hipX, hipY);
    thigh.lineTo(kneeX, kneeY);
    thigh.quadraticCurveTo(kneeX + 5, 315, topX, topY);
    thigh.lineTo(x - 8, topY - 4);
    thigh.lineTo(bend + 9, 349);
    thigh.lineTo(bend, crease);
    thigh.quadraticCurveTo(bend - 14, 405, 407 + 26 * reachOut, 404);
    thigh.bezierCurveTo(374, 407, hipX + 15, 404, hipX, hipY);
    const shadow = new Path2D();
    shadow.moveTo(391, 404);
    shadow.lineTo(bend + 7, 345);
    shadow.lineTo(bend + 12, crease - 3);
    shadow.quadraticCurveTo(bend + 10, crease + 17, 426 + 31 * reachOut + 7 * turn, 404);
    draw(c, shadow, 'black');
    draw(c, thigh, teal);
    const edge = new Path2D();
    edge.moveTo(kneeX, 361);
    edge.quadraticCurveTo(kneeX + 3, 321, topX, topY);
    draw(c, edge, undefined, 0.94);
    const skew = (1 - settle) * 0.025 - 0.056 * turn + 0.035 * reachOut;
    scope(c, () => {
      c.transform(1, 0, skew, 1, x, y);
      const heel = 162 - (y - 226) + turn * 2;
      const toe = 404 - y;
      const farLeg = new Path2D();
      farLeg.moveTo(0, 1);
      farLeg.bezierCurveTo(72, -13, 55, 63, 61 - 3 * reachOut + 6 * (1 - settle), heel);
      farLeg.quadraticCurveTo(107, toe - 5, 93 + 11 * (1 - settle), toe + 1);
      farLeg.lineTo(-5, toe + 1);
      draw(c, farLeg, 'black');
      const shin = new Path2D();
      shin.moveTo(-9 + 3 * turn + 9 * reachOut - 11 * (1 - settle), 3);
      shin.bezierCurveTo(49, -16, 45, 62, 52, heel);
      shin.quadraticCurveTo(94, toe - 5, 90, toe + 1);
      shin.lineTo(-5 - 9 * turn + 2 * (1 - settle), toe + 1);
      shin.lineTo(-11 - 5 * turn - 5 * reachOut, 103);
      shin.closePath();
      draw(c, shin, teal);
      draw(
        c,
        'M' +
          (-11 - 5 * turn - 5 * reachOut) +
          ' ' +
          (97 - 5 * reachOut) +
          ' L' +
          (-8 - 5 * turn - 5 * reachOut) +
          ' ' +
          (147 - 15 * reachOut),
        undefined,
        0.9,
      );
    });
    arm(c, f);
  });
  const headX = curve(f, {
    1105: 423,
    1107: 430,
    1112: 438,
    1117: 453,
    1122: 458,
    1128: 459,
    1190: 459,
    1191: 458,
    1194: 456,
    1230: 456,
    1247: 461,
    1258: 461,
    1263: 481,
    1266: 494,
    1270: 499,
  });
  const headY = curve(f, {
    1105: 188,
    1107: 190,
    1112: 194,
    1117: 202,
    1122: 205,
    1128: 206,
    1190: 206,
    1191: 202,
    1194: 200,
    1230: 199,
    1247: 202,
    1258: 202,
    1263: 208,
    1266: 211,
    1270: 214,
  });
  face(c, headX + 1, headY + 1, 9 - 18 * (1 - settle) - 12 * reachOut);
  place(c, 305, 201, 0, 0.5, 0.5, () => handset(c));
  box(c, 550, 398, 6, 6, '#070707');
  if (f >= 1190) alert(c, 592, 384, f === 1190 ? 0.21 : f === 1191 ? 0.38 : 0.44);
  grain(c, 0.035);
}

export function closeUp(c: Brush, f: number) {
  stage(c, paper);
  scope(c, () => {
    const frame = new Path2D();
    frame.rect(264.5, 222.5, 431, 183);
    c.clip(frame);
    draw(c, 'M262 239H368L385 370L479 406H262Z', '#000');
    draw(c, 'M262 236H333L357 377L441 406H262Z', teal);
    handset(c);
    alert(c, 594, 363, 1);
    arm(c, f, true);
  });
  box(c, 264.5, 222.5, 431, 183, undefined, 0.95, 0, '#252420');
  grain(c, 0.035);
}
