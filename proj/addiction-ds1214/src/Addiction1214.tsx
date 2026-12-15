import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS} from './lib';
import {InviteScene} from './scenes/InviteScene';
import {ShapesScene} from './scenes/ShapesScene';
import {GridScene} from './scenes/GridScene';
import {ToiletScene} from './scenes/ToiletScene';
import {DeskScene} from './scenes/DeskScene';
import {NightScene} from './scenes/NightScene';
import {UfoScene} from './scenes/UfoScene';
import {AbductScene} from './scenes/AbductScene';
import {CardMorphScene} from './scenes/CardMorphScene';
import {BarsScene} from './scenes/BarsScene';
import {SunburstScene} from './scenes/SunburstScene';
import {TunnelScene} from './scenes/TunnelScene';
import {MontageScene} from './scenes/MontageScene';
import {BlackHoleScene} from './scenes/BlackHoleScene';
import {PortalScene} from './scenes/PortalScene';
import {RibbonsScene} from './scenes/RibbonsScene';
import {WheelScene} from './scenes/WheelScene';
import {FluidScene} from './scenes/FluidScene';
import {CreamScene} from './scenes/CreamScene';
import {FadeScene} from './scenes/FadeScene';
import {Grain} from './components/Grain';

/**
 * Scene order and timings follow the reference motion piece.
 * Every boundary is defined in seconds and converted to frames.
 */
export const SCENES: Array<{
  id: string;
  start: number;
  end: number;
  Component: React.FC;
}> = [
  {id: 'invite', start: 0, end: 5.0, Component: InviteScene},
  {id: 'shapes', start: 5.0, end: 6.3, Component: ShapesScene},
  {id: 'grid', start: 6.3, end: 8.3, Component: GridScene},
  {id: 'toilet', start: 8.3, end: 11.05, Component: ToiletScene},
  {id: 'desk', start: 11.05, end: 14.68, Component: DeskScene},
  {id: 'night', start: 14.68, end: 17.15, Component: NightScene},
  {id: 'ufo', start: 17.15, end: 19.45, Component: UfoScene},
  {id: 'abduct', start: 19.45, end: 20.82, Component: AbductScene},
  {id: 'cardMorph', start: 20.82, end: 22.95, Component: CardMorphScene},
  {id: 'bars', start: 22.95, end: 24.0, Component: BarsScene},
  {id: 'sunburst', start: 24.0, end: 28.15, Component: SunburstScene},
  {id: 'tunnel', start: 28.15, end: 28.98, Component: TunnelScene},
  {id: 'montage', start: 28.98, end: 34.1, Component: MontageScene},
  {id: 'blackHole', start: 34.1, end: 35.38, Component: BlackHoleScene},
  {id: 'portal', start: 35.38, end: 37.3, Component: PortalScene},
  {id: 'ribbons', start: 37.3, end: 38.92, Component: RibbonsScene},
  {id: 'wheel', start: 38.92, end: 40.92, Component: WheelScene},
  {id: 'fluid', start: 40.92, end: 43.3, Component: FluidScene},
  {id: 'cream', start: 43.3, end: 56.93, Component: CreamScene},
  {id: 'fade', start: 56.93, end: 58.52, Component: FadeScene},
];

export const sceneFrameRange = (start: number, end: number) => {
  const from = Math.round(start * FPS);
  const to = Math.round(end * FPS);
  return {from, durationInFrames: Math.max(1, to - from)};
};

export const Addiction1214: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Audio src={staticFile('audio/soundtrack.wav')} />
      {SCENES.map(({id, start, end, Component}) => {
        const {from, durationInFrames} = sceneFrameRange(start, end);
        return (
          <Sequence key={id} from={from} durationInFrames={durationInFrames}>
            <Component />
          </Sequence>
        );
      })}
      <Grain opacity={0.055} />
    </AbsoluteFill>
  );
};
