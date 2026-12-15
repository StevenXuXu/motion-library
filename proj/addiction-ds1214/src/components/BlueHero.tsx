import React from 'react';

type Pt = [number, number];

type HeroPose = {
  bodyRot: number;
  bodyScale: number;
  armL: [Pt, Pt, Pt];
  armR: [Pt, Pt, Pt];
  legL: [Pt, Pt, Pt];
  legR: [Pt, Pt, Pt];
  phone: Pt;
  phoneRot: number;
  faceY: number;
};

const POSE_SEATED: HeroPose = {
  bodyRot: -8,
  bodyScale: 1,
  armL: [[-62, -48], [-112, -96], [-74, -152]],
  armR: [[58, -46], [112, -92], [82, -148]],
  legL: [[-38, 78], [-72, 152], [-52, 252]],
  legR: [[32, 78], [66, 144], [22, 244]],
  phone: [78, -162],
  phoneRot: -22,
  faceY: -72,
};

const POSE_CURLED: HeroPose = {
  bodyRot: -34,
  bodyScale: 1,
  armL: [[-50, -22], [-96, 28], [-58, 92]],
  armR: [[46, -18], [76, 48], [44, 92]],
  legL: [[-42, 58], [-98, 24], [-58, 128]],
  legR: [[24, 64], [78, 34], [40, 138]],
  phone: [40, 104],
  phoneRot: 12,
  faceY: -66,
};

const POSE_CRAWL: HeroPose = {
  bodyRot: -78,
  bodyScale: 1.02,
  armL: [[-56, -26], [-96, 40], [-134, 106]],
  armR: [[-22, -52], [-54, 34], [-96, 112]],
  legL: [[46, 62], [106, 24], [126, 94]],
  legR: [[12, 80], [78, 70], [86, 140]],
  phone: [-150, 142],
  phoneRot: 26,
  faceY: -66,
};

const lerpPt = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

const mixPose = (a: HeroPose, b: HeroPose, t: number): HeroPose => ({
  bodyRot: a.bodyRot + (b.bodyRot - a.bodyRot) * t,
  bodyScale: a.bodyScale + (b.bodyScale - a.bodyScale) * t,
  armL: [lerpPt(a.armL[0], b.armL[0], t), lerpPt(a.armL[1], b.armL[1], t), lerpPt(a.armL[2], b.armL[2], t)],
  armR: [lerpPt(a.armR[0], b.armR[0], t), lerpPt(a.armR[1], b.armR[1], t), lerpPt(a.armR[2], b.armR[2], t)],
  legL: [lerpPt(a.legL[0], b.legL[0], t), lerpPt(a.legL[1], b.legL[1], t), lerpPt(a.legL[2], b.legL[2], t)],
  legR: [lerpPt(a.legR[0], b.legR[0], t), lerpPt(a.legR[1], b.legR[1], t), lerpPt(a.legR[2], b.legR[2], t)],
  phone: lerpPt(a.phone, b.phone, t),
  phoneRot: a.phoneRot + (b.phoneRot - a.phoneRot) * t,
  faceY: a.faceY + (b.faceY - a.faceY) * t,
});

const curve = (p: [Pt, Pt, Pt]) =>
  `M ${p[0][0]} ${p[0][1]} Q ${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]}`;

export const BlueHero: React.FC<{
  /** 0 seated, 1 curled, 2 crawling. Fractional values blend poses. */
  pose: number;
  /** absolute seconds, for idling motion */
  t: number;
}> = ({pose, t}) => {
  const clamped = Math.max(0, Math.min(2, pose));
  const i = Math.floor(clamped);
  const frac = clamped - i;
  const a = i === 0 ? POSE_SEATED : i === 1 ? POSE_CURLED : POSE_CRAWL;
  const b = i === 0 ? POSE_CURLED : i === 1 ? POSE_CRAWL : POSE_CRAWL;
  const p = mixPose(a, b, frac);

  const idle = Math.sin(t * 3.2) * 3;
  const blinkPhase = ((t % 2.7) + 2.7) % 2.7;
  const blink = blinkPhase > 2.55 ? 0.12 : 1;

  const p2 = p.armL[2];
  const p3 = p.armR[2];
  const legL2 = p.legL[2];
  const legR2 = p.legR[2];

  return (
    <g>
      {/* legs (behind the body) */}
      <g fill="none" stroke="#244998" strokeWidth={46} strokeLinecap="round">
        <path d={curve(p.legL)} />
        <path d={curve(p.legR)} />
      </g>
      <circle cx={legL2[0]} cy={legL2[1]} r={23} fill="#244998" />
      <circle cx={legR2[0]} cy={legR2[1]} r={23} fill="#244998" />

      {/* torso */}
      <g transform={`rotate(${p.bodyRot}) scale(1 ${p.bodyScale})`}>
        <path
          d="M -96 -6 C -102 -78 -48 -116 8 -114 C 70 -112 108 -64 102 -2 C 98 66 50 110 -10 108 C -68 106 -104 58 -96 -6 Z"
          fill="#8CC4E9"
          stroke="#15252D"
          strokeWidth={3.5}
        />
        <path
          d="M 42 -98 C 88 -82 108 -40 100 4 C 82 -44 40 -70 -4 -76 C 12 -84 28 -92 42 -98 Z"
          fill="#A9D6F1"
          opacity={0.55}
        />
        <path
          d="M -92 30 C -70 72 -22 104 26 102 C 70 100 96 72 102 36 C 80 70 24 86 -22 78 C -56 72 -80 54 -92 30 Z"
          fill="#72ABD2"
          opacity={0.6}
        />
        {/* face */}
        <g transform={`translate(26 ${p.faceY + idle * 0.2})`}>
          <ellipse cx={-22} cy={2} rx={15} ry={15 * blink} fill="#F7F7F2" stroke="#15252D" strokeWidth={2.4} />
          <ellipse cx={26} cy={4} rx={15} ry={15 * blink} fill="#F7F7F2" stroke="#15252D" strokeWidth={2.4} />
          <circle cx={-17} cy={3} r={5.5 * blink} fill="#15252D" />
          <circle cx={31} cy={5} r={5.5 * blink} fill="#15252D" />
          <path d="M 0 -4 L 22 -6 L 10 16 Z" fill="#FFAC21" stroke="#15252D" strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M -42 -8 C -30 -18 -6 -20 10 -14" fill="none" stroke="#15252D" strokeWidth={3} strokeLinecap="round" />
          <path d="M 20 -16 C 34 -22 50 -16 56 -4" fill="none" stroke="#15252D" strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>

      {/* arms */}
      <g fill="none" stroke="#2A76C2" strokeWidth={36} strokeLinecap="round">
        <path d={curve(p.armL)} />
        <path d={curve(p.armR)} />
      </g>
      <circle cx={p2[0]} cy={p2[1]} r={19} fill="#2A76C2" />
      <circle cx={p3[0]} cy={p3[1]} r={19} fill="#2A76C2" />

      {/* the phone he cannot put down */}
      <g transform={`translate(${p.phone[0]} ${p.phone[1]}) rotate(${p.phoneRot})`}>
        <rect x={-16} y={-25} width={32} height={50} rx={7} fill="#0F1C21" />
        <rect x={-9} y={-17} width={18} height={26} rx={3} fill="#8CDBA0" />
      </g>
    </g>
  );
};
