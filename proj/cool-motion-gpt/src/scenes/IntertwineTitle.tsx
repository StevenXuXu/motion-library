import {useId} from 'react';
import {clamp, FONTS, sharpOut} from '../timeline';

export const IntertwineTitle = ({openingFrame}: {openingFrame?: number}) => {
  const maskId = useId();
  const opening = openingFrame === undefined ? 1 : clamp(openingFrame, [2, 10], [0, 1], sharpOut);
  const subtitleOffset = (1 - opening) * 33;

  return (
    <g>
      <defs>
        <mask id={maskId}>
          <rect x={830} y={538 - opening * 81} width={260} height={opening * 162} fill="white" />
          <path d="M861 506h7v43h-7z M886 522h9v40h-9z M918 493h7v41h-7z M941 547h9v27h-9z M970 524h6v27h-6z M1007 501h7v52h-7z M1050 533h8v43h-8z"
            fill="black" opacity=".77" />
        </mask>
      </defs>
      <text x={960} y={552} dominantBaseline="middle" textAnchor="middle"
        textLength={239} lengthAdjust="spacingAndGlyphs" mask={`url(#${maskId})`}
        fontFamily={FONTS.condensed} fontSize={136} fontWeight={200}
        letterSpacing={5} fill="#e0e0e0">
        intertwine
      </text>
      <g fontFamily={FONTS.sans} fontSize={17} fontWeight={650} fill="#efefef">
        <text x={953 - subtitleOffset} y={659} opacity={opening} textAnchor="end">Infinite</text>
        <text x={968 - subtitleOffset} y={659 + subtitleOffset * 0.28}>Extension</text>
      </g>
    </g>
  );
};
