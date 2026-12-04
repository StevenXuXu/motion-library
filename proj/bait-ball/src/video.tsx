import {Audio} from '@remotion/media';
import {useLayoutEffect, useMemo, useRef, type ReactNode} from 'react';
import {AbsoluteFill, Interactive, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {drawBall, drawRule, type Shot} from './drawing';
import {clamp, defaultParticleCount, Flock, maximumParticleCount, smooth} from './flock';

export type BaitBallProps = {
  readonly particleCount: number;
  readonly seed: number;
  readonly trailLength: number;
  readonly sound: boolean;
};

const mono = '"SF Mono", Menlo, monospace';
const sans = '"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';

const Field = ({shot, flock, trailLength}: {shot: Shot; flock: Flock; trailLength: number}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d', {alpha: false});
    if (!ctx) return;
    const time = frame / fps;
    if (shot === 'separation' || shot === 'alignment' || shot === 'cohesion') {
      drawRule(ctx, shot, time);
    } else {
      drawBall(ctx, shot, time, flock, trailLength);
    }
  }, [fps, frame, shot, flock, trailLength]);

  return <canvas ref={canvas} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};

const Overlay = ({children}: {children: ReactNode}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const enter = smooth(1, 17, frame);
  const exit = 1 - smooth(durationInFrames - 9, durationInFrames - 1, frame);
  return (
    <AbsoluteFill style={{opacity: enter * exit, translate: `0 ${14 * (1 - enter)}px`, pointerEvents: 'none'}}>
      {children}
    </AbsoluteFill>
  );
};

const Masthead = ({label}: {label: string}) => (
  <div style={{position: 'absolute', left: 104, top: 75, display: 'flex', gap: 16, alignItems: 'center'}}>
    <div style={{width: 8, height: 8, background: '#81dcf6', borderRadius: '50%', boxShadow: '0 0 17px #46b6e8'}} />
    <Interactive.Div name="Section label" style={{fontFamily: mono, color: '#a9c7d4', fontSize: 18, letterSpacing: '0.16em'}}>
      {label}
    </Interactive.Div>
  </div>
);

const RuleCopy = ({index, english, title, detail, equation, accent}: {
  index: string; english: string; title: string; detail: string; equation: string; accent: string;
}) => (
  <Overlay>
    <Masthead label="BOIDS / 局部规则" />
    <div style={{position: 'absolute', left: 104, top: 338, width: 590}}>
      <div style={{color: accent, fontFamily: mono, fontSize: 20, letterSpacing: '0.15em', marginBottom: 22}}>
        {index} / {english}
      </div>
      <Interactive.Div name="Rule title" style={{fontSize: 100, fontWeight: 650, letterSpacing: '-0.065em', lineHeight: 1.06}}>
        {title}
      </Interactive.Div>
      <Interactive.Div name="Rule explanation" style={{fontSize: 33, lineHeight: 1.54, marginTop: 25, color: '#acc7d3'}}>
        {detail}
      </Interactive.Div>
      <div style={{borderLeft: `2px solid ${accent}`, paddingLeft: 18, marginTop: 40, color: accent, fontSize: 21, fontFamily: mono}}>
        {equation}
      </div>
    </div>
  </Overlay>
);

const Wipe = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return <AbsoluteFill style={{
    background: '#040910',
    opacity: Math.max(1 - smooth(0, 7, frame), smooth(durationInFrames - 8, durationInFrames - 1, frame)) * 0.86,
    pointerEvents: 'none',
  }} />;
};

export const BaitBall = ({particleCount, seed, trailLength, sound}: BaitBallProps) => {
  const count = Number.isFinite(particleCount) ? Math.round(clamp(particleCount, 180, maximumParticleCount)) : defaultParticleCount;
  const length = Number.isFinite(trailLength) ? clamp(trailLength, 0.2, 1.8) : 1;
  const flock = useMemo(() => new Flock(count, seed), [count, seed]);

  return (
    <AbsoluteFill style={{background: '#03080f', color: '#e7f7fb', fontFamily: sans, overflow: 'hidden'}}>
      <Track name="镜头">
        <Sequence name="开场 · 粒子饵球" from={0} durationInFrames={150}>
          <Field shot="opening" flock={flock} trailLength={length} />
          <Overlay>
            <Masthead label="集群运动 / 三维模拟" />
            <div style={{position: 'absolute', left: 104, top: 388}}>
              <div style={{fontFamily: mono, color: '#88daec', fontSize: 21, letterSpacing: '0.32em', marginBottom: 21}}>
                BAIT BALL
              </div>
              <Interactive.Div name="Main title" style={{fontSize: 116, fontWeight: 650, lineHeight: 1.06, letterSpacing: '-0.074em'}}>
                粒子饵球
              </Interactive.Div>
              <Interactive.Div name="Opening question" style={{fontSize: 34, color: '#b5cbd5', marginTop: 30}}>
                鱼群如何在转向时保持队形？
              </Interactive.Div>
            </div>
          </Overlay>
        </Sequence>

        <Sequence name="分离" from={150} durationInFrames={135}>
          <Field shot="separation" flock={flock} trailLength={length} />
          <RuleCopy index="01" english="SEPARATION" title="分离" detail="离得太近，就向外避让。" equation="转向 ∝ 远离近邻" accent="#ff987e" />
          <Wipe />
        </Sequence>
        <Sequence name="对齐" from={285} durationInFrames={135}>
          <Field shot="alignment" flock={flock} trailLength={length} />
          <RuleCopy index="02" english="ALIGNMENT" title="对齐" detail="朝邻居的平均方向游动。" equation="转向 ∝ 邻居平均速度 − 自身速度" accent="#78ddff" />
          <Wipe />
        </Sequence>
        <Sequence name="聚合" from={420} durationInFrames={135}>
          <Field shot="cohesion" flock={flock} trailLength={length} />
          <RuleCopy index="03" english="COHESION" title="聚合" detail="向附近鱼群的中心靠拢。" equation="转向 ∝ 邻居质心 − 自身位置" accent="#91efc9" />
          <Wipe />
        </Sequence>

        <Sequence name="捕食者逼近 · 粒子收拢" from={555} durationInFrames={180}>
          <Field shot="pressure" flock={flock} trailLength={length} />
          <Overlay>
            <Masthead label="捕食者逼近" />
            <div style={{position: 'absolute', left: 104, top: 841}}>
              <Interactive.Div name="Pressure subtitle" style={{fontSize: 42, fontWeight: 550, color: '#e7f7fb', textShadow: '0 2px 28px #020609'}}>
                靠近捕食者的鱼先急转，反应随后传向邻鱼。
              </Interactive.Div>
            </div>
            <div style={{position: 'absolute', top: 83, right: 104, fontFamily: mono, fontSize: 22, color: '#aecad6'}}>
              {count.toLocaleString('en-US')} 条鱼
            </div>
          </Overlay>
          <Wipe />
        </Sequence>
        <Sequence name="粒子拖尾 · 环绕镜头" from={735} durationInFrames={210}>
          <Field shot="reveal" flock={flock} trailLength={length} />
          <Overlay>
            <Masthead label="BAIT BALL / 粒子拖尾" />
            <Interactive.Div name="Reveal subtitle" style={{position: 'absolute', left: 104, bottom: 96, color: '#cfe4ec', fontSize: 33}}>
              拖尾显示鱼群如何分流、交错与回游。
            </Interactive.Div>
          </Overlay>
        </Sequence>
        <Sequence name="结尾 · 三条规则" from={945} durationInFrames={75}>
          <Field shot="ending" flock={flock} trailLength={length} />
          <Overlay>
            <Masthead label="集群运动 / 涌现" />
            <div style={{position: 'absolute', left: 104, top: 411}}>
              <Interactive.Div name="Closing title" style={{letterSpacing: '-0.065em', lineHeight: 1.13, fontSize: 92, fontWeight: 650}}>
                从个体到鱼群
              </Interactive.Div>
              <Interactive.Div name="Closing rules" style={{fontSize: 34, color: '#b5cbd5', marginTop: 28, letterSpacing: '0.12em'}}>
                分离 · 对齐 · 聚合
              </Interactive.Div>
            </div>
          </Overlay>
        </Sequence>
      </Track>
      {sound ? <Audio name="原创声音设计" src={staticFile('audio/bait-ball.wav')} /> : null}
    </AbsoluteFill>
  );
};
