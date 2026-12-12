import {
  box,
  clamp,
  curve,
  draw,
  grain,
  hold,
  linear,
  oval,
  place,
  scope,
  stage,
  type Brush,
} from './paint';

const lemon = '#f4eb81',
  red = '#ff4b00',
  pink = '#ffa4c9';
const scroll: Record<number, number> = {
  0: 65,
  33: 65,
  34: 64,
  39: 63,
  41: 61,
  44: 60,
  46: 59,
  47: 56,
  49: 55,
  50: 53,
  51: 50,
  52: 48,
  53: 46,
  55: 44,
  56: 40,
  57: 38,
  58: 36,
  59: 33,
  60: 30,
  61: 28,
  62: 25,
  64: 22,
  65: 18,
  66: 14,
  67: 5,
  68: 0,
  70: -5,
  72: -16,
  73: -27,
  74: -33,
  75: -39,
  76: -45,
  77: -51,
  78: -58,
  81: -65,
  82: -87,
  84: -103,
  86: -112,
  87: -141,
  90: -152,
  91: -162,
  92: -186,
  93: -197,
  94: -211,
  95: -227,
  96: -243,
};

function message(c: Brush, f: number) {
  const [x, y, a, s] = hold(f, {
    0: [487, 194, 3, 0.89],
    2: [488, 185, 5, 0.985],
    3: [489, 179, 6, 1],
    4: [491, 175, 7, 1],
    5: [492, 172, 8, 1],
    6: [493, 171, 8.4, 1],
    7: [493, 174, 8.6, 1],
    8: [493, 180, 8.7, 1],
    10: [491, 190, 7, 1],
    11: [486, 183, -2, 1],
    12: [486, 156, -1, 1],
    13: [486, 149, 0, 1],
    14: [486, 143, 1, 1],
    15: [487, 139, 1.2, 1],
    16: [488, 130, 4, 1],
    17: [488, 129, 4, 1],
    19: [488, 130, 3, 1],
    20: [488, 134, 3, 1],
    21: [486.5, 83, 0, 1],
  });
  place(c, x, y, a, s, f === 0 ? 0.95 : 1, () => {
    const path = 'M-44 -45H44A45 45 0 0 1 44 45H38L42 62L16 45H-44A45 45 0 0 1-44 -45Z';
    draw(c, path, linear(c, -5, -25, 5, 48, '#24cacf', '#28cfc6', '#7ada90', '#c9e53e'), 1.2);
  });
}

function reply(c: Brush, f: number) {
  if (f < 12) return;
  const [x, y, w, angle] = hold(f, {
    12: [401, 305, 114, 0],
    13: [400, 301, 114, 0],
    14: [419, 266, 196, -2.5],
    15: [424, 257, 221, -2.5],
    16: [427, 254, 227, -1],
    17: [427, 253, 227, 0],
    19: [427, 262, 227, 0],
    21: [427, 197, 227, 0],
  });
  place(c, x, y, angle, 1, 1, () => {
    const r = w / 2 - 50;
    const p =
      'M' +
      -r +
      ' -50 H' +
      r +
      'a50 50 0 0 1 0 100H' +
      (-r + 25) +
      (f >= 14 ? 'l-27 18 5 -18' : '') +
      'H' +
      -r +
      'a50 50 0 0 1 0 -100Z';
    draw(c, p, linear(c, -30, 4, -48, 52, red, '#ff8702', '#ffb323'), 1.1);
    if (f >= 14) {
      const marks = [
        [-19, -23, curve(f, {14: 5, 15: 9, 16: 25, 17: 27})],
        [19, -23, curve(f, {14: 6, 15: 11, 16: 15})],
        [0, -5, curve(f, {14: 6, 16: 7, 17: 24, 19: 73})],
        [0, 13, curve(f, {14: 6, 16: 7, 17: 12, 19: 22, 20: 67, 21: 110, 23: 125})],
      ];
      for (const [left, top, width] of marks) {
        box(c, left - 4, top + 3, width, 8, '#080404');
        box(c, left, top, width, 8, lemon, 1);
      }
    }
  });
  if (f >= 13) {
    const y0 = f < 21 ? y - 138 : 58;
    oval(c, 370, y0, 4.4, 4.4, '#ffcb13', 1);
    place(c, 336, y0 - 7, (((f - 15) * 22) % 360) * (f < 22 ? 1 : 0), 1, 1, () => {
      draw(c, 'M-8 1L4 -8L6 7Z', f < 20 ? '#ff7f98' : undefined, 1);
    });
    if (f >= 16)
      place(c, 341, y0 + 38, curve(f, {16: 32, 17: 0, 21: -25}), 1, 1, () =>
        box(c, -8, -8, 16, 16, undefined, 1.1),
      );
    if (f < 17) draw(c, 'M265 189L275 169L290 185Z', '#e5d900', 0.8);
  }
}

function news(c: Brush, f: number) {
  if (f < 20) return;
  if (f < 24) {
    const [y, w, h] = hold(f, {20: [448, 61, 44], 21: [374, 49, 130], 23: [326, 65, 141]});
    place(c, 579, y - (f >= 21 ? 65 : 0), -4, 1, 1, () => box(c, -w / 2, -h / 2, w, h, pink, 1));
    return;
  }
  place(
    c,
    577 + curve(f, {24: 6, 31: 0}),
    286 + curve(f, {24: -16, 25: -15, 28: -9, 30: -2, 32: 0}),
    curve(f, {24: 3.1, 28: 1.8, 31: 0}),
    1,
    1,
    () => {
      draw(
        c,
        'M90 -27H121V56Q121 70 111 70H90Z',
        linear(c, 0, 3, 0, 61, '#a56bed', '#64449d', '#030409'),
        1,
      );
      draw(c, 'M-105 -70H105V58Q105 70 114 70H-93Q-105 70 -105 58Z', pink, 1);
      box(c, -12, -52, 95, 52, '#dfd700', 1);
      draw(
        c,
        'M-12 -17L3 -38L6 -26L31 -46V-23L42 -31L38 -17L56 -20L47 0H26L27 -9L20 -6L21 -22L5 -6L5 -14L-12 0Z',
        red,
        1,
      );
      draw(c, 'M-11 0L5 -14L5 -6L21 -21L20 -6L26 -9L26 0Z', lemon, 0.7);
      for (let i = 0; i < 6; i++) {
        const y = 13 + i * 7.5;
        for (let j = 0; j < (i === 5 ? 3 : 4); j++) {
          const x = -12 + j * 23.6;
          draw(c, 'M' + x + ' ' + y + 'h' + (13 + ((i * 7 + j * 5) % 10)), undefined, 0.78, '#6f3446');
        }
      }
      if (f < 32)
        place(c, 21, -78, 0, 1, Math.max(0.1, 1 - Math.abs(f - 26) * 0.14), () => {
          draw(c, 'M-27 11L-18 -30L-8 -8L33 -30L15 -1L31 4', undefined, 1);
        });
    },
  );
}

function hashtag(c: Brush, f: number) {
  if (f < 32) return;
  const w = curve(f, {32: 37, 33: 52, 34: 108, 35: 151, 37: 165});
  const x = f < 37 ? 345 - w / 2 : 290;
  box(c, x, 336 + (f < 34 ? 9 : 0), w, f < 34 ? 29 : 46, '#60d68b', 1, 23);
  if (f >= 34) {
    const bars =
      f < 37
        ? [
            [302, 352, 31],
            [366, 358, 43],
          ]
        : [
            [357, 356, 8],
            [369, 356, 18],
            [392, 356, 4],
            [399, 356, 4],
            [406, 356, 10],
          ];
    bars.forEach(([x, y, w]) => box(c, x, y, w, 8, lemon, 1));
  }
  if (f >= 38)
    place(
      c,
      308,
      341,
      curve(f, {38: 15, 39: 3, 41: -2, 46: 0}),
      f < 43 ? 1.06 : 1,
      f < 43 ? 1.06 : 1,
      () => {
        const p =
          'M-8 -41H9L5 -24H13L17 -41H33L29 -24H42L38 -9H25L21 6H35L31 22H17L12 42H-5L0 22H-8L-13 42H-29L-24 22H-37L-33 6H-20L-16 -9H-29L-25 -24H-12ZM1 -9L-3 6H5L9 -9Z';
        place(c, -5, 4, 0, 1, 1, () => draw(c, p, 'black', 1));
        draw(c, p, red, 1.1);
      },
    );
  [398, 414, 431].forEach((x, i) => {
    if (f >= 46 + i * 2)
      oval(c, x, 313 - 4 * Math.max(0, 1 - Math.abs(f - 49 - i * 2) / 4), 5, 5, '#ff829d', 1);
  });
}

function shopping(c: Brush, f: number) {
  if (f < 52) return;
  const width = curve(f, {52: 90, 55: 90, 56: 177, 57: 181});
  box(c, 431, 352, width, 113, red, 1);
  if (f >= 56) {
    box(c, 441, 361, width, 113, '#fff4df', 1);
    box(c, 450, 369, width, 113, '#ffd411', 1);
  }
  place(c, f < 56 ? curve(f, {52: 478, 55: 510}) : 549, f < 56 ? 419 : 435.5, 0, 1, 1, () => {
    if (f < 56) {
      const p = new Path2D();
      p.rect(-80, -60, 80 + 521 - curve(f, {52: 478, 55: 510}), 120);
      c.clip(p);
    }
    draw(c, 'M-9 -26V-35C-9 -53 17 -53 17 -35V-26', undefined, 1);
    draw(c, 'M-32 -28H31L37 27H-38Z', '#f8f6f6', 1);
    draw(c, 'M25 -28H31L37 27H19Z', '#10998d', 1);
    draw(c, 'M-18 -18V-35C-18 -53 8 -53 8 -35V-18', undefined, 1);
  });
  const star = 'M0 -24 Q0 0 23 0Q0 0 0 24Q0 0 -24 0Q0 0 0 -24Z';
  for (const [x, y, t, s] of [
    [494, 433, 58, 1],
    [580, 394, 56, 0.55],
  ]) {
    if (f >= t)
      place(c, x, y, 0, s, s, () => {
        draw(c, star, '#00a6cc', 1.2);
        draw(c, 'M-24 0H-8M8 0H32', undefined, 1);
      });
  }
}

function impact(c: Brush, f: number) {
  if (f >= 59) {
    const s = curve(f, {59: 0.48, 60: 1.2, 62: 1, 64: 1});
    place(c, 629, 361, 0, s, s, () => {
      const p =
        'M-3 -42L5 -11L40 -31L18 1L44 10L13 16L24 33L7 25L0 43L-6 24L-33 38L-19 16L-41 8L-17 4L-32 -20L-9 -10Z';
      place(c, -4, 5, 0, 1, 1, () => draw(c, p, '#111'));
      draw(c, p, '#f2f0e3', 1.2);
    });
  }
  if (f >= 60) {
    for (let i = 0; i < 4; i++)
      if (f >= 60 + i) draw(c, 'M357 ' + (428 + i * 8) + 'h' + (i === 3 ? 15 : 62), undefined, 0.8);
    if (f >= 63) draw(c, 'M610 510h53v-8h-33v17h-20Z', undefined, 0.8);
  }
}

function envelope(c: Brush, f: number) {
  if (f < 65) return;
  const x = curve(f, {65: 332, 72: 332, 75: 289, 81: 289, 87: 288, 96: 299});
  const w = curve(f, {65: 180, 72: 180, 75: 223, 87: 223, 96: 213});
  const h = curve(f, {65: 86, 69: 73, 75: 64, 82: 63, 84: 34, 88: 54, 93: 64});
  const y = hold(f, {
    65: 537,
    66: 515,
    67: 502,
    68: 498,
    70: 492,
    72: 480,
    73: 475,
    74: 468,
    75: 460,
    76: 452,
    77: 446,
    78: 431,
    81: 417,
    82: 398,
    84: 394,
    86: 370,
    87: 362,
    90: 347,
    91: 336,
    92: 312,
    93: 300,
    94: 286,
    95: 272,
    96: 258,
  });
  const pinkWidth = curve(f, {
    65: 0,
    72: 0,
    73: 35,
    74: 82,
    75: 127,
    78: 186,
    82: 205,
    84: 223,
    86: 222,
    87: 0,
  });
  const split = w - pinkWidth;
  if (split > 0) {
    box(c, x, y, w, h, lemon, 1);
    draw(
      c,
      'M' + x + ' ' + y + 'l' + split / 2 + ' ' + h * 0.48 + 'L' + (x + split) + ' ' + y,
      undefined,
      0.9,
    );
  }
  if (pinkWidth > 0) {
    const ph = f === 86 ? h * 0.65 : h;
    box(c, x + split, y, pinkWidth, ph, '#ff7ba8', 1);
    place(c, x + split + pinkWidth / 2, y + ph / 2, 0, 1, ph / 64, () =>
      draw(c, 'M-31 -12L31 12M31 -12L-31 12', undefined, 0.9),
    );
  }
}

export function feed(c: Brush, f: number) {
  stage(c, '#008949');
  const dy = hold(f, scroll);
  const dots = new Path2D();
  for (let i = 0; i < 36; i++)
    for (let j = -1; j < 22; j++) {
      const x = 7.5 + i * 27,
        y = 3 + j * 27 + ((f < 32 ? curve(f, {0: 12, 10: 7, 20: 10}) : dy) % 27);
      dots.moveTo(x + 1.1, y);
      dots.arc(x, y, 1.1, 0, 2 * Math.PI);
    }
  draw(c, dots, '#003724b8');
  if (f >= 87) {
    const [y, w, h] = hold(f, {
      87: [478, 38, 26],
      90: [468, 92, 25],
      91: [456, 185, 26],
      92: [355, 185, 104],
      93: [335, 185, 112],
      94: [320, 185, 112],
      95: [306, 185, 112],
      96: [291, 185, 112],
    });
    box(c, 492, y, w, h, '#009fc9', 1);
    if (f >= 90)
      box(
        c,
        626,
        hold(f, {90: 516, 91: 504, 92: 481, 93: 468, 94: 455, 95: 441, 96: 426}),
        8,
        180,
        lemon,
        0.8,
      );
    if (f >= 94) box(c, 444, 594 + dy, 8, 23, '#ab71ed', 0.8);
    if (f >= 95) box(c, 494, f === 95 ? 488 : 468, 26, 92, '#e5dd00', 1);
  }
  scope(c, () => {
    if (f >= 21) c.translate(0, dy);
    shopping(c, f);
    news(c, f);
    impact(c, f);
    hashtag(c, f);
    reply(c, f);
    message(c, f);
  });
  envelope(c, f);
  if (f >= 91) {
    const heart = 'M0 16C-5 10 -25 -4 -15 -13Q-5 -22 0 -9Q6 -22 15 -13C24 -4 6 10 0 16Z';
    for (let i = 0; i < 2; i++) {
      const s = clamp((f - 90 - i * 2) / 5) * (i === 0 ? 0.78 : 1);
      const h = hold(f, {91: 323, 92: 302, 93: 279, 94: 261, 95: 244, 96: 226});
      if (s)
        place(c, 568 - i * 24, h + (i ? 53 : 0), i === 0 ? 24 : -12, s, s, () =>
          draw(c, heart, '#ff322c', 1),
        );
    }
  }
  grain(c, 0.038);
}
