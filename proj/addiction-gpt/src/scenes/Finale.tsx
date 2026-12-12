import {Dots, Envelope, Heart, Stage, Star, ease, ink, lerp, motion, orange, paper, pink, purple, ramp, random, teal, useSeconds, yellow} from '../art';

const turn = 2 * Math.PI;
const flashes = [
  {frame: 0, colors: ['#ffd351', '#100713', 'url(#pinkWave)', '#100713'], wave: 11, angle: .34, objects: [4, 0]},
  {frame: 7, colors: ['#dc1beb', '#f6a1d9', '#ff8400', '#21d695'], wave: 0, angle: -.14, objects: [5, 3]},
  {frame: 11, colors: ['#ff5104', 'url(#navyWave)'], wave: 15, angle: .13, objects: [0, 4]},
  {frame: 18, colors: ['#f8e9a1', '#019d6b', '#c9f1c5', '#ffb226', '#ffe8ae', '#00a4c7', '#ffe6a9', '#ff580c'], wave: 13, angle: .13, objects: [1, 0]},
  {frame: 21, colors: ['#0737f8', 'url(#oceanWave)', '#112c3d', '#1479d4'], wave: 14, angle: .57, objects: [2, 3]},
  {frame: 24, colors: ['url(#navyWave)', 'url(#warmWave)', 'url(#navyWave)', '#f3e84b', 'url(#navyWave)', 'url(#warmWave)', 'url(#navyWave)', 'url(#pinkWave)'], wave: 14, angle: .40, objects: []},
  {frame: 31, colors: ['#009e9d', '#ff9c00', '#222232', '#fee26b', '#8e2be9', '#f64abf', '#189dce', '#ffe13c'], wave: 10, angle: .04, objects: []},
  {frame: 35, colors: ['#ff540b', 'url(#oceanWave)'], wave: 13, angle: .09, objects: [1, 5]},
  {frame: 38, colors: ['#ff4bcf', '#0658eb', '#ffe064', '#e77ae0'], wave: 0, angle: .13, objects: [3]},
  {frame: 42, colors: ['#00b1d5', '#132e48', '#ffdd56', '#ff7eaf', '#ffda52', '#116285', '#132e48', '#00a8cd'], wave: 9, angle: .38, objects: []},
  {frame: 46, colors: ['#059f68', '#ffbd00', '#009263', '#ffab24'], wave: 9, angle: -.08, objects: [1, 2]},
  {frame: 50, colors: ['#fe02d0', 'url(#greenWave)', '#ff05d8', 'url(#pinkWave)'], wave: 9, angle: .45, objects: []},
] satisfies {frame: number; colors: string[]; wave: number; angle: number; objects: number[]}[];

function wavePoint(r: number, a: number, bend: number, phase: number) {
  const drift = Math.sin(r * .028 + phase) * bend * (1 - Math.exp(-r / 34));
  return `${240 + Math.cos(a) * r * 1.32 + Math.sin(a) * drift},${135 + Math.sin(a) * r + Math.cos(a) * drift}`;
}

function waveSector(a: number, width: number, bend: number, phase: number) {
  const edge = (angle: number, reverse: boolean) => Array.from({length: 38}, (_, i) => wavePoint(12 * (reverse ? 37 - i : i), angle, bend, phase));
  return `M${edge(a, false).join('L')}L${edge(a + width, true).join('L')}Z`;
}

function Megaphone() {
  return <g stroke={ink} strokeWidth=".72">
    <path d="M-17 8L-1 11L-12 47L-28 41Z" fill="#078c81" />
    <path d="M-46-15L25-43L30 34L-46 12Z" fill="#ffce00" />
    <path d="M-53-14L-32-18L-31 15L-53 11Z" fill="#feae0e" />
    <ellipse cx="26" cy="-5" rx="12" ry="39" fill="#089892" />
    <path d="M-39-14L20-28L18-17L-39-5Z" fill="#fff28b" stroke="none" />
  </g>;
}

function Souvenir({kind}: {kind: number}) {
  if (kind === 0) return <g transform="rotate(-13)">
    <rect x="-76" y="-49" width="152" height="99" fill="#ffb718" stroke={ink} strokeWidth=".6" />
    <rect x="-65" y="-37" width="129" height="69" fill="#ff5500" stroke="#8b3215" strokeWidth=".6" />
    <path d="M-53 27Q-57 1-44 4Q-32 5-25 23Q-21-3-9 0Q5 9 3 28Q30-8 36 9L33 30Z" fill="#fd6ac6" />
    <path d="M-63 39H60M-63 43H40" stroke={ink} strokeWidth=".52" />
  </g>;
  if (kind === 1) return <g stroke={ink} strokeWidth=".65">
    <path d="M-79-20L-18-12L11-45L75-30L66 32L25 54L-24 65L-80 46Z" fill="#e7dfcc" />
    <path d="M-79-20L-24 6L-24 65L-80 46Z" />
    <path d="M11-45L-3-65L-60-63L-79-20L-24 6L13 2L44-32Z" fill="#ed9d75" />
    <path d="M-24 6L16-7L75-30L42 3L17 12Z" fill="#ffdfb6" />
    <circle cx="-21" cy="-27" r="15" fill={teal} /><circle cx="9" cy="-38" r="9" fill={pink} />
  </g>;
  if (kind === 2) return <g transform="rotate(-19)" stroke={ink} strokeWidth=".75">
    <path d="M-35 2Q-32-44 0-46Q33-46 39 2Z" fill="url(#sun)" /><ellipse rx="86" ry="16" cy="12" fill="#057ad0" />
    <path d="M-49 11h12m12 0h12m12 0h12m12 0h12m12 0h12" stroke="#fff07a" strokeWidth="4" strokeLinecap="round" />
    <path d="M-29-19Q-20-36-4-37" stroke="#fff4c4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
  </g>;
  if (kind === 3) return <g>
    <circle cx="-1" cy="-3" r="38" fill="url(#peach)" stroke={ink} strokeWidth=".6" />
    <ellipse rx="75" ry="16" transform="rotate(31)" stroke="#f6e578" strokeWidth="7" fill="none" />
  </g>;
  if (kind === 4) return <g transform="translate(-46 -16) rotate(-10)"><Envelope fill={pink} width={92} height={39} /></g>;
  return <Megaphone />;
}

function IridescentBurst({since}: {since: number}) {
  const zoom = 1 + since * 1.8;
  return (
    <g transform={`translate(240 135) scale(${zoom}) translate(-240 -135)`}>
      <rect width="630" height="440" x="-75" y="-85" fill="url(#iridescentSky)" />
      <g stroke="#a2884c" strokeWidth=".55">
        <path d="M-45 83C24 76 56 104 84 104C117 100 130 115 159 108C193 100 219 114 240 135C229 153 197 158 176 157C149 154 133 170 108 163C84 156 70 176 44 169C18 164-11 176-45 186Z" fill="url(#pinkWave)" />
        <path d="M240 135C269 114 286 134 308 121C329 111 345 126 366 114C406 90 442 115 518 96V180C449 178 415 154 383 168C356 178 340 156 313 164C285 171 265 151 240 135Z" fill="#e9dc3b" />
        <path d="M144-36H367C353-2 333 20 312 37C279 65 285 98 240 135C205 118 206 99 194 78C180 53 193 43 170 25C147 5 141-12 144-36Z" fill="url(#upperWave)" />
        <path d="M139 311C161 276 177 253 182 220C186 187 217 171 240 135C279 162 263 190 297 203C326 214 330 265 364 311Z" fill="url(#lowerWave)" />
      </g>
      <g stroke="#6e7648" strokeWidth=".55">
        <path d="M231 129L109 59Q102 54 106 50Q110 44 116 48L234 126Z" fill="url(#capsule)" />
        <path d="M249 130L401 69Q411 65 413 72Q415 77 406 81L250 134Z" fill="#f673c6" />
        <path d="M238 140L202 238Q200 251 193 246Q185 245 189 235L234 139Z" fill="#64be75" />
        <circle cx="190" cy="137" r="18" fill="url(#bluePurple)" />
        <circle cx="315" cy="155" r="22" fill="url(#mint)" />
        <circle cx="272" cy="205" r="38" fill="url(#peach)" />
      </g>
      <circle cx="240" cy="135" r="4" fill="#ffd14f" />
    </g>
  );
}

export function Burst() {
  const t = useSeconds();
  const next = flashes.findIndex(({frame}) => t + .0001 < frame * 1001 / 24000);
  const flash = next > 0 ? next - 1 : flashes.length - 1;
  const {frame, colors, wave, angle, objects} = flashes[flash];
  const since = t - frame * 1001 / 24000;
  const collapse = ease(t, 2.22, 2.50);
  const spin = angle + since * .42;
  const strips = wave === 0 ? 18 : flash === 0 || flash === 6 ? 16 : 8;
  const thin = flash === 0 || flash === 6 || flash === 9;
  return (
    <Stage background="#0734f4">
      <defs>
        <radialGradient id="navyWave" cx=".55" cy=".6" r=".86"><stop stopColor="#63b6ef" /><stop offset=".48" stopColor="#177dbd" /><stop offset="1" stopColor="#14283f" /></radialGradient>
        <linearGradient id="oceanWave" x2=".44" y2="1"><stop stopColor="#66d7a7" /><stop offset=".56" stopColor="#0795e1" /><stop offset="1" stopColor="#c084d5" /></linearGradient>
        <linearGradient id="pinkWave" x2=".82" y2=".88"><stop stopColor="#f6cca2" /><stop offset=".51" stopColor="#fea2ba" /><stop offset="1" stopColor="#9a57e8" /></linearGradient>
        <linearGradient id="warmWave" x1="0" y1=".16" x2=".7" y2="1"><stop stopColor="#ff8114" /><stop offset=".35" stopColor="#d2de3b" /><stop offset=".55" stopColor="#6dcca8" /><stop offset="1" stopColor="#ff82bf" /></linearGradient>
        <linearGradient id="greenWave" x2=".7" y2="1"><stop stopColor="#42da95" /><stop offset="1" stopColor="#d3ed4c" /></linearGradient>
        <linearGradient id="upperWave" x2=".73" y2="1"><stop stopColor="#ffb800" /><stop offset=".32" stopColor="#d4dc35" /><stop offset=".60" stopColor="#3dba93" /><stop offset="1" stopColor="#ffa8c4" /></linearGradient>
        <radialGradient id="lowerWave" cx=".5" cy=".47" r=".5"><stop stopColor="#ff762a" /><stop offset=".6" stopColor="#bfdc3c" /><stop offset="1" stopColor="#ece646" /></radialGradient>
        <radialGradient id="iridescentSky"><stop offset=".23" stopColor="#86cde6" /><stop offset=".63" stopColor="#258acb" /><stop offset="1" stopColor="#0862b7" /></radialGradient>
      </defs>
      {flash === 5 && <IridescentBurst since={since} />}
      {flash !== 5 && collapse < 1 && <g opacity={1 - collapse} transform={`translate(240 135) scale(1 ${lerp(1, .055, collapse)}) translate(-240 -135)`}>
        {Array.from({length: strips}, (_, i) => {
          const from = spin + i * turn / strips;
          const width = turn / strips;
          const color = colors[i % colors.length];
          const seam = thin ? .15 : .015;
          return <g key={i}>
            <path d={waveSector(from, width + .003, wave, since * 5)} fill={color} stroke="#3e2949" strokeWidth=".35" />
            {thin && <path d={waveSector(from + width - seam, seam + .001, wave, since * 5)} fill={flash === 0 ? '#100814' : '#ffd664'} />}
          </g>;
        })}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = spin + i * .994 + .34;
          const r = 45 + random(i * 17 + flash * 3) * 95 + since * 145;
          const fill = [teal, '#fe67e8', '#f7e557', '#ff8938', purple, '#30da74'][i % 6];
          return (
            <g key={i} transform={`translate(240 135) rotate(${a * 57.2958})`}>
              <path d={`M${r / 2} -1L${r + 45} ${-3 - r * .023}Q${r + 53} 0 ${r + 45} ${3 + r * .023}L${r / 2} 1Q${r / 2 - 3} 0 ${r / 2} -1Z`} fill={fill} stroke={ink} strokeWidth=".5" />
              {i % 2 === 0 && <circle cx={r * 1.13} r={r * .25} fill={['url(#sun)', 'url(#mint)', 'url(#peach)'][i / 2]} stroke={ink} strokeWidth=".5" />}
            </g>
          );
        })}
        {objects.map((kind, i) => {
          const direction = spin + i * 2.82 + (flash === 4 ? .45 : 2.84);
          const r = 113 + since * 144;
          return <g key={kind} transform={`translate(${240 + Math.cos(direction) * r * 1.47} ${135 + Math.sin(direction) * r * .86}) rotate(${i * -21 + flash * 11 + since * 40}) scale(${lerp(.70, 1.19, since * 3)})`}><Souvenir kind={kind} /></g>;
        })}
        {flash === 8 && <g transform="translate(296 95) scale(2.4)"><Heart /></g>}
        <Star x={240} y={135} points={4} radius={6} fill="#fdd929" />
      </g>}
      {collapse > 0 && <g transform={`translate(240 135) rotate(${lerp(-31, -5.7, collapse)})`}>
        <circle r={lerp(64, 20, collapse)} stroke={paper} strokeWidth=".62" opacity={1 - collapse * .58} fill="none" />
        <path d={`M-${271 - collapse * 56} 0L0 ${-9 + collapse * 7}L${271 - collapse * 56} 0L0 ${9 - collapse * 7}Z`} fill={yellow} stroke={ink} strokeWidth=".47" />
        <path d={`M0-180L${8 - collapse * 6} 0L0 180L${-8 + collapse * 6} 0Z`} fill={yellow} stroke={ink} strokeWidth=".47" />
      </g>}
    </Stage>
  );
}

function SidePhone({width}: {width: number}) {
  return (
    <g transform={`scale(${width / 112})`}>
      <rect y="-11" width="112" height="11" fill="url(#phoneMetal)" stroke="#424347" strokeWidth=".54" />
      <path d="M0-11H12V0H0Z" fill="#050406" />
      <path d="M17-8h14v4H17zM35-8h13v4H35z" fill="none" stroke="#dbdcdd" strokeWidth=".52" />
    </g>
  );
}

function Metal() {
  return <defs><linearGradient id="phoneMetal" x2="1" y2=".2"><stop stopColor="#44444a" /><stop offset=".17" stopColor="#bbbdc0" /><stop offset="1" stopColor="#55575b" /></linearGradient></defs>;
}

export function Landing() {
  const t = useSeconds();
  const height = motion(t, [0, .17, .38, .63, .79, 1.03], [74, 80, 80, 142, 166.5, 166.5]);
  const rotate = motion(t, [0, .13, .23, .51, .7, .79, .90, 1.04], [-10, -10, 4, 4, 28, 0, -2.7, 0]);
  const depth = motion(t, [0, .2, .43, .7, .79, 1.1], [24, 31, 2, 9, 0, 0]);
  const y = height - Math.sin(ramp(t, .79, 1.04) * Math.PI) * 3;
  return (
    <Stage background={paper}>
      <Metal />
      {t > .59 && <path d="M0 166.7H480" stroke="#666760" strokeWidth=".48" />}
      <g transform={`translate(${lerp(244, 247, ease(t, .5, .79))} ${y}) rotate(${rotate})`}>
        {depth > .6 && <path d={`M-56 ${-11 - depth}H55L56-11H-56Z`} fill="#060608" stroke="#444448" strokeWidth=".58" />}
        <g transform="translate(-56)"><SidePhone width={112} /></g>
      </g>
    </Stage>
  );
}

function NotificationBubble({scale}: {scale: number}) {
  return <g transform={`scale(${scale})`}>
    <path d="M-4.5-5H4.5A4.5 4.5 0 0 1 4.5 4H2L-.2 7L-.3 4H-4.5A4.5 4.5 0 0 1-4.5-5Z" fill={paper} stroke="#565450" strokeWidth=".73" />
    <g transform="translate(0 -.45) scale(.32)"><Dots fill="#565450" /></g>
  </g>;
}

export function QuietRoom() {
  const t = useSeconds();
  const breath = Math.sin(t * 3.8) * .7;
  const drop = motion(t, [0, .19, .45, .79, 4.85, 5.56, 6.64, 6.85], [-18, -10, 1, 0, 0, -10, -12, -22]);
  const noticed = ease(t, 5.4, 6.33);
  const bubble = ease(t, 3.77, 3.95);
  return (
    <Stage background={paper}>
      <Metal />
      <g fill="none" stroke="#55544d" strokeWidth=".55" strokeLinejoin="round">
        <path d="M149 202L158.5 101L228 72L255 72L317 102L307.5 202Z" />
        <path d="M203 95L255 72M228 72L241 79M251 84L289 102L282 178" />
      </g>
      <path d="M170 199C163 190 161 180 160 168C159 152 163 134 168 121C175 105 190 97 203 98C215 98 223 108 227 129L217 173Z" fill={paper} stroke="#53534c" strokeWidth=".49" transform={`translate(0 ${breath})`} />
      <g transform={`translate(${noticed * 2} ${breath - noticed * 1.8})`}>
        <path d="M220 103C220 98 223 95 227 96C231 96 234 99 234 103L228 108Z" fill="#ff6e1e" stroke={ink} strokeWidth=".43" />
        <path d="M222 102Q228 98 231 103L228 107L224 106Z" fill={paper} stroke={ink} strokeWidth=".4" />
        <path d="M228 103L233 103L236 105" fill="none" stroke={ink} strokeWidth=".48" />
        <circle cx="228" cy="102.9" r=".75" />
      </g>
      <path d="M182 198L185 170C195 154 209 129 222 115C232 108 248 114 251 127C255 146 254 170 255 191L271 199L272 202H223L221 199L216 202Z" fill="#00080a" />
      <path d="M164 182L181 174C187 157 196 134 208 122C220 109 236 110 243 125C249 141 247 169 250 194L267 200L268 202H222L221 195Q216 202 209 202H184Q170 198 164 182Z" fill="#00a6ac" />
      <path d="M181 174L179 181M218 155L220 187" fill="none" stroke="#045c64" strokeWidth=".72" />
      <g transform={`translate(${noticed * 6} ${breath}) rotate(${drop} 192 127)`}>
        <path d="M191 126L221 121C223 139 231 147 246 157C252 161 257 170 251 170C253 175 251 178 247 176C249 181 245 184 242 179C241 184 237 183 236 179L233 174C216 166 201 162 194 141Z" fill={orange} />
        <path d="M236 159q9 4 15 11m-18-6q8 4 14 12m-16-6q5 3 11 9" fill="none" stroke="#952608" strokeWidth=".48" />
      </g>
      <g transform="translate(275 202)"><SidePhone width={25} /></g>
      {bubble > 0 && <g transform={`translate(296 ${193 - Math.sin(t * 4) * .65})`}><NotificationBubble scale={bubble * .44} /></g>}
    </Stage>
  );
}

export function HandCloseup() {
  const t = useSeconds();
  const lift = motion(t, [0, .25, .60, .97, 1.22, 1.42, 1.65, 1.93, 2.17, 2.54, 2.92, 3.36, 3.54, 3.86], [0, 0, -9, -24, -18, -26, -15, -20, -5, -1, -4, 1, -4, 1]);
  const hover = motion(t, [0, .56, 1.18, 1.65, 2.31, 3.8], [0, -7, -15, -14, -1, 0]);
  return (
    <Stage background={paper}>
      <Metal />
      <defs><clipPath id="closeFrame"><rect x="132" y="111" width="216" height="92" /></clipPath></defs>
      <g clipPath="url(#closeFrame)">
        <path d="M124 123L175 129L193 184L239 202L248 208H125Z" fill="#02090a" />
        <path d="M123 121L167 135L179 189L220 203L228 206H125Z" fill="#00a6ac" />
        <g transform={`translate(${hover} ${lift}) rotate(${lift * .23} 141 118)`}>
          <path d="M119 96L188 98C209 106 220 120 239 127L258 132C264 134 272 140 276 146C280 152 275 159 269 156C274 160 276 165 271 170C268 173 264 171 261 168C264 173 268 179 262 183C257 187 252 182 248 177L241 168C245 176 252 183 245 188C240 192 235 186 232 181L225 174C194 165 155 157 131 132L119 122Z" fill={orange} stroke="#d84312" strokeWidth=".42" />
          <path d="M260 143Q265 147 269 155M243 152Q250 156 261 168M235 164Q239 168 243 175M250 140l5 3M268 146q5-2 6 3q1 3-3 3q-3-1-3-6zm-2 16q3-1 5 3q1 3-2 3q-3-1-3-6zm-9 12q4-2 5 3q1 3-2 3q-3-1-3-6zm-18 3q4-2 5 3q1 4-2 3q-3-2-3-6z" fill="none" stroke="#91270d" strokeWidth=".7" />
        </g>
        <g transform="translate(251 202.6) scale(.46)">
          <rect width="111" height="11" y="-11" fill="#acadae" stroke="#77767a" strokeWidth=".54" />
          <path d="M68-8h15v5H68zM87-8h14v5H87z" fill="none" stroke="#e2e2e1" strokeWidth=".7" />
        </g>
        <g transform={`translate(297 ${183 + Math.sin(t * 7) * .55})`}><NotificationBubble scale={1} /></g>
      </g>
      <rect x="132" y="111" width="215.5" height="91.7" fill="none" stroke="#373733" strokeWidth=".55" />
    </Stage>
  );
}

export function Tail() {
  const t = useSeconds();
  return <Stage background={t < 1.54 ? '#1a1819' : '#000'} />;
}
