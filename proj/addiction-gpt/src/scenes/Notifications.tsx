import {green, ink, lime, orange, paper, pink, teal, yellow, purple, Stage, ease, lerp, motion, ramp, Heart, Envelope, Star, useSeconds} from '../art';

const glyph = 'M-11 5H-5L-3-3H-10L-8-9H-2L0-17H7L5-9H12L14-17H21L19-9H25L23-3H17L15 5H21L19 11H13L11 22H4L6 11H-1L-3 22H-10L-8 11H-13Z M1 5H8L10-3H3Z';

function ShoppingCard() {
  return (
    <g stroke={ink} strokeWidth=".48">
      <rect x="-8" y="-3" width="81" height="55" fill="#ff5f18" />
      <rect x="-4" y="-1" width="81" height="55" fill="#fff1cb" />
      <rect width="83" height="57" fill="#ffcf0a" />
      <path d="M43 20H62L64 49H42Z" fill={teal} />
      <path d="M51 22C49 3 60 6 58 22M38 22C37 3 50 3 49 22" fill="none" />
      <path d="M31 20H53L55 48H28Z" fill={paper} />
      <Star x={22} y={33} radius={11} points={4} inner={.19} fill="#1594a1" />
      <Star x={65} y={14} radius={5} points={4} inner={.23} />
    </g>
  );
}

function Article() {
  return (
    <g stroke={ink} strokeWidth=".52" strokeLinejoin="round">
      <defs><linearGradient id="articleFold" x2=".18" y2="1"><stop stopColor="#b866f2"/><stop offset="1" stopColor="#1a0a25"/></linearGradient></defs>
      <path d="M98 22H108Q112 22 112 30V63Q110 75 104 66L98 62Z" fill="url(#articleFold)" />
      <path d="M0 0H104V62Q104 68 109 69H4Q0 69 0 61Z" fill="#ffa5c9" />
      <rect x="46" y="9" width="47" height="26" fill={lime} />
      <path d="M46 34L54 19V26L67 14V26L74 21V30L81 26L78 35H67L67 29L61 34L61 29L55 33V30L49 35Z" fill={orange} />
      {Array.from({length: 7}, (_, row) => <path key={row} d={`M46 ${40 + row * 3.3}h${11 + row % 3}m2 0h${12 - row % 4}m3 0h${18 - row % 5}`} opacity=".42" />)}
    </g>
  );
}

export function Notifications() {
  const t = useSeconds();
  const feed = motion(t, [0, .55, 1.8, 2.35, 3, 3.48, 4.2, 4.95], [30, 5, 6, -7, -26, -57, -149, -326]);
  const messageAngle = motion(t, [0, .24, .49, .70], [3, 9, -4, 0]);
  const appear = (start: number, duration = .28) => ease(t, start, start + duration);
  const heartBurst = ease(t, 4.12, 4.95);
  const shift = ease(t, 4.62, 4.96);
  const hashtag = appear(1.31, .22);
  const article = appear(.72, .38);
  const shopping = appear(2.09, .32);
  const chat = appear(.28, .26);
  const ribbon = appear(1.08, .24);

  return (
    <Stage background={green}>
      <defs><pattern id="feedDots" width="13.5" height="13.5" patternUnits="userSpaceOnUse"><circle cx="3" cy="7" r=".68" fill="#003726" /></pattern></defs>
      <rect width="480" height="270" fill="url(#feedDots)" opacity=".65" />
      <g transform={`translate(0 ${feed})`}>
        <g transform={`translate(243 65) rotate(${messageAngle})`}>
          <path d="M-20-22H21A22 22 0 0 1 21 22H19L21 30L9 22H-20A22 22 0 0 1-20-22Z" fill="url(#message)" stroke="#105249" strokeWidth=".7" />
        </g>
        <g opacity={ramp(t, .35, .6)} stroke="#14292b" strokeWidth=".55">
          <path d="M165 49l6-4v8zM166 70l7-4 4 8-8 3z" fill="none" /><circle cx="186" cy="52" r="2.2" fill="#ecc500" />
        </g>
        {article > 0 && <g transform={`translate(${lerp(263, 236, article)} ${lerp(217, 131, article)}) rotate(${lerp(-7, 0, article)}) scale(${lerp(.28, 1, article)})`}><Article /></g>}
        {chat > 0 && <g transform={`translate(212 ${lerp(139, 121, chat)}) rotate(${lerp(-12, 0, chat)}) scale(${chat})`}>
          <path d="M-30-24H33A25 25 0 0 1 33 25H-18L-31 35L-29 25H-30A25 25 0 0 1-30-24Z" fill="url(#fiery)" stroke="#871817" strokeWidth=".8" />
          <g stroke={ink} strokeWidth="4" strokeLinecap="square"><path d="M-8-7h12m7 0h5M2 2h34M2 11h59" /></g>
          <g stroke="#fff087" strokeWidth="2.5" strokeLinecap="square" transform="translate(0 -1)"><path d="M-8-7h12m7 0h5M2 2h34M2 11h59" /></g>
        </g>}
        {ribbon > 0 && <g transform={`translate(152 203) scale(${ribbon} 1)`}>
          <rect x="-1" y="-11" width="77" height="22" rx="11" fill="#70e29a" stroke="#217245" strokeWidth=".7" />
          <path d="M-7-4h16v8H-7zM28-2h3v4h-3zM33-2h10v4H33zM45-2h3v4h-3zM50-2h3v4h-3zM55-2h3v4h-3z" fill="#f9ed8b" stroke={ink} strokeWidth=".5" />
          <path d="M32 18h27m-27 4h23m-23 4h17m-17 4h7" opacity=".52" stroke={ink} strokeWidth=".5" />
          <g fill="#ef76b2" stroke={ink} strokeWidth=".45"><circle cx="47" cy="-23" r="2.3" /><circle cx="56" cy="-25" r="2.3" /><circle cx="64" cy="-26" r="2.3" /></g>
        </g>}
        {hashtag > 0 && <g transform={`translate(151 193) scale(${hashtag})`} fillRule="evenodd" stroke="#591c0e" strokeWidth="1.1"><path d={glyph} transform="translate(-2 2)" fill={ink} /><path d={glyph} fill={t < 1.58 ? '#fff18f' : '#ff4910'} /></g>}
        {shopping > 0 && <g transform={`translate(${lerp(214, 226, shopping)} 201) scale(${lerp(.36, 1, shopping)} 1)`}><ShoppingCard /></g>}
        {t > 2.31 && <g transform={`translate(312 197) scale(${appear(2.31, .2)})`}>
          <Star radius={20} x={-2} y={3} rotate={14} fill={ink} /><Star radius={20} rotate={14} />
        </g>}
        <g transform={`translate(151 266) scale(1 ${appear(2.65, .22)})`}>
          <Envelope fill={t < 3.43 ? '#fa5cae' : '#f4e779'} />
          {t > 3.1 && t < 3.44 && <rect width={104 * (1 - ramp(t, 3.1, 3.44))} height="33" fill="#f4e779" />}
        </g>
        <g stroke="#004f3d" strokeWidth=".56">
          <path d="M245 283H333L335 340H245Z" fill={teal} opacity={appear(3.48)} />
          <path d="M192 317H265L266 400H190Z" fill="#d7d400" opacity={appear(3.91)} />
          <path d="M289 369H364L365 394H289Z" fill="#a76aec" opacity={appear(3.96)} />
          <path d="M160 404H197L193 440H157Z" fill={orange} opacity={appear(4.01)} />
          <path d="M262 406H301L297 464H263Z" fill="#63db9b" opacity={appear(4.08)} />
          <path d="M211 426H245L246 496H210Z" fill="#feef8d" opacity={appear(4.16)} />
          <path d="M285 447H329L339 511H284Z" fill="#d858ed" opacity={appear(4.31)} />
          <path d="M313 351L318 460" stroke="#fff08a" strokeWidth="3.3" opacity={appear(3.86)} />
          <path d="M214 421L212 475" stroke={paper} strokeWidth="3.3" opacity={appear(4.03)} />
          <path d="M227 311V325" stroke={purple} strokeWidth="3.2" opacity={appear(3.67)} />
        </g>
        {[[282, 249, 0.57, 3.8], [271, 278, .85, 3.94], [281, 318, 1, 3.96], [235, 296, .64, 3.96], [247, 413, .7, 4.16], [266, 434, .96, 4.23]].map(([x, y, size, start], i) => (
          <g key={i} transform={`translate(${x + shift * (i % 2 ? 9 : -8)} ${y}) rotate(${i % 2 ? -12 : 13}) scale(${appear(start, .2) * (size + heartBurst)})`}><Heart fill={i === 3 ? '#1dd671' : '#fa302d'} /></g>
        ))}
      </g>
    </Stage>
  );
}

const streamPieces = [
  {x: 164, y: -23, w: 103, h: 66, color: '#ff4422'},
  {x: 202, y: 4, w: 90, h: 74, color: teal},
  {x: 297, y: 12, w: 66, h: 49, color: paper},
  {x: 161, y: 64, w: 23, h: 80, color: '#a77deb'},
  {x: 252, y: 81, w: 34, h: 44, color: orange},
  {x: 246, y: 123, w: 13, h: 130, color: '#0aa085'},
  {x: 179, y: 147, w: 71, h: 85, color: '#d9d400'},
  {x: 257, y: 200, w: 69, h: 68, color: paper},
  {x: 199, y: 223, w: 91, h: 91, color: teal},
  {x: 282, y: 271, w: 47, h: 118, color: orange},
  {x: 155, y: 280, w: 40, h: 104, color: '#d45af0'},
];

export function Stream() {
  const t = useSeconds();
  const hits = t < .208 ? '#bddc26' : t < .45 ? '#dc77ef' : t < .65 ? '#c7e64a' : t < .9 ? pink : '#c5e947';
  const spread = motion(t, [0, .25, .47, .67, .83, .92, 1.05, 1.28, 1.40], [.8, .6, .86, 1, 1.25, 2.75, 2.85, .63, .07]);
  const rise = motion(t, [0, .25, .47, .67, .86, .97, 1.21, 1.41], [-34, 9, -65, -76, -114, -185, -226, -245]);
  const flex = motion(t, [0, .65, .86, 1.14, 1.40], [0, 1, 1.8, 5.1, 1]);
  const squeeze = ease(t, 1.18, 1.42);
  const approach = ease(t, 1.5, 1.87);
  return (
    <Stage background={hits}>
      {t < .24 && <g transform={`translate(262 ${-22 - t * 244}) rotate(-15) scale(${1.95 + t * 3})`}><Heart /></g>}
      {t < 1.46 && streamPieces.map(({x, y, w, h, color}, i) => {
        const top = y * (1 - squeeze) + rise * (1 - squeeze) - squeeze * 190;
        const bottom = top + h + squeeze * 495 + flex * (i % 3) * 11;
        const left = 240 + (x - 240) * spread;
        const right = left + w * spread * (1 - squeeze * .6);
        const direction = (x < 239 ? 1 : -1) * flex * 18;
        const upper = top < 135 ? left - direction : left + direction * .55;
        const lower = bottom > 135 ? left - direction * .8 : left + direction * .35;
        return <path key={i} d={`M${upper} ${top}h${right - left}Q${right + direction} ${(top + bottom) / 2} ${lower + right - left} ${bottom}H${lower}Q${left + direction} ${(top + bottom) / 2} ${upper} ${top}Z`} fill={color} stroke={ink} strokeWidth=".52" />;
      })}
      {t >= 1.46 && <g transform={`translate(240 135) rotate(${lerp(31, -12, approach)}) scale(${lerp(4.2, 2.18, approach)})`}>
        <path d="M-31-160V160M31-160V160M-145-32H145M-145 32H145" fill="none" stroke={ink} strokeWidth={lerp(.22, 3.5, approach)} />
        <path d="M-31-160V160M31-160V160M-145-32H145M-145 32H145" fill="none" stroke={paper} strokeWidth={lerp(.05, 3.2, approach)} />
      </g>}
    </Stage>
  );
}

const icons = [teal, orange, '#ed47dc', lime, green, yellow, pink, teal, orange, '#d04de8', lime, green, teal, lime, pink];

export function AppGrid() {
  const t = useSeconds();
  const settle = ease(t, 0, .34);
  const vanish = ease(t, 1.13, 1.45);
  const roll = motion(t, [0, .85, .99, 1.07, 1.15, 1.32, 1.45], [0, 0, .09, .28, .47, .77, 1.22]);
  const front = roll < .27;
  const loaded = Math.floor(motion(t, [0, .20, .4, .57, .70, 1.03], [1, 4, 8, 14, 14, 15]));
  const order = [7, 0, 4, 6, 2, 3, 11, 12, 1, 5, 9, 13, 14, 10, 8];
  const skew = lerp(-22, .8, settle) + 16 * vanish;
  const scale = lerp(2.85, 1, settle) * lerp(1, .32, vanish);
  return (
    <Stage background="#009577">
      <defs>
        <linearGradient id="bathroom" x2=".12" y2="1"><stop stopColor="#009da5" /><stop offset="1" stopColor="#008c55" /></linearGradient>
        <pattern id="appTiles" width="63" height="68" patternUnits="userSpaceOnUse" patternTransform={`translate(52 29) scale(${lerp(1, .53, vanish)})`}><path d="M0 68V0H63" fill="none" stroke="#054a56" strokeWidth="1.05" /></pattern>
        <linearGradient id="phoneFace" x2="0" y2="1"><stop stopColor={paper} /><stop offset="1" stopColor="#f4cfcb" /></linearGradient>
      </defs>
      <rect width="480" height="270" fill="url(#bathroom)" />
      <rect width="480" height="270" fill="url(#appTiles)" />
      <g transform={`translate(240 135) rotate(${lerp(-13, .1, settle) + roll * 14}) scale(${scale}) skewX(${skew}) scale(${Math.max(.074, Math.abs(Math.cos(roll * Math.PI * 1.84)))} 1)`}>
        <path d="M-55-111L62-111L64 108L57 112L-57 111Z" fill={ink} />
        <rect x="-60" y="-111" width="118" height="222" fill={front ? 'url(#phoneFace)' : '#041e28'} stroke="#515459" strokeWidth=".65" />
        <path d="M-60-97H58M-60 92H58" stroke="#a1a098" strokeWidth=".38" />
        <rect x="-9" y="-105" width="16" height="1.5" rx=".7" fill="#b19998" />
        {!front && <g stroke="#23515e" strokeWidth="1.1"><circle cx="-44" cy="-91" r="4.6" /><circle cx="-44" cy="-79" r="3.4" /></g>}
        {front && icons.map((color, i) => {
          const active = order.indexOf(i) < loaded;
          const badge = active && ![4, 8, 10].includes(i);
          return (
            <g key={i} transform={`translate(${-50 + (i % 3) * 36} ${-90 + Math.floor(i / 3) * 38})`} stroke="#463d3c" strokeWidth=".52">
              <rect width="27" height="27" rx="3.5" fill={active ? color : '#d7ed70'} />
              {active && [<path d="M10 8l9 5.5-9 6z" />, <path d="M13 7l5 13h-10z" />, <path d="M13.5 7l6 6.5-6 6-6-6z" />, <Star radius={7} points={5} x={13.5} y={13.5} fill="#ffe38a" stroke={ink} />, <circle cx="13.5" cy="13.5" r="5.5" />, <rect x="9" y="9" width="9" height="9" />].slice(i % 6, i % 6 + 1).map((symbol) => <g key="icon" fill="#ffe68a">{symbol}</g>)}
              {badge && <circle cx="26" cy="-.5" r="3.6" fill="#fa3d48" stroke="#902c42" />}
            </g>
          );
        })}
      </g>
    </Stage>
  );
}
