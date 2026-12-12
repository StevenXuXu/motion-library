import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Face, Stage, Star, ease, lerp, lime, motion, pink, purple, random, teal, useSeconds, yellow} from '../art';

const palette = [yellow, '#00cc65', teal, pink, purple, lime, '#ff22aa', '#0a071a', '#503b83'];
const TAU = 2 * Math.PI;

function polyline(points: readonly (readonly [number, number])[]) {
  return points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
}

const tunnelEdges = [
  [[-1, -1], [-.76, -1], [-.29, -1], [-.07, -1], [.27, -1], [.57, -1], [1, -1]],
  [[1, -1], [1, -.77], [1, -.25], [1, .21], [1, .33], [1, .42], [1, .71], [1, 1]],
  [[1, 1], [.57, 1], [.26, 1], [.02, 1], [-.41, 1], [-.61, 1], [-.77, 1], [-1, 1]],
  [[-1, 1], [-1, .61], [-1, .19], [-1, -.05], [-1, -.35], [-1, -.72], [-1, -1]],
];

const beads = [
  {time: .72, angle: 3.3, size: 58, fill: 'url(#violetBead)'},
  {time: 1.06, angle: 5.52, size: 42, fill: '#00ba72'},
  {time: 1.36, angle: 1.32, size: 63, fill: 'url(#sun)'},
  {time: 1.64, angle: 3.57, size: 59, fill: 'url(#peach)'},
  {time: 1.91, angle: 4.6, size: 48, fill: '#9137ed'},
  {time: 2.05, angle: 5.82, size: 37, fill: 'url(#bluePurple)'},
  {time: 2.24, angle: 4.1, size: 47, fill: '#fa441e'},
  {time: 2.48, angle: 5.09, size: 54, fill: '#1b77ed'},
  {time: 2.64, angle: 5.31, size: 43, fill: pink},
  {time: 2.82, angle: .74, size: 51, fill: 'url(#violetBead)'},
  {time: 2.96, angle: 2.56, size: 65, fill: 'url(#mint)'},
  {time: 3.19, angle: 4.85, size: 47, fill: lime},
  {time: 3.36, angle: 5.9, size: 45, fill: 'url(#violetBead)'},
  {time: 3.41, angle: 3.86, size: 51, fill: '#b07bff'},
  {time: 3.83, angle: 4.85, size: 56, fill: '#f3dd3a'},
];

export function Tunnel() {
  const t = useSeconds();
  const reveal = ease(t, 0, .17);
  const open = ease(t, 0, .55);
  const swing = ease(t, 4.45, 5.66);
  const cx = lerp(240, 480, swing);
  const cy = lerp(135, 172, swing);
  const turn = motion(t, [0, .5, 1.33, 1.9, 2.56, 3.26, 4.2, 4.72, 5.65], [-42, -37, -38, -40, 27, -17, 13, -8, -2]);
  const angle = turn * Math.PI / 180;
  const advance = t * 2.7;
  const cycle = Math.floor(advance);
  const phase = advance - cycle;
  const edges = tunnelEdges.flatMap((side, wall) => side.slice(0, -1).map((a, i) => ({a, b: side[i + 1], wall, i})));
  const project = ([x, y]: number[], depth: number): [number, number] => {
    const dx = x * depth * lerp(.26, 1, open) * (1 + swing * 1.25);
    const dy = y * depth * lerp(1.72, .77, open) * (1 - swing * .43);
    return [cx + dx * Math.cos(angle) - dy * Math.sin(angle), cy + dx * Math.sin(angle) + dy * Math.cos(angle)];
  };
  const rush = ease(t, 4.85, 5.49);
  return (
    <Stage background="#000">
      <defs><linearGradient id="violetBead" x2="1" y2=".5"><stop stopColor="#a946ff" /><stop offset="1" stopColor="#5f02ca" /></linearGradient></defs>
      {reveal < .75 ? (
        <g transform={`translate(234 135) rotate(${37 - reveal * 42}) scale(${lerp(.51, 7.6, reveal)} 1)`}>
          <rect x="-44" y="-290" width="46" height="580" fill={purple} /><rect x="2" y="-290" width="46" height="580" fill={teal} />
        </g>
      ) : Array.from({length: 13}, (_, level) => {
        const far = 2.06 ** (level - 2 + phase);
        const near = far * 2.061;
        return <g key={level} stroke="#24213a" strokeWidth=".45">
          {edges.map(({a, b, i, wall}, segment) => {
            const strip = t > 1.37 && (i === 4 || i === 5) && wall % 2 === 1;
            const color = strip ? palette[7 + ((i + wall) % 2)] : palette[Math.floor(random((level - cycle) * 29 + segment * 8) * 7)];
            return <polygon key={segment} points={polyline([project(a, far), project(b, far), project(b, near), project(a, near)])} fill={color} />;
          })}
        </g>;
      })}
      {beads.map(({time, angle: direction, size, fill}, i) => {
        const age = t - time;
        if (age < 0 || age > 1.08) return null;
        const depth = .065 * Math.exp(age * 5.0);
        const delta = direction + angle;
        return <circle key={i} cx={cx + Math.cos(delta) * 288 * depth} cy={cy + Math.sin(delta) * 131 * depth} r={size * depth} fill={fill} stroke="#191336" strokeWidth=".62" />;
      })}
      {t > 3.14 && t < 4.13 && <g transform={`translate(${cx + 3 * Math.exp((t - 3.14) * 3.35)} ${cy + 4 * Math.exp((t - 3.14) * 3.12)}) rotate(16) scale(${.08 * Math.exp((t - 3.14) * 3.7)})`}><Face /></g>}
      {t > 4.85 && <g transform={`translate(${lerp(433, 83, rush)} ${lerp(171, 81, rush)}) rotate(27) scale(${lerp(.1, 2.12, rush)})`}><Face large /></g>}
      {t > 1.23 && t < 3.6 && Array.from({length: 7}, (_, i) => {
        const r = ((t * 1.7 + random(i * 22)) % 1) ** 3 * 330;
        const direction = i * 2.36 + .24;
        return <path key={i} opacity=".47" d={`M${cx + Math.cos(direction) * r} ${cy + Math.sin(direction) * r}l${Math.cos(direction) * r * .24} ${Math.sin(direction) * r * .24}`} stroke="#ffedde" strokeWidth=".6" />;
      })}
    </Stage>
  );
}

function radiusAt(r: number, outer: number, inner: number) {
  return Math.max(0, Math.min(outer - inner, r - inner));
}

function spiralPoint(r: number, angle: number, curl: number): [number, number] {
  const direction = angle + Math.log(1 + r * .12) * curl;
  return [240 + Math.cos(direction) * r, 135 + Math.sin(direction) * r];
}

export function Spiral() {
  const t = useSeconds();
  const stretch = ease(t, .19, 1.98);
  const curl = lerp(1.91, .45, stretch);
  const turn = -1.8 + t * 5.1;
  const bands = ['#fe08c0', '#df2683', '#a422cd', '#f859d6', '#ff4549'];
  return (
    <Stage background="#000">
      {bands.map((color, i) => {
        const outer = lerp(262 + i * 11, 520, stretch);
        const inner = lerp(7 + i * 2.5, 1.9, stretch);
        const a = turn + (i < 3 ? Math.PI * .51 : Math.PI * 1.35) + (i % 3) * lerp(.21, 1.22, stretch);
        const left = Array.from({length: 82}, (_, n) => spiralPoint(inner + (outer - inner) * (n / 81) ** 1.63, a, curl));
        const right = Array.from({length: 82}, (_, n) => {
          const r = inner + (outer - inner) * (1 - n / 81) ** 1.63;
          const angularWidth = lerp(.21 + i * .034, i % 3 === 1 ? .64 : .46, stretch);
          return spiralPoint(r, a + angularWidth * (radiusAt(r, outer, inner) / (outer - inner)) ** .18, curl);
        });
        return <polygon key={color} points={polyline(left.concat(right))} fill={color} />;
      })}
      {t > .55 && Array.from({length: 8}, (_, i) => {
        const a = (i * .63 + t * 1.08) % TAU;
        const distance = 6 + (random(i * 9) + .3 * t) ** 2.2 * 148;
        const [x, y] = spiralPoint(distance, a + t * 1.5, curl);
        const size = Math.min(47, distance * (i % 3 === 0 ? .10 : .23));
        const fill = [yellow, 'url(#bluePurple)', 'url(#mint)', 'url(#peach)', '#ff24ba'][i % 5];
        return i % 4 === 1
          ? <Star key={i} x={x} y={y} radius={size} fill={fill} points={5} rotate={t * 62 + i * 17} />
          : <ellipse key={i} cx={x} cy={y} rx={size} ry={size * (i % 3 === 0 ? .38 : 1)} fill={fill} transform={`rotate(${t * 138 + 30 * i} ${x} ${y})`} />;
      })}
    </Stage>
  );
}

const gold = ['#ffc92f', '#fa9dca', '#fce29a'];
const sea = ['#009ba7', '#00a1bc', '#098d89'];
const mint = ['#008b76', '#23c59b', '#b2eb68'];
const hot = ['#ff4527', '#ba42cd', '#c943aa'];
const dark = ['#201a30', '#1d1727', '#a744c1', '#fa3c3d'];
const shells = [
  [[sea[1], gold[0]], mint, dark],
  [mint, ['#0a0813', '#8b43db'], gold],
  [gold, mint, sea],
  [hot, gold, mint],
  [sea, hot, gold],
  [gold, sea, hot],
  [dark, gold, sea],
  [[sea[0], gold[0]], dark, gold],
  [['#ed35ce', '#a442e7'], [gold[0], sea[0]], dark],
];

const spokeWidths = [.058, .091, .051, .073, .048, .057, .093, .036, .046, .045, .078, .060, .064, .032, .044, .037, .087];

export function Concentric() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cuts = [2, 8, 12, 18, 25, 28, 34, 38];
  const cut = cuts.findIndex((next) => frame < next);
  const swatch = shells[cut < 0 ? shells.length - 1 : cut];
  const outerRadius = motion(t, [0, .25, .42, .60, .84, 1.12, 1.44, 1.67], [137, 77, 117, 134, 116, 101, 109, 194]);
  const skew = t * 2.15;
  let angle = 0;
  const spokes = spokeWidths.map((width) => {
    const from = angle;
    angle += width * TAU;
    return [from, angle];
  });
  return (
    <Stage background={swatch[0][0]}>
      {[900, outerRadius, outerRadius * .35, 4].map((r, ring) => (
        <g key={ring} transform={`translate(240 135) rotate(${(skew + ring * .036) * 57.2958})`}>
          {spokes.map(([a, b], i) => {
            const swatches = swatch[ring % 3];
            return <path key={i} d={`M0 0L${Math.cos(a) * r} ${Math.sin(a) * r} A${r} ${r} 0 0 1 ${Math.cos(b + .0009) * r} ${Math.sin(b + .0009) * r}Z`} fill={swatches[i % swatches.length]} />;
          })}
          {ring > 0 && <circle r={r} fill="none" stroke="#493049" strokeWidth=".62" />}
        </g>
      ))}
      {Array.from({length: 7}, (_, i) => {
        const a = (random(i * 23) * TAU + t * .95) * 180 / Math.PI;
        const length = ((t * 1.81 + random(i * 7)) % 1) ** 2.9 * 423;
        const start = 5 + length * .24;
        const width = 2 + length * .14;
        return <path key={i} d={`M${start} ${-.8 - width * .039}L${length + start} ${-width / 2}Q${length + start + width} 0 ${length + start} ${width / 2}L${start} ${.8 + width * .039}Q${start - 7} 0 ${start} ${-.8 - width * .039}Z`} transform={`translate(240 135) rotate(${a})`} fill="url(#capsule)" stroke="#6d3859" strokeWidth=".58" />;
      })}
    </Stage>
  );
}
