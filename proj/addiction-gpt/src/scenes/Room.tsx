import {ink, orange, paper, purple, teal, Stage, ease, lerp, motion, ramp, random, useSeconds} from '../art';

const backWall = 'M164 218L178 93L263 55L341 93L328 218Z';
const coat = 'M185 155C191 109 213 79 248 75C268 72 281 79 293 91L288 125L254 146C228 148 206 156 185 155Z';
const backLeg = 'M259 154C267 141 280 139 292 146C304 154 298 169 290 185L268 209L287 215V218H240L243 193Z';
const frontLeg = 'M185 154C207 157 228 145 252 143C263 141 276 141 282 148C292 161 274 190 255 211L274 215V218H224L235 194C222 198 211 198 202 193C187 184 181 172 185 154Z';
const arm = 'M239 113L274 104L276 99C267 94 269 89 276 88C272 83 278 80 283 84L294 90L298 85C305 83 307 87 304 93L295 113L286 143L255 144C249 136 242 124 239 113Z';

export function Clock({x = 313, y = 128, angle = 0, dark = false}: {x?: number; y?: number; angle?: number; dark?: boolean}) {
  return (
    <g transform={`translate(${x} ${y}) skewX(-9)`}>
      <ellipse rx="11.2" ry="13.4" fill={dark ? '#063248' : '#794323'} stroke={ink} strokeWidth=".5" />
      <ellipse cx="-.45" cy="-1" rx="8.7" ry="11" fill={dark ? '#4facae' : paper} />
      <g fill={dark ? '#0b5361' : ink}><circle cy="-8" r=".6" /><circle cy="6" r=".6" /><circle cx="-6" cy="-1" r=".6" /><circle cx="6" cy="-1" r=".6" /></g>
      <path d="M-3-6L0-1 4-3" transform={`rotate(${angle} 0 -1)`} stroke={ink} strokeWidth="1.05" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Toilet() {
  return (
    <g fill="#87c8ae" stroke="#163e3d" strokeWidth=".64" strokeLinejoin="round">
      <path d="M174 177H188V198L225 199L226 207C224 214 215 215 211 215L211 218H185V214Q184 207 176 205Z" />
      <path d="M175 183H187M187 197H225V202H188M196 215H215" fill="none" />
      <rect x="178" y="187" width="6.1" height="2.7" rx="1.3" fill={paper} />
    </g>
  );
}

function Desk() {
  return (
    <g stroke="#241919" strokeWidth=".6">
      <path d="M188 218V202Q185 197 187 189M194 204L215 211Q218 212 220 218" fill="none" />
      <path d="M181 179Q180 173 183 172Q188 170 191 182L194 192Q193 195 190 195Z" fill="#f5de88" />
      <path d="M196 194L215 191Q223 190 221 198Q220 201 211 202L197 203Q191 202 196 194Z" fill="#f5de88" />
      <path d="M286 167H329V175H286Z" fill="#e0cf7f" />
      <path d="M297 176H325L323 218H296Z" fill="#f3e786" />
      <path d="M300 172H324L323 179H299Z" fill="#302e20" />
      <path d="M296 166L306 145H330L326 168Z" fill={ink} />
      <path d="M295 165H325V168H291Z" fill="#dad1ac" />
      <path d="M305 179L305 218M298 189H303" fill="none" />
      <path d="M291 126L296 123 301 137 291 143 287 130Z" fill="#cc54d0" />
      <path d="M290 130l5-2m-4 5l5-2m-5 5l5-2" stroke={paper} />
    </g>
  );
}

function Books({t, left}: {t: number; left: boolean}) {
  const colors = [paper, purple, '#04ac82', '#f8e36e', '#fb5f44', '#0b83aa', paper];
  let level = 218;
  return (
    <g stroke={ink} strokeWidth=".5">
      {Array.from({length: left ? 19 : 12}, (_, i) => {
        const width = (left ? 24 : 19) + random(i * 7 + (left ? 7 : 0)) * 23;
        const height = 3.5 + random(i * 11) * (i < 8 ? 8.8 : 4.7);
        level -= height;
        const x = (left ? 174 : 284) + random(i * 9 + 2) * (left ? 13 : 8);
        const color = colors[i < 9 ? i % colors.length : i % 5 === 4 ? 2 : 0];
        const start = (left ? .75 : .17) + i * (left ? .044 : .098);
        const build = ease(t, start, start + (left ? .2 : .16));
        return build > 0 && (
          <g key={i} transform={`translate(${x + (1 - build) * (left ? -44 : 35)} ${level - (1 - build) * 24}) rotate(${(1 - build) * 29 + (i % 4 - 1.5) * .75})`}>
            <rect width={width} height={height} fill={color} />
            <path d={`M${width * .52} .6H${width - .4}V${height - .6}H${width * .52}Z`} fill={paper} />
            <path d={`M${width * .57} ${height * .45}H${width * .96}`} opacity=".45" />
          </g>
        );
      })}
    </g>
  );
}

function Flames({t}: {t: number}) {
  return (
    <g stroke="#813043" strokeWidth=".6" strokeLinejoin="round">
      <path d="M47 218L86 168L85 196L99 181L99 195L126 167L121 218Z" fill="#ff94cd" />
      <path d="M81 218L95 202V214L103 210L101 218Z" fill="#fff499" stroke="none" />
      <path d={`M317 218L322 135L343 ${103 + Math.sin(t * 7) * 2}L357 151L447 57L445 145L464 125L459 189L486 165V218Z`} fill="#ff9ac5" />
      <path d="M340 218L369 184L367 212L377 206L373 218Z" fill="#00a4cf" />
      <path d="M363 218L413 152L412 193L425 180L425 199L441 187L438 218Z" fill="#f8e780" stroke="none" />
      <path d="M414 151L417 133L428 122L424 138Z" fill="#f6e971" stroke="none" />
      <path d="M359 158L430 82M396 159l8-10m-28 33l10-13" fill="none" />
      {t > 2.4 && <g transform={`translate(${lerp(-64, -5, ease(t, 2.4, 2.69))} 0)`}><path d="M0 264L2 198L35 163L33 207L83 150L73 219L90 209L72 244L82 241L67 270H0Z" fill="#f4ed88" /></g>}
      {t > 2.28 && <path d="M169 77L188 55L184 67L199 53L191 72Z" fill="#fff79c" />}
    </g>
  );
}

export function Room({office = false}: {office?: boolean}) {
  const t = useSeconds();
  const land = ease(t, .17, .55);
  const entry = office ? 'translate(-5 -18) scale(1.012 1.083)' : `translate(${lerp(23, 0, land)} ${lerp(36, 0, land)}) rotate(${lerp(-8, 0, land)} 240 140) scale(${lerp(.93, 1, land)} ${lerp(.81, 1, land)})`;
  const twitch = office ? Math.sin(t * 9) * .9 : motion(t, [0, .28, .52, 1.2, 1.52, 2.15, 2.58], [-17, -13, 0, 0, -2, 1, -4]);
  return (
    <Stage background={office ? '#ff5800' : '#faed00'}>
      <defs>
        <linearGradient id="yellowRoom" x2=".1" y2="1"><stop stopColor="#e4d700" /><stop offset=".4" stopColor="#f5ed00" /><stop offset="1" stopColor="#f4ee9a" /></linearGradient>
        <linearGradient id="corridor" x2=".13" y2="1"><stop offset=".3" stopColor="#020306" /><stop offset="1" stopColor="#006e90" /></linearGradient>
        <linearGradient id="tiles" x2=".05" y2="1"><stop stopColor="#009fb9" /><stop offset="1" stopColor="#008749" /></linearGradient>
        <pattern id="tileGrid" width="23" height="20" patternUnits="userSpaceOnUse" patternTransform="translate(8 8) skewX(-7)"><path d="M0 20V0H23" fill="none" stroke="#043d46" strokeWidth=".73" /></pattern>
        <clipPath id="wallClip"><path d={backWall} /></clipPath>
      </defs>
      {!office && <rect width="480" height="270" fill="url(#yellowRoom)" />}
      {office && <><Flames t={t} /><path d="M0 218H480" stroke="#a53a15" strokeWidth=".65" /></>}
      {!office && <path d="M73 217L164 210L201 218Z" opacity={land} />}
      <g transform={entry}>
        <path d="M129 218L142 92L233 56L263 55L178 94L165 218Z" fill="url(#corridor)" stroke={ink} strokeWidth=".6" />
        <path d={backWall} fill={office ? '#d4b196' : 'url(#tiles)'} />
        {!office && <path d={backWall} fill="url(#tileGrid)" />}
        <path d={backWall} fill="none" stroke="#1c4045" strokeWidth=".55" />
        <g clipPath="url(#wallClip)">
          <Clock angle={t * (office ? 510 : 74)} />
          {office ? <Desk /> : <Toilet />}
          <path d={coat} fill={paper} />
          <path d={backLeg} fill={ink} transform={`rotate(${twitch * 1.4} 255 150)`} />
          <path d={arm} fill={orange} stroke="#8e3217" strokeWidth=".55" transform={`rotate(${twitch * .62} 247 119)`} />
          <path d="M238 99Q240 126 253 142M264 125L276 107M293 94q4 2 1 11m3-11q3 3 0 10m3-12q3 2 0 8" stroke="#642c21" strokeWidth=".68" fill="none" />
          <g transform={`rotate(${twitch * .62} 247 119)`}>
            <path d="M279 82Q279 74 287 74Q293 75 295 80L286 86Z" fill="#ff7200" stroke={ink} strokeWidth=".55" />
            <path d="M282 79Q286 76 289 81L286 84L282 83Z" fill={paper} /><circle cx="287" cy="80.8" r="1" />
            <path d="M291 77L292 83L299 83" fill="none" stroke={ink} strokeWidth=".8" />
            <path d="M296 87L304 86L306 89L297 91Z" fill={ink} />
          </g>
          <g transform={`rotate(${twitch} 250 154)`}>
            <path d={frontLeg} fill={teal} />
            <path d="M205 193Q225 198 235 193L251 162" fill="none" stroke="#00566d" strokeWidth=".7" />
          </g>
          {office && <><Books t={t} left /><Books t={t} left={false} /></>}
        </g>
      </g>
    </Stage>
  );
}

function Hills({t, y}: {t: number; y: number}) {
  const bend = Math.cos(t * 2.5) * 27;
  return (
    <g>
      <ellipse cx={250 + Math.sin(t * 1.45) * 142} cy={y - 39} rx="243" ry="79" fill="url(#seaGlow)" />
      <path d={`M0 ${y}C43 ${y - 10} 61 ${y - 38 - bend} 101 ${y - 15}S168 ${y - 43 + bend} 223 ${y - 28}S284 ${y - 29} 331 ${y - 49 - bend}S405 ${y - 70 + bend} 437 ${y - 56}S468 ${y - 34} 480 ${y - 25}V270H0Z`} fill="url(#sea)" stroke="#1e586e" strokeWidth=".6" />
    </g>
  );
}

function NightDefs() {
  return (
    <defs>
      <linearGradient id="nightWall" x2=".3" y2="1"><stop stopColor="#0786ae" /><stop offset=".53" stopColor="#154c64" /><stop offset="1" stopColor="#02080b" /></linearGradient>
      <linearGradient id="nightSide" x2=".5" y2="1"><stop stopColor="#000" /><stop offset=".43" stopColor="#03060c" /><stop offset="1" stopColor="#00759f" /></linearGradient>
      <radialGradient id="seaGlow"><stop offset=".32" stopColor="#004777" /><stop offset=".76" stopColor="#004778" stopOpacity=".82" /><stop offset="1" stopColor="#065181" stopOpacity="0" /></radialGradient>
      <linearGradient id="sea" x2="0" y2="1"><stop stopColor="#02090f" /><stop offset=".6" stopColor="#000" /></linearGradient>
      <linearGradient id="beamFill" x2="0" y2="1"><stop stopColor="#fff387" /><stop offset=".54" stopColor="#81d9b0" /><stop offset="1" stopColor="#00aacd" /></linearGradient>
      <linearGradient id="mintLight" x2=".22" y2="1"><stop stopColor="#00ff83" stopOpacity="0" /><stop offset="1" stopColor="#58ffa5" /></linearGradient>
    </defs>
  );
}

export function NightRoom() {
  const t = useSeconds();
  const flip = ease(t, .82, 2.46);
  const angle = flip * Math.PI * 2;
  const scaleX = Math.cos(angle);
  const side = Math.sin(angle);
  const pull = ease(t, 2.36, 2.52);
  return (
    <Stage background="#000">
      <NightDefs />
      <Hills t={t + .4} y={218} />
      <g transform={`translate(235 ${lerp(139, 107, pull)}) rotate(${side * 8}) scale(${(.37 + .63 * Math.abs(scaleX)) * (scaleX < 0 ? -1 : 1)} ${1 - pull * .28}) translate(-235 -139)`}>
        <path d="M129 218L142 92L233 56L263 55L178 94L165 218Z" fill="url(#nightSide)" stroke="#25576b" strokeWidth=".8" />
        <path d={backWall} fill="url(#nightWall)" stroke="#18546e" strokeWidth=".65" />
        <Clock x={308} y={120} angle={31} dark />
        <path d="M257 58L291 65L302 100L281 89Z" fill="url(#mintLight)" />
        <path d="M165 218V176H188C190 134 212 83 249 76C270 72 290 82 294 96L298 110C298 122 290 133 290 139C305 155 288 181 269 211L286 217L286 218Z" fill="#000003" />
        <path d="M277 81C274 78 277 73 282 74C287 74 291 77 290 82L284 83L284 79Z" fill="#03080a" />
        <path d="M278 80Q282 76 286 81L283 85L280 84Z" fill="#8affc4" /><circle cx="283" cy="81" r="1.1" fill={ink} />
        <path d="M291 87l5-2m-2 7q4 0 5 5m-4-3 3 6" fill="none" stroke="#28534e" strokeWidth=".62" />
      </g>
      <path d="M0 218H480" stroke="#17485a" strokeWidth=".5" />
    </Stage>
  );
}

export function Beam() {
  const t = useSeconds();
  const lift = ease(t, 2.07, 2.65);
  const top = lerp(48, -115, lift);
  const ray = lerp(1, .25, lift);
  const x = 241 + Math.sin(t * 2.3) * 3;
  const wobble = Math.sin(t * 5.5) * 9;
  const bottom = 279;
  return (
    <Stage background="#000">
      <NightDefs />
      <Hills t={t} y={278} />
      <g transform={`translate(${x} ${top}) scale(${ray} 1)`}>
        <path d={`M-5 12C-13 63 -20 88 -31 103C-53 127 -40 149 -51 173S-76 205 -96 ${bottom - top}H94C64 209 57 196 54 176S43 149 43 135C42 115 28 107 24 85S17 54 5 12Z`} fill="url(#beamFill)" opacity=".37" />
        <path d={`M-6 12C-12 53-18 68-21 87C-26 110-30 133-34 149Q-47 191-55 ${bottom - top}H62Q50 194 39 172C29 151 30 127 25 112Q19 76 6 12Z`} fill="#f9f37c" />
        <path d={`M-3 13C-4 46-17 63 -13 75C-9 92 ${-20 + wobble} 102 -17 118C-15 137-30 157-35 ${bottom - top}H46C44 175 33 149 ${25 + wobble} 126C22 108 19 102 17 85C14 70 4 50 4 13Z`} fill="url(#beamFill)" />
        <path d="M0 24V53M-7 86l-4 11M5 105v17" stroke="#daffda" strokeWidth=".5" opacity=".65" />
        <path d="M-41 3Q-29-5-16-5L-12-11Q0-18 12-11L16-5Q30-4 41 3Q25 11 5 12L3 15H-3L-6 12Q-26 11-41 3Z" fill="#010b0d" stroke="#185353" strokeWidth=".7" />
        <path d="M-41 3Q0 1 41 3Q28 11 5 12L2 16H-3L-6 12Q-27 11-41 3Z" fill="#ffdb56" />
        <path d="M-11-6Q0-9 11-6M-23 0h9m28 0h9" fill="none" stroke="#1f9ba1" strokeWidth="1.3" strokeLinecap="round" />
        <circle cy="-15" r="1" fill="#8bd3b9" />
      </g>
      <g transform={`translate(${x + wobble * .53} ${lerp(169, 102, ease(t, 0, 2.33)) - lift * 119}) rotate(${t * 58}) scale(${1 - lift * .65})`}>
        <circle r="13" fill="url(#mintLight)" opacity=".25" />
        <path d="M-7-5L3-8 7-3 6 5-4 8-8 2Z" fill="#0a0911" stroke="#e3ffe2" strokeWidth=".72" />
        <path d="M-6-4L3-6 5 4-4 5Z" fill="#010309" />
      </g>
      <path d={`M0 270V${242 - wobble}Q39 ${188 - wobble} 87 243T187 274H0Z M480 270V${239 + wobble}Q432 ${203 + wobble} 397 240T307 274Z`} fill="url(#sea)" stroke="#125482" strokeWidth=".65" opacity=".77" />
    </Stage>
  );
}

export function Falling() {
  const t = useSeconds();
  const p = ease(t, .17, .50);
  const catchup = ease(t, 1.13, 1.59);
  const angle = motion(t, [0, .35, .71, 1.05, 1.31, 1.65], [16, 2, -8, 9, 81, 109]);
  const x = 239 + Math.sin(t * 4) * 11;
  const y = motion(t, [0, .25, .52, .95, 1.45, 1.64], [424, 209, 122, 129, 145, 143]);
  return (
    <Stage background="#000">
      <NightDefs />
      {t < .27 && <path d={`M148 ${-4 - t * 320}L318 ${-4 - t * 320}L244 ${177 - t * 500}Z`} fill="url(#beamFill)" />}
      {t > 1.17 && <g opacity={catchup} transform={`translate(240 142) rotate(${lerp(-64, 28, catchup)}) scale(${catchup})`}><rect x="-104" y="-62" width="208" height="124" fill="url(#peach)" /><rect x="-104" y="-62" width="208" height="124" fill="none" stroke="#e44383" strokeWidth="1.2" /></g>}
      <g style={{filter: t > 1.39 ? 'brightness(0)' : undefined}} transform={`translate(${x} ${y}) rotate(${angle}) scale(${lerp(.37, 1, p) * lerp(1, .64, catchup)})`}>
        <path d="M-45 23C-53 4-39-32-17-44C13-52 29-21 32 7C33 32 11 50-11 49C-31 48-42 39-45 23Z" fill="#73abcd" />
        <path d="M-47 17C-47-12-29-20-16-31L-7-48L-6-60Q-3-64-2-59L-1-54L3-63Q8-65 6-60L3-52L9-58Q15-59 10-53L6-45C2-16-17 10-32 17Z" fill="#2474bc" />
        <path d="M19 24C17 10 26-17 21-38L17-45Q16-51 20-48L24-44L25-55Q28-61 30-55L30-48L34-57Q38-58 36-52L34-44L40-49Q45-51 42-45L37-37C48-3 41 15 37 22Q29 32 19 24Z" fill="#2474bc" />
        <path d="M-45 22C-27-1-13-3-4 10C1 4 10 0 21 9C39 22 19 58 11 77L3 94Q-2 97-2 89L0 52L-9 66L-17 94Q-21 98-21 86L-21 65Q-40 54-45 22Z" fill="#224488" stroke="#14265d" strokeWidth=".6" />
        <path d="M-13 17Q0 12-3 36Q-8 46-10 58" fill="none" stroke="#10295a" strokeWidth=".65" />
        <path d="M-1-45Q-2-52 3-53Q9-53 9-45Z" fill={paper} /><circle cx="4" cy="-48" r="1.3" />
        <path d="M9-73h11v2H9z" fill="#7cf4a0" />
      </g>
    </Stage>
  );
}

const screenPose = 'M-84 35L-50 3C-56-25-51-60-28-62C-3-64 6-39 11-17C9-44 23-62 41-62C72-62 90-38 86 16C84 58 75 69 59 71H-10L-10 54L-83 55Z';

export function ScreenWarp() {
  const t = useSeconds();
  const portrait = ease(t, .88, 1.03);
  const trapezoid = ease(t, .50, .63) * (1 - portrait);
  const triangle = ease(t, 1.06, 1.26);
  const flatten = ease(t, 1.73, 1.92);
  const shift = (a: number, b: number, c: number) => lerp(lerp(a, b, trapezoid), c, triangle);
  const p = [
    [shift(-88, -131, -75), shift(-84, -41, -95)],
    [shift(88, 90, 64), shift(-84, -51, -62)],
    [shift(88, 99, -76), shift(78, -16, 104)],
    [shift(-88, -125, -92), shift(78, 74, 100)],
  ];
  const outline = p.map(([x, y]) => `${x},${y}`).join(' ');
  const scaleY = lerp(1, .0025, flatten);
  const rotation = motion(t, [0, .25, .80, 1.01, 1.27, 1.85, 2.29], [5, 0, 0, 12, 0, -3, -43]);
  const width = motion(t, [0, .26, .59, .87, 1.02, 1.26, 1.78, 1.94], [1.77, 1, 1.04, 1.04, .48, 1, 1, 2.2]);
  const height = motion(t, [0, .27, .60, .92, 1.01, 1.25], [.85, 1.04, 1, 1, .61, .95]);
  return (
    <Stage background="#000">
      <defs>
        <linearGradient id="screenHeat" x2="1" y2=".6"><stop stopColor="#ff470f" /><stop offset="1" stopColor="#f971b6" /></linearGradient>
        <filter id="screenBloom" x="-30%" y="-35%" width="160%" height="170%"><feGaussianBlur stdDeviation="6" /></filter>
        <clipPath id="screenShape"><polygon points={outline} /></clipPath>
      </defs>
      <g transform={`translate(${lerp(238, 232, trapezoid)} 135) rotate(${rotation}) scale(${width} ${height * scaleY})`}>
        <polygon points={outline} fill="#f06d9d" filter="url(#screenBloom)" opacity={1 - flatten} />
        <polygon points={outline} fill="url(#screenHeat)" stroke="#ff8ad2" strokeWidth=".75" />
        <g clipPath="url(#screenShape)">
          {trapezoid < .51 ? <path d={screenPose} fill="#030101" transform="translate(0 -18) scale(1 1.32)" /> : <path d={triangle < .5 ? 'M-123-41L-110 15 11-54H131V105H-132Z' : 'M-93-114L-50-87C-18-89 37-83 41-62C46-43 20-20-2-4L-70 104H-91L-37-37C-75-32-79-58-79-81Z'} fill="#030101" />}
          {trapezoid < .5 && <path d="M-19 64Q-11 41-24 26Q-34 16-27 13Q-20 10-7 25L-20 4Q-22-2-18-4Q-11-8 3 17L-7-5Q-8-12-2-12L14 18L12-4Q18-18 24 19L33 27L22-22" fill="none" stroke="#2c171b" strokeWidth="1.4" />}
        </g>
        <polygon points={outline} fill="none" stroke="#c77990" strokeWidth=".6" />
      </g>
    </Stage>
  );
}
