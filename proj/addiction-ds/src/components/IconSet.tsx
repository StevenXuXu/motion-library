import React from 'react';

export type BurstIconType =
  | 'clock'
  | 'megaphone'
  | 'book'
  | 'notebook'
  | 'tablet'
  | 'pencil'
  | 'heart'
  | 'bubble'
  | 'phone'
  | 'camera'
  | 'note'
  | 'mail'
  | 'star'
  | 'brain'
  | 'cloud'
  | 'tv'
  | 'ticket'
  | 'leaf'
  | 'pizza'
  | 'planet'
  | 'box'
  | 'bell'
  | 'photo'
  | 'paint';

const S = {stroke: '#171018', strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const icon = (type: BurstIconType): React.ReactNode => {
  switch (type) {
    case 'clock':
      return (
        <g>
          <circle cx={4} cy={5} r={58} fill="#2a1020" opacity={0.35} />
          <circle r={58} fill="#f5a3ce" {...S} />
          <circle r={45} fill="#e8f0f2" {...S} />
          <g stroke="#1a121b" strokeWidth={7}>
            <line x1={0} y1={0} x2={0} y2={-31} />
            <line x1={0} y1={0} x2={24} y2={12} />
          </g>
          <circle r={6} fill="#ff5a20" />
          <g stroke="#1a121b" strokeWidth={3}>
            <line x1={0} y1={-40} x2={0} y2={-35} />
            <line x1={40} y1={0} x2={35} y2={0} />
            <line x1={-40} y1={0} x2={-35} y2={0} />
            <line x1={0} y1={40} x2={0} y2={35} />
          </g>
        </g>
      );
    case 'megaphone':
      return (
        <g>
          <path d="M 8 38 L 90 38 L 90 78 L 8 78 Z" fill="#f5dc3c" {...S} />
          <path d="M 90 38 L 132 8 L 132 108 L 90 78 Z" fill="#f5dc3c" {...S} />
          <path d="M 88 38 L 132 8 L 134 32 L 98 56 Z" fill="#f7f1df" />
          <path d="M 100 58 L 132 36" stroke="#1a121b" strokeWidth={4} />
          <path d="M 6 50 C -28 44 -38 76 -2 84" fill="#14b49e" {...S} />
          <circle cx={8} cy={58} r={15} fill="#ff7c2e" {...S} />
          <rect x={36} y={78} width={24} height={40} rx={8} fill="#0e9e88" {...S} transform="rotate(-12 48 98)" />
          <path d="M 28 20 L 78 20" stroke="#1a121b" strokeWidth={4} opacity={0.4} />
        </g>
      );
    case 'book':
      return (
        <g>
          <path d="M -120 32 C -85 4 -35 2 0 26 L 0 100 C -39 76 -83 78 -120 102 Z" fill="#f8f3e2" {...S} />
          <path d="M 120 32 C 85 4 35 2 0 26 L 0 100 C 39 76 83 78 120 102 Z" fill="#f2e9d0" {...S} />
          <path d="M -120 32 L -138 12 L -18 6 L 0 26 Z" fill="#f1d53b" {...S} />
          <path d="M 120 32 L 138 12 L 18 6 L 0 26 Z" fill="#ffde54" {...S} />
          {[-80, -50, -20].map((y, i) => (
            <React.Fragment key={i}>
              <line x1={-98} y1={y + 32} x2={-20} y2={y + 26} stroke="#1a121b" strokeWidth={4} opacity={0.6} />
              <line x1={22} y1={y + 26} x2={100} y2={y + 30} stroke="#1a121b" strokeWidth={4} opacity={0.6} />
            </React.Fragment>
          ))}
        </g>
      );
    case 'notebook':
      return (
        <g transform="rotate(-7)">
          <rect x={-80} y={-100} width={164} height={190} rx={8} fill="#f3dd38" {...S} />
          <g stroke="#1a121b" strokeWidth={4} opacity={0.65}>
            {Array.from({length: 6}).map((_, i) => (
              <line key={i} x1={-52} y1={-64 + i * 23} x2={72} y2={-64 + i * 23} />
            ))}
          </g>
          <g fill="#151019">
            {Array.from({length: 7}).map((_, i) => (
              <circle key={i} cx={-82} cy={-78 + i * 25} r={5} />
            ))}
          </g>
          <rect x={-24} y={-16} width={78} height={74} fill="#ff8fc9" stroke="#171018" strokeWidth={4} transform="rotate(8)" />
        </g>
      );
    case 'tablet':
      return (
        <g transform="rotate(-9)">
          <rect x={-88} y={-72} width={176} height={140} rx={14} fill="#f4edda" {...S} />
          <rect x={-74} y={-58} width={148} height={100} rx={4} fill="#11b2c6" stroke="#171018" strokeWidth={4} />
          <circle cx={-26} cy={-6} r={29} fill="#ff7bc4" stroke="#171018" strokeWidth={4} />
          <path d="M 4 28 L 36 -10 L 62 28 Z" fill="#53dc63" stroke="#171018" strokeWidth={4} />
          <circle cx={46} cy={-36} r={12} fill="#f7df3d" />
        </g>
      );
    case 'pencil':
      return (
        <g transform="rotate(-32)">
          <rect x={-140} y={-24} width={208} height={48} rx={6} fill="#f2d53c" {...S} />
          <rect x={68} y={-24} width={30} height={48} fill="#ff8fc6" {...S} />
          <polygon points="-140,-24 -140,24 -188,0" fill="#f4e6c4" {...S} />
          <polygon points="-176,-7 -176,7 -188,0" fill="#1a121b" />
          <path d="M -100 -10 H 50" stroke="#b99b1a" strokeWidth={5} opacity={0.55} />
        </g>
      );
    case 'heart':
      return (
        <g>
          <path
            d="M 0 92 C -92 26 -110 -42 -64 -74 C -28 -98 4 -72 0 -48 C 16 -86 66 -88 86 -52 C 112 -8 58 48 0 92 Z"
            fill="#ff4f2a"
            {...S}
          />
          <path d="M -54 -44 C -34 -66 -4 -64 8 -46" fill="none" stroke="#ffd6c4" strokeWidth={8} opacity={0.45} />
        </g>
      );
    case 'bubble':
      return (
        <g>
          <path
            d="M -100 -74 H 96 C 122 -74 138 -52 138 -26 V 48 C 138 78 116 100 84 100 H 14 L -32 136 L -22 100 H -92 C -126 100 -146 78 -146 48 V -26 C -146 -54 -128 -74 -100 -74 Z"
            fill="#f7f1df"
            {...S}
          />
          <g stroke="#171018" strokeWidth={6} opacity={0.75}>
            <line x1={-78} y1={-20} x2={-18} y2={-20} />
            <line x1={-78} y1={12} x2={52} y2={12} />
            <line x1={-78} y1={46} x2={10} y2={46} />
          </g>
        </g>
      );
    case 'phone':
      return (
        <g transform="rotate(16)">
          <rect x={-58} y={-105} width={116} height={210} rx={18} fill="#0c0b10" {...S} />
          <rect x={-46} y={-88} width={92} height={162} rx={8} fill="#2d7df3" />
          {Array.from({length: 6}).map((_, i) => (
            <rect
              key={i}
              x={-34 + (i % 2) * 40}
              y={-74 + Math.floor(i / 2) * 46}
              width={28}
              height={28}
              rx={5}
              fill={['#ff5a6a', '#f4db3d', '#33da83', '#ff8fcb', '#f7f2de', '#ff7a3a'][i]}
            />
          ))}
          <circle cx={0} cy={90} r={7} fill="#f7f2df" />
        </g>
      );
    case 'camera':
      return (
        <g>
          <rect x={-112} y={-56} width={224} height={150} rx={20} fill="#13a7b7" {...S} />
          <path d="M -52 -56 L -30 -88 H 26 L 46 -56 Z" fill="#f3d53b" {...S} />
          <circle cx={4} cy={24} r={52} fill="#f6efdb" {...S} />
          <circle cx={4} cy={24} r={32} fill="#ff5d4c" {...S} />
          <circle cx={4} cy={24} r={14} fill="#171018" />
          <rect x={62} y={-36} width={34} height={20} rx={6} fill="#f7e75d" {...S} />
        </g>
      );
    case 'note':
      return (
        <g transform="rotate(-10)">
          <path d="M -40 -75 L 58 -96 L 58 54 L 26 46 L 26 -48 L -40 -32 Z" fill="#f2df3d" {...S} />
          <ellipse cx={-78} cy={58} rx={54} ry={39} fill="#f2df3d" {...S} />
          <ellipse cx={-12} cy={40} rx={46} ry={33} fill="#171018" opacity={0.22} />
          <ellipse cx={-12} cy={16} rx={48} ry={34} fill="#f2df3d" {...S} />
          <path d="M 58 -96 L 112 -62 L 100 -18 L 46 -44 Z" fill="#ff6f2b" {...S} />
        </g>
      );
    case 'mail':
      return (
        <g transform="rotate(-9)">
          <rect x={-110} y={-68} width={220} height={146} fill="#f5ed58" {...S} />
          <path d="M -110 -68 L 0 28 L 110 -68" fill="none" {...S} />
          <path d="M -110 78 L -34 6 M 110 78 L 34 6" fill="none" {...S} />
        </g>
      );
    case 'star':
      return (
        <g>
          <path
            d="M 0 -112 L 34 -30 L 116 -36 L 56 22 L 74 104 L 0 60 L -74 104 L -56 22 L -116 -36 L -34 -30 Z"
            fill="#f6df42"
            {...S}
          />
          <circle cx={-22} cy={0} r={9} fill="#171018" />
          <circle cx={24} cy={0} r={9} fill="#171018" />
          <path d="M -20 30 Q 0 48 22 30" fill="none" stroke="#171018" strokeWidth={6} />
        </g>
      );
    case 'brain':
      return (
        <g>
          <path
            d="M -108 -18 C -128 -76 -86 -118 -38 -104 C -18 -134 42 -138 70 -104 C 116 -110 142 -66 118 -22 C 146 18 118 74 70 72 C 42 110 -20 106 -42 72 C -92 86 -136 42 -108 -18 Z"
            fill="#ff99c9"
            {...S}
          />
          <g fill="none" stroke="#171018" strokeWidth={5}>
            <path d="M -48 -62 C -26 -40 -42 -10 -70 6 C -80 28 -58 44 -34 38" />
            <path d="M 18 -80 C 0 -50 30 -24 12 8 C 0 30 28 48 54 38" />
            <path d="M 68 -58 C 92 -32 70 0 100 24" />
            <path d="M -92 -20 C -68 -18 -60 6 -76 24" />
          </g>
        </g>
      );
    case 'cloud':
      return (
        <g>
          <path
            d="M -128 30 C -152 -6 -124 -54 -80 -52 C -72 -98 -16 -116 26 -88 C 58 -116 110 -96 110 -54 C 150 -46 162 2 130 30 C 112 60 58 68 26 48 L -78 52 C -106 62 -132 50 -128 30 Z"
            fill="#4ec8e8"
            {...S}
          />
          <circle cx={-28} cy={2} r={9} fill="#171018" />
          <circle cx={28} cy={4} r={9} fill="#171018" />
          <path d="M -10 26 Q 4 38 20 26" fill="none" stroke="#171018" strokeWidth={5} />
        </g>
      );
    case 'tv':
      return (
        <g>
          <rect x={-104} y={-80} width={208} height={148} rx={14} fill="#f1d53a" {...S} />
          <rect x={-80} y={-56} width={136} height={100} rx={6} fill="#ff5fca" stroke="#171018" strokeWidth={4} />
          <circle cx={-28} cy={-6} r={28} fill="#f8f1df" />
          <path d="M -6 22 L 26 -16 L 46 22 Z" fill="#55df71" stroke="#171018" strokeWidth={4} />
          <circle cx={0} cy={84} r={9} fill="#171018" />
          <circle cx={28} cy={84} r={9} fill="#171018" />
          <path d="M -50 -80 L -76 -110 M 50 -80 L 76 -110" stroke="#171018" strokeWidth={6} />
        </g>
      );
    case 'ticket':
      return (
        <g transform="rotate(-10)">
          <path
            d="M -120 -62 H 120 V -8 C 96 -8 96 22 120 22 V 62 H -120 V 22 C -96 22 -96 -8 -120 -8 Z"
            fill="#ff6d2e"
            {...S}
          />
          <line x1={42} y1={-62} x2={42} y2={62} stroke="#171018" strokeWidth={4} strokeDasharray="10 10" />
          <g stroke="#f9f0db" strokeWidth={7}>
            <line x1={-80} y1={-20} x2={20} y2={-20} />
            <line x1={-80} y1={10} x2={12} y2={10} />
            <line x1={-80} y1={38} x2={-20} y2={38} />
          </g>
        </g>
      );
    case 'leaf':
      return (
        <g transform="rotate(-24)">
          <path
            d="M -118 40 C -66 -102 74 -136 128 -92 C 122 20 44 108 -82 94 C -112 92 -130 70 -118 40 Z"
            fill="#20d36b"
            {...S}
          />
          <path d="M -100 76 C -40 8 26 -50 112 -96" fill="none" stroke="#f1ffdf" strokeWidth={7} opacity={0.8} />
          <path d="M -52 24 L -80 -20 M 6 -24 L 22 -66 M 42 -52 L 84 -30" fill="none" stroke="#0e733f" strokeWidth={4} opacity={0.6} />
        </g>
      );
    case 'pizza':
      return (
        <g transform="rotate(15)">
          <path d="M -118 -82 L 120 -82 L 20 130 Z" fill="#f6e47b" {...S} />
          <path d="M -114 -74 L 116 -74 L 94 -32 L -100 -32 Z" fill="#ff7c3d" {...S} />
          <circle cx={-28} cy={18} r={23} fill="#ff4c36" {...S} />
          <circle cx={46} cy={-6} r={18} fill="#ff4c36" {...S} />
          <circle cx={-62} cy={-50} r={14} fill="#f4e9d0" />
          <circle cx={4} cy={76} r={10} fill="#ff4c36" />
        </g>
      );
    case 'planet':
      return (
        <g transform="rotate(-18)">
          <ellipse cx={0} cy={12} rx={146} ry={38} fill="none" stroke="#f2df42" strokeWidth={20} />
          <circle r={82} fill="#5d8fff" {...S} />
          <path d="M -82 8 C -30 40 40 40 82 4" fill="none" stroke="#f0dc44" strokeWidth={18} />
          <circle cx={-26} cy={-24} r={10} fill="#a8c8ff" opacity={0.6} />
          <circle cx={24} cy={16} r={16} fill="#3363e0" opacity={0.5} />
        </g>
      );
    case 'box':
      return (
        <g transform="rotate(-8)">
          <path d="M -100 -60 L 100 -60 L 100 80 L -100 80 Z" fill="#f2da6c" {...S} />
          <path d="M -100 -60 L -72 -90 L 128 -90 L 100 -60 Z" fill="#f7e79c" {...S} />
          <path d="M 100 -60 L 128 -90 L 128 52 L 100 80 Z" fill="#d5b840" {...S} />
          <rect x={-14} y={-90} width={26} height={170} fill="#ff8fc8" stroke="#171018" strokeWidth={4} />
          <circle cx={-38} cy={16} r={9} fill="#ff4c2e" />
        </g>
      );
    case 'bell':
      return (
        <g>
          <path d="M -84 58 C -84 -28 -56 -96 0 -104 C 56 -96 84 -28 84 58 Z" fill="#f3d539" {...S} />
          <rect x={-102} y={52} width={204} height={30} rx={15} fill="#ff8d2d" {...S} />
          <circle cx={0} cy={90} r={22} fill="#ff8d2d" {...S} />
          <path d="M -60 -4 C -56 -40 -38 -68 -12 -78" fill="none" stroke="#fff0a0" strokeWidth={9} opacity={0.5} />
        </g>
      );
    case 'photo':
      return (
        <g transform="rotate(8)">
          <rect x={-110} y={-88} width={220} height={176} rx={8} fill="#f4edda" {...S} />
          <rect x={-92} y={-70} width={184} height={126} fill="#18b5d0" stroke="#171018" strokeWidth={4} />
          <circle cx={-44} cy={-34} r={21} fill="#f7df4a" />
          <path d="M -92 56 L -20 -24 L 24 26 L 56 -12 L 92 56 Z" fill="#23d76c" stroke="#171018" strokeWidth={4} />
          <circle cx={70} cy={-48} r={9} fill="#f8f2df" />
        </g>
      );
    case 'paint':
      return (
        <g>
          <path
            d="M -100 -60 C -140 -6 -114 76 -36 98 C 22 114 86 86 102 28 C 118 -26 62 -38 36 -78 C 14 -112 -68 -112 -100 -60 Z"
            fill="#f6e7d4"
            {...S}
          />
          <circle cx={-46} cy={-26} r={22} fill="#ff5b70" stroke="#171018" strokeWidth={4} />
          <circle cx={24} cy={-44} r={19} fill="#17b8c9" stroke="#171018" strokeWidth={4} />
          <circle cx={54} cy={22} r={20} fill="#f5da3c" stroke="#171018" strokeWidth={4} />
          <circle cx={12} cy={48} r={17} fill="#b45df2" stroke="#171018" strokeWidth={4} />
          <circle cx={-48} cy={46} r={14} fill="#20d772" />
        </g>
      );
    default:
      return null;
  }
};

export const BurstIcon: React.FC<{
  type: BurstIconType;
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  opacity?: number;
}> = ({type, x, y, scale = 1, rotation = 0, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`} opacity={opacity}>
    {icon(type)}
  </g>
);
