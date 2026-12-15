import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {Grain} from './components/Grain';
import {FeedScene} from './scenes/FeedScene';
import {FanScene} from './scenes/FanScene';
import {PhoneScene} from './scenes/PhoneScene';
import {BathroomScene} from './scenes/BathroomScene';
import {DarkRoomScene} from './scenes/DarkRoomScene';
import {FallScene} from './scenes/FallScene';
import {KaleidoScene} from './scenes/KaleidoScene';
import {CandyAScene} from './scenes/CandyAScene';
import {CandyBScene} from './scenes/CandyBScene';
import {HoleScene} from './scenes/HoleScene';
import {BlueVortexScene} from './scenes/BlueVortexScene';
import {RibbonsScene} from './scenes/RibbonsScene';
import {FlowerScene} from './scenes/FlowerScene';
import {HallucinationScene} from './scenes/HallucinationScene';
import {PhoneDropScene} from './scenes/PhoneDropScene';
import {MinimalRoomScene} from './scenes/MinimalRoomScene';
import {HandScene} from './scenes/HandScene';
import {EndingScene} from './scenes/EndingScene';

/**
 * Addiction DS — a shot-for-shot vector reimagining of "Blip" (Hannah Sun).
 * Every frame is built from React, SVG, CSS 3D and canvas-free vector art.
 *
 * The sequence table mirrors the reference's 58.5s cut:
 * feed tower 0–5.9 · fan flash 5.8–6.8 · phone 6.5–8.3 · bathroom 8.3–14.8 ·
 * neon room + saucer 14.6–19.6 · free-fall 19.5–23.9 · tunnel 23.2–28.9 ·
 * candy worlds 28.7–33.9 · black hole 33.8–35.5 · blue scroll vortex 35.4–37.3 ·
 * ribbon swirl 37.1–39.0 · rainbow flower 38.9–40.7 · content supernova 40.6–43.3 ·
 * phone fall 43.2–45.9 · quiet room 45.8–52.9 · tapping hand 52.8–57.0 · cut to black.
 */
const shots: {
  name: string;
  from: number;
  duration: number;
  component: React.ReactNode;
}[] = [
  {name: '01 Feed tower', from: 0, duration: 141, component: <FeedScene />},
  {name: '02 Fan flash', from: 140, duration: 24, component: <FanScene />},
  {name: '03 Phone grid', from: 156, duration: 44, component: <PhoneScene />},
  {name: '04 Bathroom', from: 199, duration: 156, component: <BathroomScene />},
  {name: '05 Dark room + saucer', from: 349, duration: 121, component: <DarkRoomScene />},
  {name: '06 Free fall', from: 467, duration: 106, component: <FallScene />},
  {name: '07 Kaleido tunnel', from: 557, duration: 136, component: <KaleidoScene />},
  {name: '08 Candy world A', from: 688, duration: 74, component: <CandyAScene />},
  {name: '09 Candy world B', from: 759, duration: 55, component: <CandyBScene />},
  {name: '10 Black hole', from: 811, duration: 40, component: <HoleScene />},
  {name: '11 Blue scroll vortex', from: 848, duration: 46, component: <BlueVortexScene />},
  {name: '12 Ribbon swirl', from: 890, duration: 47, component: <RibbonsScene />},
  {name: '13 Rainbow flower', from: 933, duration: 44, component: <FlowerScene />},
  {name: '14 Content supernova', from: 974, duration: 64, component: <HallucinationScene />},
  {name: '15 Phone drop', from: 1037, duration: 64, component: <PhoneDropScene />},
  {name: '16 Quiet room', from: 1098, duration: 172, component: <MinimalRoomScene />},
  {name: '17 Tapping hand', from: 1266, duration: 102, component: <HandScene />},
  {name: '18 Fade to black', from: 1363, duration: 43, component: <EndingScene />},
];

export const AddictionDS: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Audio src={staticFile('audio.mp3')} />
      {shots.map((shot) => (
        <Sequence
          key={shot.name}
          name={shot.name}
          from={shot.from}
          durationInFrames={shot.duration}
        >
          {shot.component}
        </Sequence>
      ))}
      <Grain />
    </AbsoluteFill>
  );
};
