import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, CREDITS_START, FIRST_PASS, SECOND_PASS} from './timeline';

const grainSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="197" height="193">
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="3" seed="29" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
  </filter>
  <rect width="100%" height="100%" filter="url(#grain)"/>
</svg>`;

const grainImage = `url("data:image/svg+xml,${encodeURIComponent(grainSvg)}")`;

export const FilmTexture = () => {
  const frame = useCurrentFrame();
  if (frame < FIRST_PASS || frame === CREDITS_START) return null;

  const localFrame = frame - (frame < SECOND_PASS ? FIRST_PASS : SECOND_PASS);
  const openingBurst = clamp(localFrame, [0, 8, 16, 19, 20, 21, 31], [0.08, 0.15, 0.56, 0.77, 0, 0.52, 0.03]);
  const whiteCurtain = localFrame >= 35 && localFrame < 48 ? 0.30 : 0;
  const isBright = (localFrame >= 9 && localFrame < 20) || whiteCurtain > 0;
  const strength = frame > CREDITS_START ? 0.028 : 0.07 + openingBurst + whiteCurtain;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        backgroundImage: grainImage,
        backgroundPosition: `${(frame * 97) % 197}px ${(frame * 53) % 193}px`,
        backgroundSize: '197px 193px',
        mixBlendMode: isBright ? 'multiply' : 'soft-light',
        opacity: isBright ? strength * 0.29 : strength,
      }}
    />
  );
};
