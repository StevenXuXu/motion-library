import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut, snapOut} from '../timeline';

/**
 * Shared brutalist polygon shard artwork used both in the dark center square
 * and (inverted + zoomed) in the white left/right triptych wings.
 */
const CrusherShards: React.FC<{f: number; inverted?: boolean}> = ({f, inverted = false}) => {
  const cLight = inverted ? '#a8a8a8' : '#e0e0e0';
  const cWhite = inverted ? '#666666' : '#f7f7f7';
  const cMid = inverted ? '#c8c8c8' : '#363636';
  const cDark = inverted ? '#d8d8d8' : '#141414';
  const wireCol = inverted ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.28)';

  // Dynamic snap expansion f=0..6, smooth architectural breathing f=6..24
  const open = clamp(f, [0, 6], [0, 1], sharpOut);
  const breathe = Math.sin(f * 0.28) * 14;
  const collapse = clamp(f, [21, 24], [0, 1], snapOut);

  // Main giant light-gray wing polygon
  const wingTipX = interpolate(open, [0, 1], [680, 955]) - collapse * 155 - Math.max(0, f - 15) * 9;
  const wingTipY = interpolate(open, [0, 1], [540, 245]) + collapse * 125 + breathe * 0.5 - Math.max(0, f - 15) * 9;
  const wingMidX = 415 + open * 185 - collapse * 70;
  const wingMidY = 580 - open * 165 + collapse * 55;

  // Dark vertical facet behind left
  const darkRot = interpolate(f, [0, 8, 24], [-18, -4, -14]);
  const darkTx = interpolate(open, [0, 1], [120, 0]);

  // Wireframe mesh fan radiating on lower-right
  const fanRibs = 14;
  const fanCx = 708;
  const fanCy = 576;

  return (
    <g>
      {/* Curved 3D wireframe mesh fan on right */}
      <g stroke={wireCol} strokeWidth={1} fill="none">
        {Array.from({length: fanRibs}).map((_, i) => {
          const a = (-68 + i * 15) * (Math.PI / 180) + f * 0.01;
          const r = 165 + Math.sin(i * 0.6) * 28;
          return (
            <line
              key={`rad-${i}`}
              x1={fanCx}
              y1={fanCy}
              x2={fanCx + Math.cos(a) * r}
              y2={fanCy + Math.sin(a) * r}
            />
          );
        })}
        {[0.38, 0.62, 0.84, 1.0].map((s, k) => {
          const pts: string[] = [];
          for (let i = 0; i < fanRibs; i++) {
            const a = (-68 + i * 15) * (Math.PI / 180) + f * 0.01;
            const r = (165 + Math.sin(i * 0.6) * 28) * s;
            pts.push(`${(fanCx + Math.cos(a) * r).toFixed(1)},${(fanCy + Math.sin(a) * r).toFixed(1)}`);
          }
          return <polyline key={`arc-${k}`} points={pts.join(' ')} />;
        })}
      </g>

      {/* Tall dark-charcoal vertical facet behind left side */}
      <g transform={`translate(${415 + darkTx}, 420) rotate(${darkRot})`}>
        <polygon points="-58,-220 12,-140 52,18 -45,250 -62,-65" fill={cMid} />
      </g>

      {/* Main huge diagonal light-gray folded wing */}
      <polygon
        points={`255,830 ${wingMidX.toFixed(1)},${wingMidY.toFixed(1)} ${wingTipX.toFixed(1)},${wingTipY.toFixed(1)} 675,645 365,785`}
        fill={cLight}
      />

      {/* Sharp dark cutout wedge slicing the lower edge of the wing */}
      <polygon
        points={`335,775 645,575 708,576 665,645 385,780`}
        fill={cDark}
      />

      {/* Razor-sharp white lower spear slashes */}
      <polygon
        points={`190,895 660,655 605,720 265,865`}
        fill={cWhite}
      />
      <polygon
        points={`215,905 685,745 642,782 295,882`}
        fill={cWhite}
      />
      {/* Ultra-thin razor needle shooting top-right */}
      <polygon
        points={`692,585 1035,245 1044,240 735,575`}
        fill={cWhite}
      />
      {/* Bottom razor needle shooting bottom-left */}
      <polygon
        points={`405,965 715,738 690,745 398,968`}
        fill={cWhite}
      />

      {/* Vertical spire needle rising off the wing */}
      <polygon
        points={`580,455 588,305 596,445`}
        fill={cWhite}
        opacity={open}
      />

      {/* Small blocky foot shard at bottom-left */}
      <polygon
        points={`182,892 290,888 298,925 186,918`}
        fill={cLight}
      />

      {/* Floating crisp diamond on the right */}
      <polygon
        points={`${832 + breathe * 0.4},540 ${865 + breathe * 0.4},592 ${828 + breathe * 0.4},648 ${798 + breathe * 0.4},595`}
        fill={cLight}
      />
    </g>
  );
};

/**
 * Shot 08 — "CRUSHER / abstract / Shape combinations"
 * Duration: 26 frames (local f = 0..25, global 127..152)
 *   f = 0..24 : Triptych stage: centered dark 1152x1080 square grid + bright white inverted
 *               zoomed side wings with soft cast shadows; brutalist origami shards exploding
 *               diagonally with curved wireframe fan and crisp editorial typography.
 *   f = 25    : 1-frame giant white shard punch zoom into the cut!
 */
export const CrusherScene: React.FC<{f: number}> = ({f}) => {
  const isPunch = f === 25;
  const blackout = f === 3;
  const shardAngle = clamp(f, [2, 3, 6, 20, 23, 24], [-49, -32, 0, -7, -14, 21]);
  const sqX = 384;
  const sqW = 1152;
  const gridStep = 96;

  return (
    <AbsoluteFill style={{backgroundColor: blackout ? '#252525' : '#fafafa', overflow: 'hidden'}}>
      {/* Left & Right White Inverted Zoomed Side Wings */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: blackout ? 0.16 : 0.34}}>
        {/* Left wing zoomed & offset */}
        <g transform="translate(-1110, -46) scale(1.45)">
          <CrusherShards f={f} inverted />
        </g>
        {/* Right wing zoomed & mirrored */}
        <g transform="translate(1237, -7) scale(1.22)">
          <CrusherShards f={f} inverted />
        </g>
      </svg>

      {/* Center Dark 1152x1080 Square Stage with soft outer shadow onto white wings */}
      <div
        style={{
          position: 'absolute',
          left: sqX,
          top: 0,
          width: sqW,
          height: 1080,
          backgroundColor: '#050505',
          overflow: 'hidden',
          boxShadow: '0 0 103px 27px rgba(0,0,0,0.64)',
        }}
      >
        <svg width={sqW} height={1080} style={{position: 'absolute', inset: 0}}>
          {/* Fine dark wireframe square grid */}
          <g stroke="#999" opacity={blackout || isPunch ? 0 : 0.68} strokeWidth={1.5}>
            {Array.from({length: Math.ceil(sqW / gridStep) + 1}).map((_, i) => (
              <line key={`vg-${i}`} x1={i * gridStep} y1={0} x2={i * gridStep} y2={1080} />
            ))}
            {Array.from({length: Math.ceil(1080 / gridStep) + 1}).map((_, i) => (
              <line key={`hg-${i}`} x1={0} y1={i * gridStep} x2={sqW} y2={i * gridStep} />
            ))}
          </g>

          {/* Typography inside center square */}
          {!isPunch && !blackout && (
            <g>
              {/* Gray badge: "Shape combinations" */}
              <rect x={112} y={390} width={206} height={36} fill="#9e9e9e" />
              <text
                x={215}
                y={414}
                textAnchor="middle"
                fill="#0b0b0b"
                fontFamily={FONTS.sans}
                fontSize={19}
                fontWeight={500}
              >
                Shape combinations
              </text>

              {/* Ultra-thin uppercase CRUSHER */}
              <text
                x={102}
                y={696}
                fill="#e8e8e8"
                fontFamily={FONTS.sans}
                fontSize={76}
                fontWeight={100}
                letterSpacing="0.01em"
              >
                CRUSHER
              </text>

              {/* Bold "abstract" + tiny "NEKOPAPER" */}
              <text
                x={106}
                y={732}
                fill="#f0f0f0"
                fontFamily={FONTS.sans}
                fontSize={20}
                fontWeight={700}
                letterSpacing="-0.02em"
              >
                abstract
              </text>
              <text
                x={106}
                y={750}
                fill="rgba(255,255,255,0.75)"
                fontFamily={FONTS.sans}
                fontSize={7.5}
                fontWeight={600}
              >
                NEKOPAPER
              </text>

              {/* Thin horizontal baseline + 3 tiny upward triangles ▲ ▲ ▲ */}
              <line x1={194} y1={727} x2={1028} y2={727} stroke="rgba(255,255,255,0.55)" strokeWidth={1.1} />
              {[0, 1, 2].map((i) => {
                const tx = 1058 + i * 26;
                return (
                  <polygon
                    key={i}
                    points={`${tx},722 ${tx + 5},731 ${tx - 5},731`}
                    fill="#f0f0f0"
                  />
                );
              })}
            </g>
          )}

          {isPunch ? (
            <g>
              <polygon points="0,465 730,0 1060,0 475,1080 0,1080" fill="#c6c6c6" />
              <polygon points="489,1080 1093,0 1142,0 628,1080" fill="#f9f9f9" />
              <polygon points="678,1080 1114,240 823,1080" fill="#f2f2f2" />
              <path d="M307 1080 888 326 M541 1080 1149 12 M824 1080 1140 649"
                fill="none" stroke="#fff" strokeWidth="5" />
            </g>
          ) : f === 24 ? (
            <g>
              <polygon points="353,221 542,157 807,331 664,487 398,420" fill="#343434" />
              <polygon points="254,565 372,579 401,624 555,640 633,730 444,744 333,677" fill="#eeeeee" />
              <polygon points="580,715 842,523 852,534 692,697 642,768" fill="#a9a9a9" />
              <path d="M781 534 1079 193 M502 795 688 693 M290 590 577 636" fill="none" stroke="#d8d8d8" strokeWidth="4" />
            </g>
          ) : (
            <g transform={`rotate(${shardAngle} 582 596)`} opacity={blackout ? 0.43 : 1}>
              <CrusherShards f={f} />
            </g>
          )}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
