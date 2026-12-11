import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  TimedPoint,
  WIDTH,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  evalTimedSpline,
  lerp,
  remap,
} from '../lib/math';

/**
 * Hand-crafted Bézier calligraphy strokes faithfully traced from bang_crop.png
 * (exact bounding box in 1920x1080: x = 847..1098, y = 447..587).
 */
const STROKE_B_STEM = 'M 872 460 C 865 495, 856 544, 849 583';
const STROKE_B_LOOPS =
  'M 862 465 C 885 450, 907 449, 904 468 C 901 487, 876 508, 862 517 C 889 498, 916 499, 913 522 C 910 547, 874 574, 850 583';
const STROKE_A =
  'M 931 533 C 916 550, 903 576, 911 583 C 919 589, 933 566, 938 552 C 934 567, 933 582, 940 582 C 946 582, 951 573, 955 564';
const STROKE_N =
  'M 962 534 C 960 552, 957 570, 956 584 C 960 564, 969 542, 978 543 C 987 544, 987 564, 984 584';
const STROKE_G_CURVE =
  'M 1044 475 C 1030 468, 1007 492, 999 528 C 991 562, 1005 585, 1025 584 C 1044 583, 1057 562, 1063 534';
const STROKE_G_ARROW = 'M 1038 549 L 1064 532 L 1072 560';

const RING_B_PATH: TimedPoint[] = [
  {t: 0, x: 980, y: 376},
  {t: 3, x: 905, y: 468},
  {t: 5, x: 890, y: 458},
  {t: 9, x: 924, y: 405},
  {t: 14, x: 952, y: 392},
  {t: 20, x: 985, y: 405},
  {t: 25, x: 1006, y: 444},
  {t: 29, x: 1086, y: 556},
  {t: 31, x: 1093, y: 579},
];

const RING_A_PATH: TimedPoint[] = [
  {t: 0, x: 952, y: 695},
  {t: 3, x: 1052, y: 510},
  {t: 5, x: 1072, y: 558},
  {t: 9, x: 1045, y: 632},
  {t: 12, x: 1018, y: 650},
];

/**
 * Act 8 (Global frames 1271..1368, local 0..97):
 * Refined write-on speed (matches REF f=1276 showing "BanC" + both crisp hollow orbiting rings!)
 * and faithful brush-lettering curves matching bang_crop.png.
 */
export const Scene8SignatureBang: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 1271

  const bgCircleFadeIn = remap(frame, 0, 4, 0.4, 1, easeOutCubic);
  const bgCircleFadeOut = remap(frame, 44, 76, 1, 0, easeInOutCubic);
  const bgCircleAlpha = bgCircleFadeIn * bgCircleFadeOut * 0.16;

  // Graceful 180-deg clockwise rotation at local 19..29 (global 1290..1300)
  const bgRot = remap(frame, 19, 29, 0, 180, easeInOutCubic);

  // Calibrated fast crisp write-on: by local=5 (f=1276), "Ban" is complete & "G" is halfway drawn!
  const drawB1 = remap(frame, 0, 2.2, 0, 1, easeOutCubic);
  const drawB2 = remap(frame, 0.8, 3.6, 0, 1, easeInOutCubic);
  const drawA = remap(frame, 2.2, 4.8, 0, 1, easeInOutCubic);
  const drawN = remap(frame, 3.4, 6.2, 0, 1, easeInOutCubic);
  const drawG1 = remap(frame, 4.4, 8.8, 0, 1, easeInOutCubic);
  const drawG2 = remap(frame, 8.0, 10.6, 0, 1, easeOutCubic);

  const ringAPos = evalTimedSpline(RING_A_PATH, Math.min(12, frame));
  const ringAR = remap(frame, 0, 11.5, 62, 0, easeInCubic);
  const ringAAlpha = remap(frame, 0, 12, 0.72, 0, easeInCubic);

  const ringBPos = evalTimedSpline(RING_B_PATH, Math.min(31, frame));
  const ringBR =
    frame < 10
      ? remap(frame, 0, 10, 56, 11, easeOutCubic)
      : remap(frame, 10, 31, 11, 5.8, easeInOutCubic);

  const dotSolid = remap(frame, 29.5, 32.5, 0, 1, easeOutCubic);
  const dotBounceScale =
    frame >= 30 && frame <= 38
      ? 1 + 0.16 * Math.sin(((frame - 30) / 8) * Math.PI)
      : 1;

  const strokeStyle = (progress: number) => ({
    strokeDasharray: 1,
    strokeDashoffset: clamp(1 - progress, 0, 1),
    opacity: progress > 0.005 ? 1 : 0,
  });

  return (
    <AbsoluteFill>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{display: 'block'}}
      >
        <defs>
          <filter id="sigGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.0" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Two giant ultra-thin dark-gray background Vesica Piscis circles */}
        {bgCircleAlpha > 0.003 && (
          <g transform={`translate(${CX} ${CY}) rotate(${bgRot.toFixed(2)})`}>
            <circle
              cx={-278}
              cy={0}
              r={412}
              fill="none"
              stroke="#ffffff"
              strokeWidth={1.5}
              strokeOpacity={bgCircleAlpha}
            />
            <circle
              cx={278}
              cy={0}
              r={412}
              fill="none"
              stroke="#ffffff"
              strokeWidth={1.5}
              strokeOpacity={bgCircleAlpha}
            />
          </g>
        )}

        {/* Secondary shrinking orbiting hollow ring (f=1271..1283) */}
        {frame < 12 && ringAR > 0.8 && (
          <circle
            cx={ringAPos.x}
            cy={ringAPos.y}
            r={ringAR}
            fill="none"
            stroke="#ffffff"
            strokeWidth={1.8}
            strokeOpacity={ringAAlpha}
          />
        )}

        {/* Handwritten "BanG" brush calligraphy */}
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth={8.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#sigGlow)"
        >
          <path d={STROKE_B_STEM} pathLength={1} style={strokeStyle(drawB1)} />
          <path d={STROKE_B_LOOPS} pathLength={1} style={strokeStyle(drawB2)} />
          <path d={STROKE_A} pathLength={1} style={strokeStyle(drawA)} />
          <path d={STROKE_N} pathLength={1} style={strokeStyle(drawN)} />
          <path d={STROKE_G_CURVE} pathLength={1} style={strokeStyle(drawG1)} />
          <path d={STROKE_G_ARROW} pathLength={1} style={strokeStyle(drawG2)} />
        </g>

        {/* Orbiting hollow ring -> landing & filling into crisp solid white period "." */}
        {dotSolid < 0.99 && (
          <circle
            cx={ringBPos.x}
            cy={ringBPos.y}
            r={ringBR}
            fill="none"
            stroke="#ffffff"
            strokeWidth={lerp(1.8, 2.2, clamp(frame / 28, 0, 1))}
            strokeOpacity={lerp(0.76, 0.96, clamp(frame / 18, 0, 1)) * (1 - dotSolid)}
          />
        )}
        {dotSolid > 0.01 && (
          <circle
            cx={ringBPos.x}
            cy={ringBPos.y}
            r={5.8 * dotBounceScale}
            fill="#ffffff"
            fillOpacity={dotSolid}
            filter="url(#sigGlow)"
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
