import React from 'react';

const INK = '#151515';

const ArmPhone: React.FC<{
  t: number;
  body?: string;
  skin?: string;
  headScale?: number;
}> = ({t, body = '#FF5400', skin = '#FF5400', headScale = 1}) => {
  const scroll = Math.sin(t * 2.6) * 0.8 + Math.sin(t * 5.3 + 1) * 0.3;
  const armRot = -4 + scroll * 2.4;
  const thumb = Math.sin(t * 6.4) * 6;
  const blinkPhase = ((t % 3.4) + 3.4) % 3.4;
  const blink = blinkPhase > 3.22 ? 0.1 : 1;

  return (
    <g transform={`rotate(${armRot} 900 440)`}>
      {/* orange arm */}
      <path
        d="M 878 452 Q 944 436 992 386 Q 1038 336 1096 320"
        fill="none"
        stroke={INK}
        strokeWidth={98}
        strokeLinecap="round"
      />
      <path
        d="M 878 452 Q 944 436 992 386 Q 1038 336 1096 320"
        fill="none"
        stroke={body}
        strokeWidth={88}
        strokeLinecap="round"
      />
      <path
        d="M 930 440 Q 962 412 980 380"
        fill="none"
        stroke="#C93C00"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.55}
      />
      <circle cx={1114} cy={316} r={46} fill={body} stroke={INK} strokeWidth={3.5} />
      {/* palm / fingers gripping the phone */}
      <g transform="translate(1150 300) rotate(-38)">
        <rect x={-30} y={-48} width={60} height={96} rx={10} fill="#141414" stroke={INK} strokeWidth={3} />
        <rect x={-21} y={-36} width={42} height={70} rx={5} fill="#1D2B30" />
        <rect x={-14} y={-28} width={28} height={18} rx={3} fill="#5BD7C0" opacity={0.75} />
        <g fill={skin} stroke={INK} strokeWidth={2.5}>
          <rect x={18} y={-36 + thumb * 0.2} width={20} height={30} rx={10} />
          <rect x={16} y={2 - thumb * 0.2} width={22} height={30} rx={11} />
          <rect x={-4} y={30 - thumb * 0.3} width={22} height={26} rx={11} />
        </g>
      </g>
      {/* little head with glasses peeking above the hand */}
      <g transform={`translate(1116 ${272 + Math.sin(t * 2.2) * 2}) scale(${headScale})`}>
        <path d="M -26 -20 C -22 -50 24 -56 36 -28 C 40 -18 38 -10 33 -4 L -22 -4 Z" fill="#FFC21A" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={6} r={22} fill="#FF5400" stroke={INK} strokeWidth={3} />
        <ellipse cx={-2} cy={4} rx={14} ry={10 * blink} fill="#F7F5EA" stroke={INK} strokeWidth={2.5} />
        <circle cx={2} cy={4} r={4.5 * blink} fill={INK} />
        <path d="M -16 2 C -6 -4 8 -6 18 0" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M 18 -10 C 30 -16 38 -8 33 2" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

const Toilet: React.FC = () => (
  <g>
    <rect x={688} y={712} width={72} height={96} rx={8} fill="#A8E0D0" stroke={INK} strokeWidth={3.5} />
    <rect x={694} y={748} width={20} height={44} rx={6} fill="#F7F5EA" stroke={INK} strokeWidth={2} />
    <ellipse cx={810} cy={738} rx={96} ry={42} fill="#A8E0D0" stroke={INK} strokeWidth={3.5} />
    <ellipse cx={810} cy={734} rx={70} ry={28} fill="#8CD3C2" stroke={INK} strokeWidth={2.5} />
    <path
      d="M 742 760 C 746 826 808 856 884 848 C 920 844 936 818 932 786 C 880 804 812 798 774 746 Z"
      fill="#A8E0D0"
      stroke={INK}
      strokeWidth={3.5}
    />
    <path d="M 858 842 C 902 848 930 840 952 818" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
  </g>
);

const RoomShell: React.FC<{
  variant: 'toilet' | 'desk';
  t: number;
}> = ({variant, t}) => {
  if (variant === 'toilet') {
    return (
      <g>
        <defs>
          <linearGradient id="tileWall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1394A4" />
            <stop offset="50%" stopColor="#0F8E8B" />
            <stop offset="100%" stopColor="#0C8A58" />
          </linearGradient>
          <linearGradient id="leftWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#031620" />
            <stop offset="55%" stopColor="#062F40" />
            <stop offset="100%" stopColor="#0B7A9A" />
          </linearGradient>
          <clipPath id="tileClip">
            <path d="M 710 862 L 710 292 L 925 214 L 1365 312 L 1365 862 Z" />
          </clipPath>
        </defs>
        <path d="M 320 876 L 560 860 L 724 864 L 724 876 Z" fill="#050505" />
        <path d="M 560 862 L 560 345 L 710 292 L 710 862 Z" fill="url(#leftWall)" stroke={INK} strokeWidth={4} />
        <path d="M 710 862 L 710 292 L 925 214 L 1365 312 L 1365 862 Z" fill="url(#tileWall)" stroke={INK} strokeWidth={4} />
        {/* ceiling shadow wedge */}
        <path d="M 560 345 L 925 214 L 986 228 L 632 380 Z" fill="#050505" />
        <path d="M 710 292 L 770 273 L 770 862 L 710 862 Z" fill="#00151D" opacity={0.5} />
        <g clipPath="url(#tileClip)" stroke="#08383B" strokeWidth={3} opacity={0.62} fill="none">
          {[770, 850, 930, 1010, 1090, 1170, 1250, 1320].map((x) => (
            <line key={x} x1={x} y1={200} x2={x - (x - 925) * 0.02} y2={870} />
          ))}
          {[370, 486, 600, 716, 808].map((y) => (
            <line key={y} x1={700} y1={y} x2={1370} y2={y + (y - 370) * 0.05} />
          ))}
        </g>
      </g>
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id="deskWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6B9A2" />
          <stop offset="100%" stopColor="#D1B39B" />
        </linearGradient>
        <linearGradient id="deskLeftWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#03131B" />
          <stop offset="60%" stopColor="#073148" />
          <stop offset="100%" stopColor="#0A7C98" />
        </linearGradient>
      </defs>
      <path d="M 310 876 L 552 858 L 724 864 L 724 876 Z" fill="#050505" />
      <path d="M 552 862 L 552 345 L 704 292 L 704 862 Z" fill="url(#deskLeftWall)" stroke={INK} strokeWidth={4} />
      <path d="M 704 862 L 704 292 L 925 214 L 1368 312 L 1368 862 Z" fill="url(#deskWall)" stroke={INK} strokeWidth={4} />
      <path d="M 552 345 L 925 214 L 986 228 L 628 380 Z" fill="#050505" />
      <circle cx={862} cy={432} r={208} fill="#F1EFE3" />
      <path d="M 704 292 L 770 273 L 770 862 L 704 862 Z" fill="#00151D" opacity={0.32} />
    </g>
  );
};

const Clock: React.FC<{t: number; cx: number; cy: number}> = ({t, cx, cy}) => {
  const minute = t * 22;
  const hour = t * 4;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={52} fill="#FF6A1A" stroke={INK} strokeWidth={4} />
      <circle r={43} fill="#F8F5EA" stroke={INK} strokeWidth={3} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={Math.cos(a) * 34}
            y1={Math.sin(a) * 34}
            x2={Math.cos(a) * 39}
            y2={Math.sin(a) * 39}
            stroke={INK}
            strokeWidth={2}
            strokeLinecap="round"
          />
        );
      })}
      <line x1={0} y1={0} x2={Math.cos(((hour - 90) * Math.PI) / 180) * 22} y2={Math.sin(((hour - 90) * Math.PI) / 180) * 22} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.cos(((minute - 90) * Math.PI) / 180) * 31} y2={Math.sin(((minute - 90) * Math.PI) / 180) * 31} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      <circle r={5} fill={INK} />
    </g>
  );
};

export const ToiletRoom: React.FC<{t: number}> = ({t}) => {
  const breathe = Math.sin(t * 2.1) * 3;
  const legBob = Math.sin(t * 1.7 + 0.4) * 2;
  return (
    <g>
      <RoomShell variant="toilet" t={t} />

      {/* black chair / shadow behind the seated figure */}
      <path
        d="M 1000 486 C 1108 470 1204 566 1214 700 C 1222 786 1152 848 1072 852 L 970 852 L 970 700 Z"
        fill="#050505"
        opacity={0.94}
      />

      <Clock t={t} cx={1238} cy={504} />
      <Toilet />

      {/* legs */}
      <g transform={`translate(0 ${legBob})`}>
        <path
          d="M 744 616 C 800 548 946 550 1030 488 C 1094 442 1140 512 1122 592 C 1100 684 1030 770 978 806 L 884 806 C 860 760 816 716 744 616 Z"
          fill="#009FCA"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path
          d="M 976 626 C 1066 674 1062 764 1000 812 C 980 827 954 806 960 786 C 992 738 986 690 936 650 Z"
          fill="#0087B4"
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M 1036 796 C 1104 780 1146 754 1176 704 L 1212 738 C 1174 808 1112 842 1048 842 Z" fill="#050505" />
      </g>

      {/* white shirt */}
      <g transform={`translate(0 ${breathe * 0.35})`}>
        <path
          d="M 760 620 C 726 545 752 426 828 344 C 902 264 1004 268 1040 334 C 1070 390 1044 486 1000 548 C 958 608 860 652 760 620 Z"
          fill="#F1F0E3"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M 824 430 C 842 500 862 560 902 602" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </g>

      <ArmPhone t={t} />
    </g>
  );
};

export const DeskMan: React.FC<{t: number}> = ({t}) => {
  const scroll = Math.sin(t * 2.5) * 0.8;
  const breathe = Math.sin(t * 2.2) * 2;
  const armRot = -4 + scroll * 2.2;

  return (
    <g>
      <RoomShell variant="desk" t={t} />
      {/* chair */}
      <g>
        <path d="M 706 742 L 758 696 L 782 712 L 736 764 Z" fill="#F2E36C" stroke={INK} strokeWidth={3.5} />
        <rect x={752} y={736} width={128} height={34} rx={17} fill="#F2E36C" stroke={INK} strokeWidth={3.5} />
        <path d="M 812 770 L 822 842 M 760 842 L 890 842" stroke="#2A2A2A" strokeWidth={5} strokeLinecap="round" />
        <circle cx={822} cy={858} r={16} fill="none" stroke="#2A2A2A" strokeWidth={4} />
      </g>

      {/* desk */}
      <g>
        <path d="M 1068 486 C 1068 466 1080 454 1100 454 L 1338 454 C 1358 454 1370 466 1370 486 L 1370 618 L 1068 618 Z" fill="#0B0F12" />
        <path d="M 1094 502 L 1332 502 L 1332 594 L 1094 594 Z" fill="#111A1A" stroke="#3B5B62" strokeWidth={3} />
        <path d="M 1044 618 L 1368 618 L 1368 690 L 1044 690 Z" fill="#C9C3B4" stroke={INK} strokeWidth={4} />
        <path d="M 1060 690 L 1352 690 L 1352 830 L 1060 830 Z" fill="#D4CBB6" stroke={INK} strokeWidth={4} />
        <rect x={1086} y={704} width={112} height={110} fill="#F7F3E4" stroke={INK} strokeWidth={3} />
        <rect x={1086} y={704} width={112} height={64} fill="#FFE45C" stroke={INK} strokeWidth={3} />
        <rect x={1206} y={704} width={122} height={112} fill="#F7F3E4" stroke={INK} strokeWidth={3} />
        <rect x={1206} y={704} width={122} height={40} fill="#F9F4E4" stroke={INK} strokeWidth={2.5} />
        <path d="M 1094 818 L 1290 818 L 1330 648 L 1124 648 Z" fill="#151515" opacity={0.85} />
        <rect x={1124} y={654} width={188} height={26} fill="#F5F2E3" stroke={INK} strokeWidth={2.5} transform="rotate(-19 1218 667)" />
        <rect x={1124} y={688} width={188} height={18} fill="#F5F2E3" stroke={INK} strokeWidth={2.5} transform="rotate(-19 1218 697)" />
        <rect x={1068} y={808} width={130} height={40} rx={4} fill="#9A7AF0" stroke={INK} strokeWidth={3} />
        {/* sticky note */}
        <g transform="translate(1220 520) rotate(-16)">
          <rect x={-44} y={-30} width={88} height={60} fill="#D36CEB" stroke={INK} strokeWidth={2.5} />
          <text x={-30} y={8} fill="#2B122B" fontSize={22} fontFamily="Arial, sans-serif" fontWeight={800} transform="rotate(-20)">
            due
          </text>
        </g>
      </g>

      {/* torso */}
      <g transform={`translate(0 ${breathe})`}>
        <path
          d="M 792 648 C 760 560 792 456 866 380 C 930 314 1016 322 1042 388 C 1064 448 1028 520 990 566 C 944 618 856 656 792 648 Z"
          fill="#FF5400"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path
          d="M 748 640 C 800 566 930 558 1018 498 C 1082 454 1128 520 1112 596 C 1092 690 1030 770 980 812 L 900 812 C 862 756 806 710 748 640 Z"
          fill="#009FCA"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
      </g>

      {/* arm + phone */}
      <ArmPhone t={t} />
    </g>
  );
};
