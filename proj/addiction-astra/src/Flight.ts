import {
  box,
  curve,
  draw,
  grain,
  hold,
  linear,
  oval,
  place,
  radial,
  scope,
  stage,
  type Brush,
} from './paint';

const drift = {
  413: 340,
  416: 332,
  417: 329,
  419: 328,
  420: 327,
  421: 324,
  422: 322,
  425: 320,
  427: 317,
  428: 315,
  429: 313,
  430: 312,
  431: 311,
  432: 309,
  434: 308,
  436: 304,
  437: 301,
  438: 299,
  439: 295,
  441: 295,
  443: 293,
  445: 292,
  446: 291,
  447: 289,
  449: 287,
  450: 285,
  452: 283,
  454: 281,
  455: 280,
  456: 278,
  457: 276,
  458: 272,
  459: 265,
  461: 255,
  463: 248,
  464: 230,
  465: 206,
  467: 164,
};
const cyan = '#009eca',
  gold = '#f6ec8a';

function saucer(c: Brush) {
  const rim = linear(c, -86, 0, 86, 0, 'black', '#00a3ce', 'black');
  draw(
    c,
    'M-85 0Q-63 -10 -32 -14Q-27 -37 -10 -36H10Q27 -37 32 -14Q63 -10 85 0',
    '#000',
    0.8,
    '#4799b4',
  );
  draw(c, 'M0 -36V-46', undefined, 0.9, '#408698');
  oval(c, 0, -46, 2.1, 2.1, '#008daa');
  oval(c, -8, -9, 14, 1.9, '#0070a2');
  oval(c, -45, -8, 11, 1.3, '#0070a2', 0, undefined, -0.07);
  oval(c, 34, -9, 12, 1.6, '#0070a2', 0, undefined, 0.04);
  box(c, -85, 0, 170, 8, rim);
  draw(c, 'M-84 8H84Q53 24 0 23Q-53 24 -84 8Z', linear(c, 0, 8, 0, 22, '#ffbe00', '#fff1a6'), 0.7);
  draw(c, 'M-30 22L-16 31H16L30 22Z', linear(c, 0, 22, 0, 31, '#acdcfc', '#039cc5'), 0.6);
  draw(c, 'M-17 22L-11 31M-5 22L-2 31M11 22L6 31', undefined, 0.6);
}

// The silhouettes in the distance and the two nearer crests move on
// different exposures. Each row is the height of the horizon at 120px intervals.
const horizon = {
  429: [580, 570, 600, 600, 650, 670, 700, 700, 700],
  431: [504, 479, 469, 495, 570, 600, 620, 620, 650],
  432: [465, 438, 422, 444, 490, 560, 620, 640, 630],
  434: [442, 419, 411, 439, 490, 552, 610, 620, 585],
  436: [434, 410, 395, 390, 429, 485, 543, 591, 517],
  437: [430, 409, 362, 328, 352, 415, 485, 485, 431],
  439: [462, 446, 398, 339, 307, 293, 325, 416, 477],
  441: [478, 469, 442, 387, 331, 300, 286, 303, 373],
  445: [511, 511, 469, 434, 402, 358, 309, 279, 280],
  449: [591, 592, 543, 497, 461, 416, 374, 331, 315],
  450: [556, 512, 493, 496, 490, 470, 440, 394, 362],
  452: [425, 443, 457, 500, 535, 521, 478, 439, 400],
  455: [421, 392, 384, 412, 453, 499, 508, 468, 427],
  457: [418, 366, 330, 311, 330, 411, 485, 506, 459],
  459: [461, 411, 359, 295, 260, 254, 309, 408, 503],
  461: [494, 441, 412, 357, 300, 271, 258, 275, 343],
  463: [572, 524, 470, 402, 346, 303, 265, 249, 254],
  464: [590, 561, 510, 467, 406, 355, 310, 275, 263],
  465: [570, 549, 521, 482, 445, 408, 371, 325, 299],
};

function skyline(c: Brush, f: number) {
  if (f >= 429) {
    const skyline = hold(f, horizon);
    const sky = new Path2D();
    sky.moveTo(-50, skyline[0]);
    for (let i = 0; i < 8; i++)
      sky.quadraticCurveTo(120 * i, skyline[i], 120 * i + 60, (skyline[i] + skyline[i + 1]) / 2);
    sky.lineTo(960, skyline[8]);
    sky.lineTo(1050, skyline[8]);
    sky.lineTo(1050, 730);
    sky.lineTo(-50, 730);
    sky.closePath();
    scope(c, () => {
      c.filter = 'blur(48px)';
      draw(c, sky, '#003b71');
    });
  }
}

function hills(c: Brush, f: number, front: boolean) {
  if (f < 422) return;
  const [x, y] = hold(f, {
    422: [277, 533],
    425: [290, 520],
    427: [269, 496],
    429: [244, 471],
    430: [199, 444],
    432: [141, 430],
    434: [96, 424],
    436: [42, 421],
    437: [11, 429],
    439: [-40, 445],
    443: [-128, 468],
    446: [215, 438],
    447: [145, 419],
    450: [55, 409],
    452: [9, 414],
    454: [-17, 427],
    456: [-58, 441],
    457: [-81, 460],
    459: [201, 449],
    461: [153, 431],
    463: [105, 426],
    464: [64, 421],
    465: [28, 426],
    467: [-5, 436],
  });
  const side = front ? -1 : 1;
  place(c, side === 1 ? 0 : 960, 0, 0, side, 1, () => {
    const wave = new Path2D();
    wave.moveTo(Math.max(-250, x - 186), 560);
    wave.bezierCurveTo(x - 87, 548, x - 107, y, x, y);
    wave.bezierCurveTo(x + 98, y, x + 130, 540, 482, 540);
    wave.lineTo(482, 630);
    wave.lineTo(-250, 630);
    draw(c, wave, 'black', 0.9, '#397692');
    scope(c, () => {
      c.clip(wave);
      // Banded strokes parallel to the crest make a thin curved rim light.
      for (let i = 52; i >= 2; i -= 2) {
        const a = (1 - i / 55) ** 1.68;
        c.lineWidth = i * 2;
        c.strokeStyle = 'rgb(' + [28 * a, 87 * a, 145 * a].map(Math.round).join(',') + ')';
        c.stroke(wave);
      }
    });
    if (x < 0 && f < 464) {
      const x2 = 310 + x * 0.35;
      const y2 = curve(f, {439: 520, 443: 467, 446: 454, 454: 558, 457: 505, 459: 487});
      const secondary = new Path2D();
      secondary.moveTo(97, 552);
      secondary.bezierCurveTo(x2 - 78, 550, x2 - 70, y2, x2, y2);
      secondary.bezierCurveTo(x2 + 96, y2, 397, 536, 482, 540);
      secondary.lineTo(496, 620);
      secondary.lineTo(97, 620);
      draw(c, secondary, 'black', 0.9, '#52829d');
      scope(c, () => {
        c.clip(secondary);
        for (let i = 48; i > 0; i -= 2) {
          c.lineWidth = 2 * i;
          const a = (1 - i / 54) ** 1.8;
          c.strokeStyle = 'rgb(' + [25 * a, 74 * a, 129 * a].map(Math.round).join(',') + ')';
          c.stroke(secondary);
        }
      });
    }
  });
}

// Successive poses of the bright centre of the beam. Radii run from the
// saucer to the ground. The intervals between poses shorten during ascent.
const waves = [
  [2, 11, 22, 18, 13, 23, 39, 47, 45, 41, 38, 40, 45, 54, 65, 77, 86, 93, 98, 100],
  [4, 16, 19, 13, 17, 31, 41, 43, 40, 36, 36, 41, 50, 61, 73, 82, 89, 93, 94, 94],
  [7, 17, 16, 11, 20, 34, 42, 40, 35, 33, 37, 46, 57, 68, 78, 84, 87, 89, 88, 86],
  [10, 17, 13, 11, 25, 36, 40, 36, 31, 33, 40, 52, 63, 73, 78, 82, 83, 82, 80, 78],
  [13, 16, 9, 14, 29, 36, 35, 31, 29, 35, 46, 59, 68, 75, 78, 77, 76, 74, 72, 71],
  [16, 14, 7, 17, 30, 35, 30, 26, 30, 40, 53, 63, 70, 73, 73, 70, 69, 66, 67, 69],
  [14, 10, 8, 22, 31, 30, 26, 27, 34, 46, 58, 66, 68, 68, 66, 63, 62, 62, 65, 70],
  [10, 5, 13, 26, 28, 22, 23, 31, 45, 54, 61, 61, 58, 55, 53, 54, 59, 65, 74, 83],
  [7, 4, 17, 26, 24, 19, 24, 35, 48, 55, 57, 55, 51, 49, 50, 56, 65, 74, 84, 94],
  [4, 5, 20, 26, 19, 18, 29, 43, 51, 54, 52, 49, 46, 47, 53, 62, 70, 82, 93, 101],
  [3, 9, 22, 20, 15, 21, 36, 46, 50, 48, 44, 42, 44, 50, 59, 70, 81, 90, 98, 103],
];
const phase = {
  413: 0,
  416: 3,
  417: 4,
  419: 5,
  420: 6,
  421: 8,
  422: 9,
  425: 9,
  427: 0,
  428: 1,
  429: 2,
  430: 3,
  431: 4,
  432: 5,
  434: 6,
  436: 7,
  437: 8,
  438: 9,
  439: 0,
  441: 1,
  443: 3,
  445: 4,
  446: 5,
  447: 5,
  449: 6,
  450: 7,
  452: 9,
  454: 10,
  455: 0,
  456: 1,
  457: 2,
  458: 3,
  459: 5,
  461: 7,
  463: 9,
  464: 0,
};

export function lift(c: Brush, frame: number) {
  const f = Number(
    Object.keys(drift)
      .reverse()
      .find((n) => Number(n) <= frame),
  );
  stage(c, 'black');
  skyline(c, f);
  hills(c, f, false);
  const y = curve(f, {
    413: 107,
    417: 102,
    425: 96,
    435: 90,
    443: 88,
    454: 85,
    460: 77,
    461: 67,
    463: 53,
    464: 39,
    465: 3,
    467: -80,
  });
  const width = curve(f, {
    413: 105,
    416: 125,
    420: 126,
    422: 118,
    428: 111,
    456: 113,
    459: 104,
    461: 94,
    463: 88,
    464: 71,
    465: 47,
    467: 26,
  });
  const [swell, spread] = hold(f, {
    413: [306, 110],
    416: [269, 111],
    417: [263, 106],
    419: [254, 101],
    420: [246, 94],
    421: [235, 80],
    422: [228, 72],
    425: [222, 66],
    427: [229, 58],
    428: [214, 57],
    429: [235, 57],
    430: [289, 114],
    431: [285, 108],
    432: [279, 104],
    434: [274, 99],
    436: [275, 90],
    437: [261, 85],
    438: [251, 81],
    439: [237, 72],
    441: [221, 67],
    443: [221, 59],
    445: [197, 58],
    446: [220, 59],
    447: [278, 116],
    449: [272, 113],
    450: [262, 104],
    452: [268, 95],
    454: [256, 89],
    455: [244, 85],
    456: [232, 81],
    457: [221, 75],
    458: [212, 70],
    459: [186, 58],
    461: [228, 114],
    463: [221, 105],
    464: [213, 85],
    465: [179, 60],
    467: [142, 42],
  });
  const aura = linear(
    c,
    0,
    35,
    0,
    f >= 465 ? 320 : 215,
    '#efe3a695',
    '#bdbe939b',
    '#7295968a',
    '#34679882',
  );
  scope(c, () => {
    c.globalCompositeOperation = 'lighter';
    for (const side of [1, -1])
      place(c, 480, swell, 0, side, 1, () => {
        const glow = new Path2D();
        glow.moveTo(0, -10);
        const radius = spread;
        const length = f >= 465 ? 1.32 : 1;
        c.scale(1, length);
        glow.bezierCurveTo(radius * 0.44, 1, radius, 45, radius, 92);
        for (let i = 0; i < 3; i++) {
          glow.bezierCurveTo(
            radius + i * 73,
            155 + i * 146,
            radius + 73 * (i + 1),
            165 + i * 146,
            radius + 73 * (i + 1),
            238 + i * 146,
          );
        }
        glow.lineTo(0, 570);
        draw(c, glow, aura);
      });
  });
  const top = y + 31,
    base = 540,
    tip = curve(f, {413: 16, 417: 19, 425: 16, 456: 16, 462: 13, 465: 7, 467: 3});
  const cone =
    'M' + (480 - tip) + ' ' + top + 'h' + tip * 2 + 'L' + (480 + width) + ' 540H' + (480 - width) + 'Z';
  draw(
    c,
    cone,
    linear(c, 0, top, 0, top + 290, '#009ec8', '#33bec2', '#74ccb1', '#abcfa0', '#d5df91', '#f4eb81'),
    1,
    '#d7ebec',
  );
  scope(c, () => {
    c.clip(new Path2D(cone));
    const light = linear(
      c,
      0,
      3.5,
      0,
      19,
      gold,
      '#dce58f',
      '#acd69d',
      '#79caa9',
      '#40bfbf',
      '#0cb4d3',
      cyan,
    );
    const radii = waves[hold(f, phase)];
    for (const side of [-1, 1]) {
      place(c, 480, top, 0, (side * width) / 112, (base - top) / radii.length, () => {
        const path = new Path2D();
        path.moveTo(-1, 0);
        path.lineTo(radii[0], 0);
        radii.forEach((r, i) =>
          path.quadraticCurveTo(r, i + 0.5, (r + (radii[i + 1] ?? r)) * 0.5, i + 1),
        );
        path.lineTo(-1, radii.length);
        draw(c, path, light);
      });
    }
    if (f >= 465) draw(c, cone, linear(c, 0, 110, 0, 535, gold, '#66c9ba', cyan));
    const dy = hold(f, drift);
    for (let i = 0; i < 3 && f < 465; i++) {
      const topY = top + ((i * 109 + (467 - f) * 14) % 330);
      draw(
        c,
        'M480 ' + topY + 'v' + (76 + i * 6),
        undefined,
        1.35,
        linear(c, 0, topY, 0, topY + 81, '#fff0', '#fffcecef', '#fff5'),
      );
    }
    if (f < 465)
      oval(c, 480, dy, 42, 42, radial(c, 480, dy, 42, '#fff', '#fffee7c9', '#fffffb4d', '#fff0'));
    if (f >= 465) {
      oval(c, 480, dy, f === 465 ? 5 : 2, 30, '#001010');
      return;
    }
    const a = curve(f, {
      413: -28,
      416: -18,
      419: 12,
      422: 42,
      427: 29,
      431: 13,
      436: -21,
      438: -29,
      441: -18,
      443: 4,
      447: 37,
      451: 22,
      454: 9,
      458: -24,
      461: -16,
      464: 25,
    });
    place(
      c,
      480,
      dy,
      a,
      curve(f, {
        413: 1.5,
        417: 1.38,
        426: 1.24,
        433: 1,
        437: 1.45,
        441: 1.28,
        448: 1,
        454: 1.11,
        458: 1.41,
        464: 1.23,
      }),
      1.06,
      () => {
        const z = Math.sin((f - 414) * 0.37) * 3;
        draw(
          c,
          'M-9 -13H9L' + (9 + z) + ' -7V10L9 14H-9L' + (-9 + z) + ' 9V-7Z',
          linear(c, 0, -8, 0, 15, '#000', '#000', '#00664e'),
          1,
          '#072119',
        );
        draw(c, 'M-9 -13H9L' + (9 + z) + ' -7H' + (-9 + z) + 'Z', '#071820');
      },
    );
  });
  place(c, 480, y, 0, 1, 1, () => saucer(c));
  hills(c, f, true);
  grain(c, 0.071);
}

export function filament(c: Brush, f: number) {
  const slope = [
    0.245, 0.12, 0.054, 0.005, -0.035, -0.07, -0.122, -0.122, -0.145, -0.17, -0.202, -0.296, -0.359,
    -0.448, -0.592, -0.907,
  ][Math.min(f - 552, 15)];
  const half = [145, 398, 464, 520][Math.min(3, f - 552)];
  stage(c, 'black');
  const y = 270 - half * slope;
  draw(
    c,
    'M' + (480 - half) + ' ' + y + 'L' + (480 + half) + ' ' + (540 - y),
    undefined,
    0.87,
    linear(c, 0, 0, 960, 0, '#ec817e', '#ac383b', '#ffe1db', '#b9302b'),
  );
}

export function knot(c: Brush, f: number) {
  stage(c, 'black');
  const r = hold(f, {
    818: 184,
    819: 163,
    820: 141,
    821: 126,
    823: 103,
    824: 92,
    825: 85,
    828: 68,
    829: 66,
    833: 64,
    838: 60,
  });
  const s = curve(f, {818: 1.83, 819: 1.6, 820: 1.32, 821: 1.32, 823: 1.12, 828: 0.91, 839: 0.82});
  const turn = curve(f, {818: -3, 823: 13, 836: 18, 848: 23});
  oval(
    c,
    481,
    252,
    r * 1.7,
    r * 1.7,
    radial(c, 481, 252, r * 1.7, '#fc30f9', '#e737df', '#9d3ba8', '#442255', '#110b22', '#000'),
  );
  place(c, 481, 252, turn, s, s, () => {
    const p = linear(c, -40, -10, 47, 0, '#050308', '#26172e', '#08050e');
    oval(c, 0, 0, 44, 48, p);
    if (f < 823) {
      draw(c, 'M-28 -46L21 -41L40 -5H-39Z', '#ff8d00', 0.7);
      draw(c, 'M-35 -41H1V-33H-42Z', '#c469fc', 0.7);
      draw(c, 'M-39 -25H26V-20H-41Z', '#00bbc1');
    }
    draw(c, 'M-39 17Q4 29 45 13L35 39Q7 55 -31 42Z', p, 1, '#07030c');
    draw(
      c,
      'M-48 -15Q2 -14 46 -18L52 11Q7 17 -50 10Z',
      linear(c, -49, 0, 35, 0, '#261730', '#080510', '#000'),
    );
    draw(c, 'M-5 -24L37 -35L46 -12L1 -6Z', linear(c, -3, 0, 38, 0, '#0e0b14', '#291832'));
    if (f >= 823) draw(c, 'M-35 -40L-5 -51L2 -12L-48 -14Z', p);
    draw(c, 'M-1 15L50 11L47 23L5 26Z', p);
  });
  grain(c, 0.18);
}
