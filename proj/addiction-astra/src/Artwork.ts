import cascade from './drawings/cascade.json';
import flip from './drawings/flip.json';
import match from './drawings/match.json';
import night from './drawings/night.json';
import fall from './drawings/fall.json';
import tunnel from './drawings/tunnel.json';
import signs from './drawings/signs.json';
import orbit from './drawings/orbit.json';
import spiral from './drawings/spiral.json';
import burst from './drawings/burst.json';
import flashes from './drawings/flashes.json';
import {
  box,
  curve,
  draw,
  grain,
  hold,
  oval,
  paintCel,
  place,
  radial,
  scope,
  stage,
  type Brush,
  type Cel,
} from './paint';

type Drawing = [...Cel, string, number[]];
const sheets = {
  cascade,
  flip,
  match,
  night,
  fall,
  tunnel,
  signs,
  orbit,
  spiral,
  burst,
  flashes,
};
type Sheet = keyof typeof sheets;

function spark(c: Brush, x: number, y: number, f: number) {
  const s = curve(f, {810: 1, 849: 0.97, 873: 1, 889: 0.55, 902: 0.15});
  place(c, x, y, (f % 11) * 7 - 25, s, s, () => {
    oval(c, 0, 0, 63, 63, radial(c, 0, 0, 63, 'white', '#fffde0f2', '#ffffff63', '#ffffff08', '#fff0'));
    oval(c, 0, 5, 11, 13, '#ff5600', 1.4);
    oval(c, -6, 0, 5, 6, '#fff6dd', 1.5);
    oval(c, 5, 0, 5, 6, '#fff6dd', 1.5);
    oval(c, 11, -10, 5, 3, '#ffbf07', 1.3);
    draw(c, 'M-3 9Q0 10 3 8', undefined, 1.5);
  });
}

export function artwork(name: Sheet) {
  const sheet = sheets[name] as unknown as Record<number, Drawing>;
  // Hold the lighting for exactly as long as each drawing.
  const times = Object.keys(sheet).map(Number);
  const exposures = Object.fromEntries(times.map((time) => [time, time]));
  return (c: Brush, frame: number) => {
    const f = hold(frame, exposures);
    const [paints, ink, gleam, spot] = sheet[f];
    stage(c, '#000');
    scope(c, () => {
      c.scale(0.5, 0.5);
      let layers = paints;
      if (name === 'orbit' && f <= 891) {
        const x = curve(f, {849: 970, 860: 938, 881: 952, 885: 925, 891: 858});
        const y = curve(f, {
          849: 600,
          855: 585,
          865: 595,
          874: 590,
          882: 544,
          885: 486,
          886: 420,
          891: 401,
        });
        const r = curve(f, {
          849: 581,
          851: 662,
          855: 721,
          860: 735,
          871: 741,
          878: 695,
          881: 675,
          882: 568,
          885: 455,
          886: 358,
          889: 265,
          891: 196,
        });
        const light = c.createRadialGradient(x, y, 0, x, y, 1.4 * r);
        const stops =
          f < 860
            ? [255, 255, 255, 255, 249, 102, 0, 0]
            : f < 886
              ? [255, 255, 255, 252, 200, 97, 3, 0]
              : f < 889
                ? [255, 252, 227, 191, 152, 103, 60, 0]
                : [177, 173, 161, 143, 125, 102, 63, 0];
        stops.forEach((b, i) =>
          light.addColorStop(i / 7, 'rgb(0,' + Math.round(b / 4) + ',' + b + ')'),
        );
        box(c, 0, 0, 1920, 1080, light);
        layers = paints.filter(
          ([p]) =>
            !(
              typeof p === 'string' &&
              p.startsWith('#00') &&
              p.endsWith('ff') &&
              parseInt(p.slice(3, 5), 16) < 80
            ),
        );
      }
      paintCel(c, [layers, ink]);
      if (gleam) {
        const color = name === 'night' ? '#609dc1a3' : f >= 493 && f < 552 ? '#ff73777d' : '#ffffd1b0';
        draw(c, gleam, color, 0.44, color);
      }
      if (spot.length && (f < 874 || f >= 882)) spark(c, spot[0], spot[1], f);
      if (name === 'orbit' && f >= 893 && f < 902) {
        const x = curve(f, {893: 818, 895: 790, 898: 815, 901: 888});
        const y = curve(f, {893: 403, 895: 431, 898: 530, 901: 570});
        const r = curve(f, {893: 455, 901: 202});
        c.globalCompositeOperation = 'screen';
        oval(c, x, y, r, r, radial(c, x, y, r, '#002779', '#001337', '#0000'));
      }
    });
    if (name === 'fall' && f >= 495 && f < 550) {
      scope(c, () => {
        c.globalCompositeOperation = 'screen';
        c.globalAlpha = 0.28;
        c.filter = 'blur(19px)';
        c.drawImage(c.canvas, 0, 0, 960, 540);
      });
    }
    if (name === 'signs' && f >= 716 && f <= 728) {
      place(c, 151, 382, 19, 1, 1, () => box(c, -87, -15, 171, 31, 'black', 0, 15));
    }
    if (name === 'flashes' && f === 1014) {
      const flash = radial(c, 480, 270, 119, '#fffbc5cc', '#fff5c747', '#ffe6a500');
      oval(c, 480, 270, 119, 119, flash);
    }
    grain(c, name === 'signs' ? 0.09 : name === 'night' ? 0.075 : 0.037);
  };
}
