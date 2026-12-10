import {AbsoluteFill} from 'remotion';
import {clamp, FONTS, sharpOut} from '../timeline';

const crystalArms = [
  {angle: -92, length: 155, width: 13},
  {angle: -48, length: 132, width: 15},
  {angle: -16, length: 206, width: 20},
  {angle: 20, length: 145, width: 11},
  {angle: 58, length: 181, width: 14},
  {angle: 104, length: 102, width: 11},
  {angle: 166, length: 211, width: 19},
  {angle: 226, length: 145, width: 14},
];

const Crystal = ({x, y, angle}: {x: number; y: number; angle: number}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`} fill="#080808">
    {crystalArms.map(({angle: armAngle, length, width}) => (
      <g key={armAngle} transform={`rotate(${armAngle})`}>
        <path d={`M0 9 ${-width} ${-length * 0.4} 3 ${-length * 0.62} ${-width * 0.55} ${-length * 0.79} 5 ${-length} ${width * 0.62} ${-length * 0.73} 2 ${-length * 0.53} ${width} ${-length * 0.23}Z`} />
        <path d={`M0 -8 ${width * 2} ${-length * 0.38} ${width} ${-length * 0.7} 3 ${-length * 0.25}Z`} />
      </g>
    ))}
    <path d="M-42 18 -21 -35 13 -40 41 -6 30 28 -12 42Z" />
  </g>
);

const facadePanels = [
  {shape: '0,0 206,0 420,538 238,678 0,350', shade: '#979797', mesh: 'tight'},
  {shape: '206,0 407,0 582,396 420,538', shade: '#c4c4c4', mesh: 'fine'},
  {shape: '0,350 238,678 444,1080 0,938', shade: '#4d4d4d', mesh: 'tight'},
  {shape: '238,678 420,538 600,810 444,1080', shade: '#8b8b8b', mesh: 'fine'},
  {shape: '407,0 605,0 777,490 582,396', shade: '#a9a9a9', mesh: 'fine'},
  {shape: '420,538 582,396 884,968 600,810', shade: '#c3c3c3', mesh: 'tight'},
  {shape: '0,938 444,1080 0,1080', shade: '#3f3f3f', mesh: 'fine'},
  {shape: '600,810 884,968 1010,1080 444,1080', shade: '#e0e0e0', mesh: 'fine'},
] as const;

const Facade = ({phase}: {phase: number}) => (
  <g>
    <rect width="1300" height="1080" fill="url(#foreshortened-metal)" />
    {facadePanels.map(({shape, shade, mesh}) => (
      <g key={shape}>
        <polygon points={shape} fill={shade} />
        <polygon points={shape} fill={`url(#facade-${mesh})`} />
      </g>
    ))}
    <g clipPath="url(#mesh-ribbon)" transform={`translate(${phase * 1.5} 0)`}>
      {Array.from({length: 47}, (_, index) => {
        const top = -280 + index * 18;
        const bend = top + 440 + index * 3.2;
        return (
          <path
            key={index}
            d={`M${top} -40 Q${bend - 170} 583 ${bend + 440} 1150`}
            fill="none"
            stroke={index % 4 === 0 ? '#121212' : '#fafafa'}
            strokeOpacity={index % 4 === 0 ? 0.74 : 0.72}
            strokeWidth={index % 4 === 0 ? 2.1 : 1.45}
          />
        );
      })}
    </g>
    <path d="M753 0H1300V483Z" fill="#090909" />
    <path d="M747 0 1300 494 M786 0 1300 462 M819 0 1300 436"
      stroke="#f2f2f2" strokeWidth="13" fill="none" />
    <path d="M206 0 420 538 884 968 M0 350 238 678 444 1080 M407 0 582 396 884 968 M0 938 238 678 582 396 793 242 M582 396 703 303 899 520"
      stroke="#f8f8f8" strokeOpacity=".83" strokeWidth="4" fill="none" />
    <path d="M568 0 762 503 M379 0 562 381 M1085 372 831 164"
      stroke="#151515" strokeWidth="5" fill="none" />
  </g>
);

export const ArchitecturalScene = ({f}: {f: number}) => {
  const inverted = f === 10;
  const panelWidth = clamp(f, [0, 1, 2, 5, 10, 12], [785, 352, 970, 1152, 1205, 670]);
  const panelX = f === 0 ? 182 : 0;
  const panelY = f === 0 ? 220 : 0;
  const starX = clamp(f, [0, 2, 6, 11, 12], [1255, 1120, 1255, 1255, 954]);
  const starY = clamp(f, [0, 1, 3, 10, 12], [925, 750, 551, 520, 575], sharpOut);
  const textY = clamp(f, [0, 2, 4, 11, 12], [890, 660, 577, 569, 615], sharpOut);
  const bottomY = clamp(f, [0, 1, 4, 12], [520, 888, 1030, 1070], sharpOut);
  const starAngle = clamp(f, [0, 3, 7, 10, 12], [-28, -12, 15, 38, 63]);

  return (
    <AbsoluteFill style={{backgroundColor: '#f6f6f6', filter: inverted ? 'invert(1)' : undefined}}>
      <svg width={1920} height={1080}>
        <defs>
          <linearGradient id="foreshortened-metal" x1="0%" y1="0%" x2="100%" y2="35%">
            <stop stopColor="#777" />
            <stop offset=".58" stopColor="#bebebe" />
            <stop offset="1" stopColor="#e0e0e0" />
          </linearGradient>
          <pattern id="facade-tight" width="6.5" height="5.5" patternUnits="userSpaceOnUse"
            patternTransform="rotate(-30) skewX(13)">
            <ellipse cx="2" cy="2" rx="1.6" ry="1.32" fill="#101010" />
            <ellipse cx="5.1" cy="4.65" rx="1.6" ry="1.28" fill="#e4e4e4" />
          </pattern>
          <pattern id="facade-fine" width="5" height="7" patternUnits="userSpaceOnUse"
            patternTransform="rotate(-24) skewX(-9)">
            <circle cx="1.25" cy="1.25" r="1.04" fill="#161616" />
            <circle cx="3.65" cy="4.65" r="1.13" fill="#f4f4f4" />
          </pattern>
          <clipPath id="mesh-ribbon">
            <path d="M50 0H440L587 392 898 1080H265L0 566Z" />
          </clipPath>
          <clipPath id="facade-window">
            <rect x={panelX} y={panelY} width={panelWidth} height={1080} />
          </clipPath>
        </defs>
        <rect x={0} y={bottomY} width={1920} height={1080 - bottomY} fill="#040404" />
        <g clipPath="url(#facade-window)">
          <g transform={`translate(${panelX - (f === 0 ? 277 : 0)} ${panelY})`}>
            <Facade phase={f} />
          </g>
          {f === 0 && <rect x={panelX} y={bottomY} width={panelWidth} height={560} fill="#050505" opacity=".78" />}
        </g>
        <g transform={`translate(${starX} ${starY})`}>
          <path d="M-528 303 630 -321" fill="none" stroke="#b5b5b5" strokeWidth="12" opacity=".88" />
          <path d="M-314 14 578 -42 M86 221 302 0" fill="none" stroke="#909090" strokeWidth="2" opacity=".55" />
          {[21, 96, 168].map((offset, index) => (
            <polygon key={offset} transform={`translate(0 ${offset})`}
              points="-80,77 36,32 221,99 5,166" fill={index % 2 === 0 ? '#bebebe' : '#888'} opacity=".52" />
          ))}
          <g style={{filter: f === 0 ? 'invert(1)' : undefined}}>
            <Crystal x={0} y={0} angle={starAngle} />
          </g>
        </g>
        {f > 0 && (
          <g transform={`translate(${starX - 540} ${textY})`} fill="#0d0d0d" fontFamily={FONTS.sans}>
            <text fontSize={64} fontWeight={300} letterSpacing={-1.9}>Architectural</text>
            <text x={4} y={37} fontSize={19} fontWeight={500}>Product Designer:Clu Soh</text>
            <path d="M-221 119H1072" stroke="#161616" strokeOpacity=".73" />
            {[238, 301, 363].map(x => <circle key={x} cx={x} cy={119} r={8} />)}
            <text x={2} y={302} fontSize={11} fontWeight={800}>ASSEMBLE</text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
