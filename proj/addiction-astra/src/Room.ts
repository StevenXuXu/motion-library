import {box, curve, draw, grain, hold, linear, oval, place, scope, stage, type Brush} from './paint';

const orange = '#ff5200',
  paper = '#f1f0e3',
  sky = '#009fc9',
  yellow = '#f4eb80',
  ebony = '#070608';
const walls = 'M330 436L357 186L526 112L681 186L655 436Z';

export function face(c: Brush, x: number, y: number, a: number, s = 1) {
  place(c, x, y, a, s, s, () => {
    oval(c, -1, -1, 12, 8, orange, 1);
    draw(c, 'M-5 -8Q3 -12 9 -6Q15 -2 10 3Z', '#ffbf00', 1);
    draw(c, 'M-5 -8L13 8L1 6Z', ebony);
    oval(c, -2, 4, 6, 3.7, 'white', 1, ebony, -0.25);
    draw(c, 'M-6 8L2 10L-6 10', undefined, 0.8);
  });
}

function figure(c: Brush) {
  draw(
    c,
    'M381 359C398 404 465 408 503 364L477 436H578C576 431 564 429 541 422C588 345 630 288 559 285L432 280Z',
    'black',
  );
  draw(c, 'M370 312C372 215 448 129 534 153Q562 160 566 198L574 285L539 310Z', paper);
  draw(
    c,
    'M553 211L482 227Q489 254 517 298L566 300Q580 276 585 244Q609 205 613 192Q615 180 597 177L564 192Z',
    orange,
  );
  draw(c, 'M476 199Q480 243 510 287', undefined, 1.15);
  draw(c, 'M593 184L606 173L612 178L606 184Z', '#121329', 1);
  draw(
    c,
    'M584 183Q598 168 605 187Q608 193 604 202M588 185Q605 182 598 203M588 193Q595 193 593 203M589 214L584 246',
    orange,
    1,
  );
  draw(
    c,
    'M527 249Q545 224 553 203Q534 186 548 179Q548 166 560 166Q568 157 580 172Q594 190 590 201',
    orange,
    1.15,
  );
  draw(c, 'M547 178l6 3l-2 -4M557 167l6 1l-2 -4', undefined, 1);
  face(c, 578, 159, 0);
  draw(
    c,
    'M370 310L420 310Q471 288 528 286C614 281 537 369 511 421Q546 429 549 435H446L474 386C422 401 369 400 370 310Z',
    sky,
  );
  draw(c, 'M405 318C431 302 493 286 528 286M503 326L473 386', undefined, 1);
}

// Each pair is the direction of the two hands in screen space. Some
// drawings are held for multiple frames as the clock speeds up.
const bathroomTime = [
  [60, 163],
  [63, 163],
  [73, 163],
  [79, 164],
  [88, 165],
  [107, 166],
  [107, 166],
  [118, 167],
  [118, 167],
  [142, 169],
  [159, 159],
  [175, 175],
  [197, 174],
  [221, 176],
  [221, 176],
  [221, 176],
  [246, 178],
  [246, 178],
  [298, 182],
  [323, 185],
  [350, 187],
  [22, 191],
  [97, 197],
  [133, 201],
  [133, 201],
  [174, 204],
  [174, 205],
  [275, 213],
  [319, 219],
  [3, 224],
  [57, 230],
  [114, 237],
  [311, 255],
  [8, 261],
  [8, 261],
  [8, 261],
  [153, 274],
  [243, 281],
  [321, 286],
  [321, 286],
  [35, 293],
  [121, 300],
  [223, 309],
  [317, 317],
  [317, 317],
  [41, 321],
  [61, 309],
  [101, 288],
  [101, 288],
  [38, 102],
];
const officeTime = [
  [318, 191],
  [75, 199],
  [187, 208],
  [294, 218],
  [43, 228],
  [157, 230],
  [157, 230],
  [277, 232],
  [259, 230],
  [259, 230],
  [348, 282],
  [348, 282],
  [215, 295],
  [305, 305],
  [186, 320],
  [186, 320],
  [186, 320],
  [294, 327],
  [158, 343],
  [270, 351],
  [5, 5],
  [130, 12],
  [241, 23],
  [339, 34],
  [339, 34],
  [102, 44],
  [210, 55],
  [314, 66],
  [180, 88],
  [288, 98],
  [35, 107],
  [151, 116],
  [263, 125],
  [263, 125],
  [0, 134],
  [123, 144],
  [232, 152],
  [161, 333],
  [306, 190],
  [306, 190],
  [57, 198],
  [170, 207],
  [170, 207],
  [280, 217],
  [140, 236],
  [249, 249],
  [349, 253],
  [111, 262],
  [219, 270],
  [279, 321],
  [77, 286],
  [77, 286],
  [187, 294],
  [294, 294],
  [156, 318],
  [156, 318],
  [125, 340],
  [235, 349],
  [334, 356],
  [94, 7],
  [94, 7],
  [94, 7],
  [94, 7],
  [56, 56],
  [169, 51],
  [169, 51],
  [18, 72],
  [137, 83],
  [247, 94],
  [247, 94],
  [105, 100],
  [205, 117],
  [316, 126],
  [136, 68],
];

function clock(c: Brush, f: number) {
  place(c, 627, 253, 22, 1, 1, () => {
    oval(c, 0, 3.3, 20.5, 25.6, '#080508');
    oval(c, 0, 0, 20.5, 25.5, '#e26b2f', 1.2);
    oval(c, 0, 0, 18.5, 23.1, paper, 1.1);
    const [fast, slow] =
      f < 278
        ? bathroomTime[Math.min(f - 214, bathroomTime.length - 1)]
        : officeTime[Math.min(f - 278, officeTime.length - 1)];
    for (const [a, r] of [
      [fast, 17],
      [slow, 13],
    ])
      place(c, 0, 0, a - 22, 1, 1, () => {
        draw(c, 'M0 0H' + r, undefined, 1.4);
        draw(c, 'M' + r + ' 0l-5 -3v6Z', ebony);
      });
    oval(c, 0, 0, 1.6, 1.6, orange, 1);
  });
}

function restroom(c: Brush) {
  scope(c, () => {
    c.clip(new Path2D(walls));
    for (let i = -4; i < 6; i++) {
      draw(
        c,
        'M' + (525 + 43 * i) + ' 104l-34 339M316 ' + (149 + 43 * i) + 'h378',
        undefined,
        0.8,
        '#00181d',
      );
    }
  });
  draw(c, 'M350 354H375V392H446C461 392 457 428 434 428V436H372Q372 410 349 410Z', '#8cdbc4', 1);
  draw(c, 'M350 366H375M375 387V402H455M391 428H435', undefined, 1);
  box(c, 356, 375, 13, 6, '#eceadc', 1, 3);
}

function lightning(c: Brush, f: number) {
  const t = curve(f, {278: 0, 294: 6, 313: 22, 335: 28, 351: 36});
  const pink = linear(c, 0, 225, 0, 440, '#ffa5ca', '#ff6e9f');
  draw(c, 'M95 436L169 350L171 389L202 355L201 384L260 317L251 391L282 371L278 436Z', pink, 1);
  draw(c, 'M161 436L192 408L194 422L204 415L203 436Z', yellow);
  place(c, 0, -t, 0, 1, 1, () => {
    draw(
      c,
      'M646 480L664 238L685 215L715 306L886 139L890 296L923 259L920 371L963 326V480Z',
      pink,
      1.05,
    );
    draw(
      c,
      'M717 320l26 -25M771 267L857 184M750 366L760 355M778 336L805 306',
      undefined,
      0.8,
      '#602536',
    );
    draw(
      c,
      'M710 489L821 306L821 397L841 378L842 405L878 379L875 465ZM819 312V301L828 293V305Z',
      yellow,
    );
    draw(c, 'M657 462L735 371L731 416L754 405L740 477ZM907 397L918 379L916 386Z', sky, 1);
  });
  if (f >= 324)
    place(c, 350, curve(f, {324: 169, 327: 126, 332: 150, 344: 123, 351: 132}), 0, 1, 1, () => {
      draw(c, 'M-53 66L9 -14L8 2L29 -27L23 15L45 2L43 56Z', yellow);
    });
}

function foreground(c: Brush, f: number) {
  if (f < 328) return;
  const wide = 'M-1 369L40 322L51 387L186 246L130 497L161 494L146 542H-1Z';
  const shape = hold(f, {
    328: 'M-1 479L70 406L53 515L85 492L73 542H-1Z',
    330: 'M-1 437L109 326L81 499L132 460L112 542H-1Z',
    331: 'M-1 418L127 287L95 491L154 445L130 542H-1Z',
    332: 'M-1 377L18 358L22 389L169 239L122 503L160 482L146 542H-1Z',
    335: wide,
    341: 'M-1 383L43 337L26 402L146 301L141 379L269 284L147 542H-1Z',
    344: 'M-1 375L63 304L61 380L182 279L143 463L199 422L147 542H-1Z',
    348: wide,
  });
  draw(c, shape, yellow, 1);
}

function book(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  spine: number,
  a = 0,
) {
  place(c, x, y, a, 1, 1, () => {
    box(c, 0, 0, w, h, paper, 1);
    if (spine > 0) box(c, 0, 0, spine, h, color, 1);
    else box(c, w + spine, 0, -spine, h, color, 1);
    for (let i = 1; i <= Math.floor(h / 12); i++) {
      const start = spine > 0 ? w - 24 : 0;
      draw(c, 'M' + start + ' ' + i * 8 + 'h' + (24 - i * 3), undefined, 0.8);
    }
  });
}

function desk(c: Brush, f: number) {
  draw(
    c,
    'M367 351Q374 374 367 399Q364 417 386 412H414V428M391 435Q392 428 401 428H426Q435 428 436 435',
    undefined,
    1,
  );
  place(c, 365, 348, -17, 1, 1, () => box(c, -4, 0, 9, 40, yellow, 1, 5));
  box(c, 385, 393, 56, 14, yellow, 1, 7);
  box(c, 393, 407, 40, 4, ebony);
  place(c, 585, 283, -12, 0.91, 0.9, () => {
    box(c, -19, -15, 38, 30, '#fb8cf8', 1);
    draw(
      c,
      'M-10 7V-6Q0 -6 -10 7M-5 -5Q-4 7 1 -3V2M6 0Q13 -5 8 -6Q1 -3 5 1L13 0M-11 10L12 4',
      undefined,
      1,
    );
  });
  box(c, 601, 413, 65, 23, '#a271f8', 1);
  box(c, 607, 356, 68, 57, yellow, 1);
  box(c, 610, 355, 10, 58, '#f0df83', 1);
  const lift = curve(f, {278: 0, 281: 17, 284: 34, 287: 36});
  if (f >= 279) book(c, 574, 352 - lift * 0.51, 116, 18, '#ff8591', -58);
  if (f >= 283) book(c, 583, 341 - lift * 0.72, 96, 18, '#a06ee9', 45);
  place(c, 0, -lift, 0, 1, 1, () => {
    box(c, 586, 352 + lift, 88, 12, yellow, 1);
    box(c, 578, 345, 96, 7, '#aeadac', 1);
    draw(c, 'M609 345L618 310H689V345Z', ebony, 1);
    for (let i = 0; i < 4; i++)
      if (f >= 279 + i * 2)
        place(c, 599 + i * 19, 324 - i * 6, i < 2 ? 10 : -4, 1, 1, () =>
          box(c, 0, 0, i === 3 ? 8 : 18, 10, yellow, 1),
        );
  });
  const offset = curve(f, {278: 0, 281: 17, 282: 19, 285: 24});
  book(c, 536, 390 + offset, 110, 22, '#ffd30b', 64);
  book(c, 556, 364 + offset * 1.41, 114, 15, '#ff6434', 70);
  place(c, 574, 379 + offset, 18, 1, 1, () => box(c, 0, 0, 8, 16, yellow, 1));
}

function pile(c: Brush, f: number) {
  if (f < 287) return;
  const [x, y, tilt] = hold(f, {
    287: [314, 289, 4],
    288: [315, 298, 11],
    290: [313, 347, 20],
    291: [307, 343, 13],
    292: [300, 368, -3],
    296: [297, 371, -5],
    297: [300, 402, 0],
  });
  book(c, x, y, 147, 34, '#ff6737', 81, tilt);
  if (f < 301)
    place(c, x, y, tilt, 1, 1, () => {
      const flap = hold(f, {
        287: 12,
        288: 27,
        290: 58,
        291: 68,
        296: 69,
        297: 71,
        298: 64,
        299: 47,
        300: 12,
      });
      draw(c, 'M0 0V-' + flap + 'H' + (flap > 50 ? 115 : 144) + 'L81 0Z', '#ff6737', 1);
      draw(
        c,
        'M81 0Q126 -1 141 -' + flap * 0.65 + 'L' + (flap > 50 ? 107 : 127) + ' -' + flap * 0.68 + 'Z',
        paper,
        1,
      );
    });
  if (f >= 296)
    book(
      c,
      303,
      hold(f, {296: 266, 297: 258, 298: 261, 299: 272, 300: 300, 301: 382}),
      157,
      21,
      '#ffd213',
      88,
      f < 301 ? -4 : 0,
    );
  if (f >= 299)
    book(
      c,
      302,
      hold(f, {299: 225, 300: 227, 301: 233, 303: 248, 304: 281, 305: 359}),
      175,
      22,
      '#a471eb',
      129,
      f < 305 ? 3 : 0,
    );
  if (f >= 301)
    book(c, 316, hold(f, {301: 206, 303: 209, 304: 216, 305: 232, 306: 336}), 149, 22, '#0081ad', -88);
  if (f >= 303) {
    const top = hold(f, {303: 158, 304: 164, 305: 181, 306: 201, 307: 231, 308: 287});
    book(c, 308, top, 133, 49, '#ff6033', 79);
    place(c, 361, top + 21, f < 313 ? 25 : -10, 1, 1, () =>
      box(c, -5, 0, 23, f >= 313 ? 31 : 16, yellow, 1),
    );
  }
  if (f >= 306 && f <= 309) {
    book(c, 325, hold(f, {306: 173, 307: 170, 309: 180}), 153, 24, '#899eba', 45);
  }
  if (f >= 310) {
    const rows = hold(f, {310: 3, 313: 5, 314: 6});
    for (let i = 0; i < rows; i++) {
      const left = [325, 321, 323, 324, 319, 320][i];
      const y = 277 - i * 10 - (i >= 2 && f < 318 ? 9 : 0);
      box(c, left, y, 150 + (i % 3) * 3, 10, paper, 0.75);
      box(c, left, y, 40 + (i % 3) * 4, 10, '#899eba', 0.7);
      draw(
        c,
        'M' + (382 + (i % 2) * 15) + ' ' + (y + 5) + 'h' + (38 + ((i * 7) % 25)),
        undefined,
        0.86,
      );
    }
    if (f >= 314 && f < 322) {
      const y = curve(f, {314: 190, 316: 190, 318: 201, 321: 222});
      draw(c, 'M338 ' + y + 'q33 -9 65 -4q32 4 70 3q-58 6 -135 1Z', '#899eba', 0.9);
    }
  }
  if (f >= 316) {
    const [left, top, a] = hold(f, {
      316: [395, 161, 2],
      318: [393, 163, 5],
      319: [395, 169, 5],
      321: [395, 174, 8],
      322: [395, 197, 0],
    });
    book(c, left, top, 106, 30, '#0b9c8b', -48, a);
    if (f < 324)
      place(c, left + 58, top, a, 1, f < 321 ? 0.44 : 1, () => {
        draw(c, 'M0 0L-53 -18Q-65 2 0 5Z', paper, 1);
        draw(c, 'M48 0Q5 -12 2 -23H-48Q-27 0 0 0Z', '#0b9c8b', 1);
      });
  }
}

export function room(c: Brush, f: number) {
  const work = f >= 278;
  if (work) {
    stage(c, '#ff6300');
    lightning(c, f);
  } else {
    stage(
      c,
      linear(
        c,
        0,
        0,
        0,
        540,
        '#e1da00',
        '#e9e100',
        '#f4ea00',
        '#f4ea0d',
        '#f4ea22',
        '#f3ea3b',
        '#f3ea56',
        '#f4ec74',
        '#f5ed7d',
      ),
    );
    draw(c, 'M153 432L296 422L384 436H258Z', ebony);
  }
  c.save();
  if (f > 348) {
    c.translate(0, 436);
    c.scale(1, 1 + 0.011 * (f - 348));
    c.translate(0, -436);
  }
  const side = 'M258 436L284 183L465 112H526L357 186L330 436Z';
  draw(c, side, linear(c, 340, 189, 290, 430, '#000', '#00283a', '#009ac4'), 1);
  grain(c, 0.26, side);
  draw(c, walls, work ? '#d6b198' : linear(c, 480, 120, 480, 381, '#009fc6', '#008849'), 1);
  if (!work) restroom(c);
  if (!work) draw(c, 'M375 341L394 358L450 392H375Z', 'black');
  figure(c);
  clock(c, f);
  if (work) {
    scope(c, () => {
      c.clip(new Path2D(walls));
      desk(c, f);
      pile(c, f);
    });
    c.restore();
    box(c, 0, 436, 960, 104, '#ff6300');
    draw(c, 'M0 436H960', undefined, 1);
    foreground(c, f);
  } else {
    c.restore();
    draw(c, 'M258 436H655', undefined, 1);
  }
  grain(c, 0.045);
}
