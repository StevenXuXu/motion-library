import {Dots, Envelope, Face, Heart, Stage, Star, ease, green, ink, lerp, lime, motion, orange, paper, pink, purple, random, teal, useSeconds, yellow} from '../art';

function Hash({fill = lime}: {fill?: string}) {
  return (
    <g transform="skewX(-12)">
      <path d="M-22-27h12v12h13v-12h12v12h12v11H15V7h12v12H15v12H3V19h-13v12h-12V19h-11V7h11V-4h-11v-11h11zm12 23V7H3V-4Z" fill={ink} fillRule="evenodd" transform="translate(-4 4)" />
      <path d="M-22-27h12v12h13v-12h12v12h12v11H15V7h12v12H15v12H3V19h-13v12h-12V19h-11V7h11V-4h-11v-11h11zm12 23V7H3V-4Z" fill={fill} stroke={ink} strokeWidth=".6" fillRule="evenodd" />
    </g>
  );
}

function Smiley({r}: {r: number}) {
  return (
    <g transform={`scale(${r / 60})`} stroke={ink} strokeWidth=".48">
      <circle r="60" fill="url(#sun)" />
      <path d="M-35 5A37 37 0 1 1 35 5" fill="none" />
      <ellipse cx="-15" cy="18" rx="2.8" ry="6" fill={ink} />
      <ellipse cx="15" cy="18" rx="2.8" ry="6" fill={ink} />
    </g>
  );
}

function FatBubble({fill, flip = false}: {fill: string; flip?: boolean}) {
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <path d="M-28-20H33A26 26 0 0 1 33 32L19 31L8 42L8 31H-28A26 26 0 0 1-28-20Z" fill={fill} stroke={ink} strokeWidth=".6" />
      <g transform="translate(8 3) scale(1.45)"><Dots /></g>
    </g>
  );
}

function Counter({small = false, digits = 5}: {small?: boolean; digits?: 3 | 5}) {
  const width = 58 + digits * 26;
  return (
    <g>
      <rect x={-width / 2} y="-25" width={width} height="50" rx="24" fill="url(#peach)" stroke="#652939" strokeWidth=".55" />
      <g transform={`translate(${18 - width / 2} -11)`} fill="#ffddd9" stroke="#792d3b" strokeWidth=".42" fillRule="evenodd">
        {Array.from({length: digits}, (_, index) => <path key={index} transform={`translate(${index * 26} 0)`} d="M0 0H22V22H0V17H15V14H0ZM7 5V9H15V5Z" />)}
        {digits === 5 && <path d="M137 0H143V7H150V13H143V20H137V13H130V7H137Z" />}
      </g>
      {small && <path d="M84-9C81-15 84-22 88-24L91-17C94-22 96-17 95-11L90-6Z" fill={green} stroke={ink} strokeWidth=".7" />}
    </g>
  );
}

function BubbleCluster({t}: {t: number}) {
  const zoom = 1 + Math.sin(t * 2.6) * .12;
  return (
    <g transform={`translate(238 135) scale(${zoom}) translate(-238 -135)`}>
      <ellipse cx="17" cy="126" rx="128" ry="158" fill="url(#greenOrb)" stroke={ink} strokeWidth=".65" />
      <circle cx="490" cy="222" r="150" fill="url(#blueOrb)" />
      <circle cx="84" cy="289" r="71" fill="url(#sun)" />
      <path d="M422 29C421 7 435-1 442 19C442-6 460-4 463 17C472-8 488 5 494 36C489 71 471 83 462 60C458 80 443 82 436 61C428 67 423 55 422 29Z" fill="url(#purplePink)" />
      <Star x={293} y={-4} radius={61} points={9} inner={.42} fill="#2b142f" rotate={10} />
      <Star x={407} y={153} radius={13} points={4} inner={.26} />
      <g transform="translate(217 116) rotate(-24)"><circle r="37" fill="url(#peach)" stroke={ink} strokeWidth=".55" /><path d="M10 6h9" stroke={paper} strokeWidth="3" /></g>
      <g transform="translate(215 61) rotate(-22) scale(.83)"><Hash fill="#eadd2c" /></g>
      <circle cx="364" cy="40" r="14" fill="#00ba76" stroke={ink} strokeWidth=".5" />
      <circle cx="353" cy="117" r="51" fill="none" stroke="#a04396" strokeWidth=".52" />
      <g transform="translate(217 222) scale(1.1)"><Heart fill={ink} stroke={ink} /></g>
      <g transform="translate(299 181) rotate(22)"><rect x="-9" y="-27" width="18" height="55" rx="9" fill="#ffe490" stroke="#9a611f" strokeWidth=".55" /></g>
      <path d="M223 275C202 260 205 245 221 245Q232 243 242 255Q241 236 259 242Q272 248 268 262Q285 253 292 272Z" fill="#ffe5e2" />
      <circle cx="349" cy="280" r="48" fill="url(#greenOrb)" />
      <path d="M479 270Q407 248 405 208C414 179 432 178 442 196L479 219Z" fill="url(#greenOrb)" />
    </g>
  );
}

function BigFace({t}: {t: number}) {
  return (
    <g transform={`translate(${Math.sin(t * 4) * 12} ${Math.cos(t * 4) * 6})`}>
      <circle cx="8" cy="0" r="115" fill={teal} stroke={ink} strokeWidth=".7" />
      <circle cx="510" cy="248" r="96" fill="url(#blueOrb)" />
      <path d="M0 218L128 149 86 270H0Z" fill={yellow} />
      <Star x={317} y={150} radius={152} inner={.37} fill="#fb04bd" rotate={12} />
      <path d="M276 80L373 0H408L293 105Z" fill={yellow} stroke={ink} strokeWidth=".58" />
      <path d="M421 73L442 0H479L450 55Z" fill={green} stroke={ink} strokeWidth=".55" />
      <circle cx="379" cy="210" r="17" fill="#c2f465" stroke={ink} strokeWidth=".55" />
      <circle cx="414" cy="119" r="3.4" fill={orange} />
      <g transform="translate(143 199) rotate(17) scale(4.45 3.4)"><Face large /></g>
      <path d="M222 93Q225 72 235 62Q246 51 259 67L276 91L264 113Z" fill={lime} stroke={ink} strokeWidth="1" />
      <path d="M223 88L266 108L264 115Q251 122 229 108Z" fill={ink} />
    </g>
  );
}

function BigSmile({t}: {t: number}) {
  return (
    <g transform={`translate(${Math.sin(t * 3) * 8} 0)`}>
      <path d="M-26 184C-37 62-22-5 11 10C12-8 36-14 49 9C57-17 88-11 101 18C133 77 120 130 89 164Z" fill="#151218" />
      <path d="M0 169L34 71L40 128L70 73L76 155L110 115L119 193Z" fill="#f9d2d2" />
      <circle cx="232" cy="208" r="64" fill="url(#mint)" stroke={ink} strokeWidth=".68" />
      <circle cx="303" cy="238" r="66" fill="url(#mint)" stroke={ink} strokeWidth=".68" />
      <path d="M181 131Q260 144 296 249" fill="none" stroke="#ec97bc" strokeWidth="8" />
      <g transform="translate(126 209) rotate(13)"><Smiley r={140} /></g>
      <circle cx="18" cy="194" r="28" fill="url(#bluePurple)" stroke={ink} strokeWidth=".65" />
      <circle cx="251" cy="148" r="15" fill="#000" /><circle cx="255" cy="145" r="14" fill="#f5e678" stroke={ink} strokeWidth=".6" />
      <circle cx="239" cy="132" r="4.4" fill={teal} stroke={ink} strokeWidth=".6" />
      <circle cx="352" cy="172" r="28" fill="none" stroke="#7f377c" strokeWidth=".65" />
      <circle cx="356" cy="121" r="4.7" fill="#f6e973" stroke={ink} strokeWidth=".55" />
      <Star x={305} y={248} radius={68} points={7} fill="#000" rotate={7} />
      <g transform="translate(245 250) rotate(28) scale(1.35)"><Hash /></g>
      <rect x="349" y="203" width="70" height="34" rx="16" transform="rotate(32 355 210)" fill="url(#purplePink)" stroke={ink} strokeWidth=".55" />
      <g transform="translate(424 188) rotate(-37) scale(1.45)"><Heart fill="#030004" stroke="#030004" /></g>
      <path d="M407 270C401 247 417 215 438 224C440 186 473 177 480 212V270Z" fill="#ffe0df" />
    </g>
  );
}

function Bubbles() {
  return <>
    <path d="M106 124L155 108L126 42L177 76L190 17L225 68L254 32L258 94Z" fill="none" stroke="#9e598b" strokeWidth=".62" />
    <Star x={191} y={103} radius={66} fill={yellow} stroke={ink} points={7} rotate={13} />
    <g transform="translate(210 126) rotate(-17) scale(.77)"><Face /></g>
    <circle cx="427" cy="248" r="127" fill="url(#mint)" stroke={ink} strokeWidth=".55" />
    <circle cx="465" cy="207" r="94" fill={teal} stroke={ink} strokeWidth=".55" />
    <path d="M265 270C249 207 296 204 314 221C345 190 381 218 389 270Z" fill="url(#sun)" stroke={ink} strokeWidth=".6" />
    <g transform="translate(236 152) rotate(-61) scale(1.37)"><FatBubble fill="url(#mint)" /></g>
    <g transform="translate(389 101) rotate(12)">
      <path d="M-48 25C-60-8-43-52-23-27C-21-57 2-58 12-33C15-60 39-56 48-31C75-23 63 55 41 42C32 62 14 53 5 38C-13 59-33 52-38 33Z" fill={ink} transform="translate(5 9)" />
      <path d="M-48 25C-60-8-43-52-23-27C-21-57 2-58 12-33C15-60 39-56 48-31C75-23 63 55 41 42C32 62 14 53 5 38C-13 59-33 52-38 33Z" fill="url(#purplePink)" />
      <g transform="translate(2 7)" opacity=".61"><Dots fill="#a87ce2" /></g>
    </g>
    <path d="M0 270C1 228 26 204 53 221C66 169 115 157 138 176C175 203 159 241 145 270Z" fill="#050306" />
    <circle cx="470" cy="5" r="37" fill="#030204" />
  </>;
}

function FoldedPaper({t}: {t: number}) {
  return <>
    <rect width="480" height="270" fill="#ff4508" />
    <path d="M233 270C206 192 325 34 480 54V270Z" fill="url(#mint)" />
    <circle cx="478" cy="25" r="83" />
    <path d="M0 270V244Q46 192 82 230Q104 176 144 209L182 270Z" />
    <g transform="translate(-18 82) scale(.85)"><Envelope fill="#ff9dc0" /></g>
    <g transform={`translate(238 ${115 + Math.sin(t * 6) * 7}) rotate(${lerp(-16, 4, ease(t, 0, .46))})`} stroke={ink} strokeWidth=".6">
      <path d="M-84 32L-39-58 56-71 100 28-30 102Z" fill="#e2efef" />
      <path d="M-84 32L-39-58 56-71 48 29Z" fill="url(#fuchsia)" />
      <path d="M-39-58L-23 7L48 29M-84 32L-23 7L56-71" fill="none" />
      <circle cx="-59" cy="-39" r="38" fill="#fadc64" />
      <circle cx="-35" cy="-16" r="10" fill="#010105" />
      <Star x={12} y={-28} radius={28} fill="#a967e3" stroke={ink} rotate={17} />
      <circle cx="15" cy="12" r="9" fill="#f1ed6c" />
      <path d="M-14-4L3 18-22 9Z" fill={teal} />
    </g>
  </>;
}

function Like({t}: {t: number}) {
  const turn = ease(t, .43, .64);
  const count = t >= .47;
  const degrees = motion(t, [0, .41, .47, .55, .7], [-6, -6, -77, -82, -49]);
  return <>
    <rect width="480" height="270" fill={green} />
    <circle cx="58" cy="37" r="179" fill="url(#sun)" stroke={ink} strokeWidth=".55" />
    <circle cx="448" cy="279" r="137" fill="url(#blueOrb)" />
    <circle cx="4" cy="128" r="57" fill={teal} />
    <circle cx="40" cy="199" r="19" fill="url(#peach)" />
    <path d="M0 269V194Q89 215 152 270Z" />
    <g transform="translate(144 50) rotate(16)" opacity=".56"><rect x="-38" y="-15" width="76" height="30" rx="15" fill="none" stroke="#713605" strokeWidth=".8" /><Dots fill="#f8a71c" /></g>
    <g transform={`translate(${lerp(252, 226, turn)} ${lerp(198, 171, turn)}) rotate(${degrees}) scale(${lerp(1, 1.55, turn)})`}>
      {!count ? <>
        <g transform="scale(8.6)"><Heart fill="url(#peach)" stroke="#663032" /></g>
        <path d="M-36-23H-17V-34H31V24H-17V-5H-36Z" fill="#ffdddd" stroke="#8f4859" strokeWidth=".7" />
      </> : <Counter digits={t < .59 ? 3 : 5} />}
    </g>
    {turn < .5 && <><g transform="translate(252 90) rotate(-7) scale(.59)"><Face /></g><g transform="translate(97 258) rotate(11)"><FatBubble fill="url(#purplePink)" /></g></>}
  </>;
}

function Collage({t}: {t: number}) {
  const move = ease(t, .37, .61);
  return (
    <g transform={`translate(${move * 36} ${move * -8}) rotate(${move * 9} 130 175)`}>
      <circle cx="0" cy="103" r="63" fill="url(#blueOrb)" stroke={ink} strokeWidth=".7" />
      <circle cx="140" cy="233" r="144" fill="#030304" />
      <circle cx="122" cy="260" r="57" fill="url(#mint)" />
      <g transform="translate(112 235) rotate(26)"><Smiley r={48} /><ellipse rx="50" ry="15" transform="translate(-20 -1) rotate(-86)" fill="none" stroke={teal} strokeWidth="3.4" /></g>
      <g transform="translate(13 166) rotate(-29) scale(1.24)"><Hash fill={yellow} /></g>
      <g transform="translate(122 139) rotate(15) scale(.79)"><FatBubble fill="url(#purplePink)" flip /></g>
      <g transform="translate(47 96) rotate(-18)"><Envelope fill="#e9dcd2" width={101} /></g>
      <path d="M133 56l11-4q8-2 8 5l-17 6q-8 2-7-2Z" fill={orange} stroke={ink} strokeWidth=".52" />
      <g transform="translate(187 68) scale(1.9) rotate(130)"><Heart fill="#a264f3" stroke="#572787" /></g>
      <path d="M95 57Q93 48 107 45L107 37 121 45 111 55V50Q100 50 95 57Z" fill={yellow} stroke={ink} strokeWidth=".55" />
      <path d="M196 159L235 132L218 129L220 115L264 122L255 167L241 165L245 144L211 172Z" fill="#fd6109" stroke={ink} strokeWidth=".6" />
      <g transform="translate(179 175) rotate(-44) scale(.55)"><Counter small /></g>
      <Star x={247} y={226} radius={61} points={7} fill="#050206" rotate={-12} />
      <circle cx="280" cy="191" r="8" fill={teal} stroke={ink} strokeWidth=".65" />
      <circle cx="315" cy="287" r="59" fill="#61d487" stroke={ink} strokeWidth=".65" />
      <path d="M290 260L305 235L309 249" fill="none" stroke={ink} strokeWidth=".55" />
      <circle cx="46" cy="272" r="45" fill="url(#purplePink)" />
      <path d="M225 203l20-18m-65 39-1 23" stroke="#dcdf39" strokeWidth="6" />
      <g transform="translate(323 104)"><circle r="19" fill="url(#purpleGlow)" /><circle r="9" fill="#fbdfa4" /><g transform="scale(.17)"><Face /></g></g>
    </g>
  );
}

const cutWithCollage = 4.337;

export function Social() {
  const t = useSeconds();
  const hero = motion(t, [0, .56, .83, 1.35, 1.75, 2.35, 3.5], [2, 5, 12, 10, 9, 10, 5]);
  return (
    <Stage background="#fc36c5">
      <defs>
        <radialGradient id="greenOrb" cx=".84" cy=".24" r=".88"><stop stopColor="#55e076" /><stop offset=".63" stopColor="#149f9e" /><stop offset="1" stopColor="#6927a6" /></radialGradient>
        <radialGradient id="blueOrb" cx=".13" cy=".18" r="1"><stop stopColor="#12b0e6" /><stop offset=".66" stopColor="#004eaf" /><stop offset="1" stopColor="#201a45" /></radialGradient>
      </defs>
      <rect width="480" height="270" fill="url(#fuchsia)" />
      {t < .625 ? <BubbleCluster t={t} /> : t < .834 ? (
        <g transform={`translate(240 134) rotate(-17) scale(${1 + t})`}>
          <path d="M-76-86h327v15H-76z" fill={teal} /><path d="M-77 67h269l-101 21H-77z" fill="#f9ef88" /><path d="M60 14h34l-15 123H25z" fill={green} />
        </g>
      ) : t < 1.459 ? <BigFace t={t} /> : t < 2.21 ? <BigSmile t={t} /> : t < 2.794 ? <Bubbles /> : t < 3.503 ? <FoldedPaper t={t - 2.794} /> : t < cutWithCollage ? <Like t={t - 3.503} /> : <Collage t={t - cutWithCollage} />}
      {t < 2.21 && (t < .834 || t > 1.459) && <g transform={`translate(${240 + Math.sin(t * 4.2) * 9} ${t > 1.459 ? 65 : 129}) rotate(${t * 29}) scale(${hero / 36})`}><Face /></g>}
    </Stage>
  );
}

export function Chip() {
  const t = useSeconds();
  const wrap = ease(t, 0, .33);
  const size = lerp(113, 27, wrap);
  const angle = t * 1.9;
  const corners = Array.from({length: 9}, (_, i) => {
    const a = i * Math.PI * 2 / 9 + angle;
    const r = 16 + random(i * 37) * 6;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(' ');
  return (
    <Stage background="#000">
      {t < .12 && <rect width="480" height="270" fill="url(#fuchsia)" opacity={1 - t / .12} />}
      <g transform={`translate(${lerp(179, 241, wrap)} ${lerp(176, 125, wrap)})`}>
        <ellipse rx={size * 2.5} ry={size * 2.22} fill="url(#purpleGlow)" />
        {t < .31 && <g transform={`rotate(${lerp(-25, 19, wrap)}) scale(${lerp(1.8, .46, wrap)})`}>
          {Array.from({length: 13}, (_, i) => <rect key={i} x={lerp(-124 + i * 11, -46 + i * 3, wrap)} y={-55 + i * 8.4} width={lerp(100 + random(i) * 92, 68 - i * 3, wrap)} height={4 + random(i * 4) * 13} rx={i % 3 === 1 ? 5 : 0} fill={[ink, pink, yellow, purple, teal, orange][i % 6]} />)}
        </g>}
        <g opacity={wrap}>
          <polygon points={corners} fill="#09050d" />
          <path d="M-14-14l10 2 7 7 9 1 5 11-7 10-1-13L-8 1Z" fill="#211326" transform={`rotate(${t * 42})`} />
          <path d="M-9-15l11-6 7 5-6 10-5-5zM-9 12l7-8 4 8v6z" fill="#140c1c" transform={`rotate(${t * 70})`} />
        </g>
      </g>
    </Stage>
  );
}

function stripPath(center: number, width: number, y: number, depth: number, tilt: number, thickness: number) {
  const points = Array.from({length: 26}, (_, i) => {
    const a = center - width / 2 + i * width / 25;
    return [Math.sin(a) * depth, y + Math.cos(a) * tilt];
  });
  const contour = points.concat(points.slice().reverse().map(([x, py]) => [x, py + thickness]));
  return contour.map(([x, py], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${py.toFixed(2)}`).join('') + 'Z';
}

export function WrappedCards() {
  const t = useSeconds();
  const squeeze = ease(t, 1.16, 1.94);
  const stickers = [8, 9, 8, 5].flatMap((count, layer) => Array.from({length: count}, (_, index) => {
    const i = layer * 10 + index;
    const spin = index * Math.PI * 2 / count + layer * .8 + t * (2.4 + (i % 4) * .12);
    return {i, layer, spin, y: -139 + layer * 72 + random(i * 8) * 28, width: .26 + random(i * 5) * .74, depth: Math.cos(spin), h: 12 + random(i * 7) * 34};
  })).sort((a, b) => a.depth - b.depth);
  const rotation = motion(t, [0, .65, 1.18, 1.42, 1.98], [2, 10, 25, -21, -32]);
  const blue = 1 - ease(t, 1.24, 1.84);
  return (
    <Stage background="#000">
      <ellipse cx="242" cy="135" rx="245" ry="169" fill="url(#blueGlow)" opacity={blue} />
      <g transform={`translate(242 137) rotate(${rotation}) scale(${lerp(1.05, .86, squeeze)})`}>
        {stickers.map(({i, layer, spin, y, width, depth, h}) => {
          const front = depth > .21;
          const hue = (front && i % 5 !== 4) ? '#000' : ['#fa08c8', '#f44c7e', '#a138ed', '#fe70d2', '#fc2f41'][i % 5];
          const rr = lerp(192 - 9 * layer, 118, squeeze);
          const span = front ? width * 1.4 : width;
          return <g key={i}>
            <path d={stripPath(spin, span, y, rr, 48, front && i % 3 === 0 ? h * 1.5 : h)} fill={hue} />
            {i % 8 === 2 && !front && <path d={stripPath(spin + .035, width * .37, y + h * .38, rr, 55, 2)} fill={paper} />}
            {i % 9 === 4 && !front && <path d={stripPath(spin + .12, width * .41, y + 3, rr, 55, 4)} fill="#ffb7e5" />}
            {i % 7 === 3 && !front && <g>
              <path d={stripPath(spin, width * .58, y + 4, rr, 48, h * .41)} fill="#f892cd" />
              <path d={stripPath(spin + .09, width * .28, y + h * .58, rr, 48, 1.5)} fill="#ffe8bc" />
              <path d={stripPath(spin + .05, width * .32, y + h * .69, rr, 48, 1)} fill="#ffc1e3" />
            </g>}
          </g>;
        })}
        {t < .95 && <g transform="translate(3 -4)"><circle r="13" fill="url(#purpleGlow)" /><circle r="5" fill="#ffd6a0" /><g transform="scale(.085)"><Face /></g></g>}
      </g>
    </Stage>
  );
}
