import {Audio} from '@remotion/media';
import {useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode} from 'react';
import {AbsoluteFill, Interactive, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {drawBall, drawRule, type Shot} from './drawing';
import {clamp, defaultParticleCount, Flock, maximumParticleCount, smooth} from './flock';

export type BaitBallProps = {
  readonly particleCount: number;
  readonly seed: number;
  readonly trailLength: number;
  readonly sound: boolean;
};

const mono = '"SF Mono", "JetBrains Mono", Menlo, monospace';
const sans = '"PingFang SC", "HarmonyOS Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif';

const margin = 112;
const mastheadTop = 78;
const ink = '#02070d';
const text = '#eef8fb';
const soft = '#b3cad5';
const muted = '#8faab8';
const hairline = 'rgba(160,196,210,0.3)';
const accents = {separation: '#f59d86', alignment: '#84d9f3', cohesion: '#8fe8c3'} as const;

// Large type is set light, with a soft falloff from white to pale water blue.
const display = (size: number): CSSProperties => ({
  fontSize: size,
  fontWeight: 300,
  lineHeight: 1.14,
  letterSpacing: '0.05em',
  backgroundImage: 'linear-gradient(180deg, #ffffff 24%, #9fd0e4 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  color: 'transparent',
});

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

// Each line of copy rises into place on its own beat.
const Reveal = ({children, at = 0, style}: {children: ReactNode; at?: number; style?: CSSProperties}) => {
  const frame = useCurrentFrame();
  const enter = smooth(at, at + 22, frame);
  return <div style={{opacity: enter, translate: `0 ${18 * (1 - enter)}px`, ...style}}>{children}</div>;
};

const Overlay = ({children, scrim = 'left'}: {children: ReactNode; scrim?: 'left' | 'bottom' | 'both'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const enter = smooth(1, 17, frame);
  const exit = 1 - smooth(durationInFrames - 9, durationInFrames - 1, frame);
  return (
    <AbsoluteFill style={{opacity: enter * exit, pointerEvents: 'none'}}>
      {/* Quiet the water behind the copy so the type stays effortless to read. */}
      {scrim !== 'bottom' ? (
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(2,7,13,0.74) 0%, rgba(2,7,13,0.4) 27%, rgba(2,7,13,0) 54%)'}} />
      ) : null}
      {scrim !== 'left' ? (
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(2,7,13,0.72) 0%, rgba(2,7,13,0.3) 14%, rgba(2,7,13,0) 32%)'}} />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

const Masthead = ({label}: {label: string}) => (
  <Reveal>
    <div style={{position: 'absolute', left: margin, top: mastheadTop, display: 'flex', gap: 14, alignItems: 'center'}}>
      <div style={{width: 6, height: 6, background: '#9fe6f7', borderRadius: '50%', boxShadow: '0 0 14px #46b6e8'}} />
      <Interactive.Div name="Section label" style={{fontFamily: mono, color: '#9db8c6', fontSize: 16, letterSpacing: '0.24em'}}>
        {label}
      </Interactive.Div>
      <div style={{width: 56, height: 1, background: hairline}} />
    </div>
  </Reveal>
);

const RuleCopy = ({index, english, title, detail, equation, accent}: {
  index: string; english: string; title: string; detail: string; equation: string; accent: string;
}) => (
  <Overlay>
    <Masthead label="BOIDS / 局部规则" />
    <div style={{position: 'absolute', left: margin, top: 338, width: 600}}>
      <Reveal at={4}>
        <div style={{color: accent, fontFamily: mono, fontSize: 18, letterSpacing: '0.24em', marginBottom: 24}}>
          {index} / {english}
        </div>
      </Reveal>
      <Reveal at={8}>
        <Interactive.Div name="Rule title" style={display(96)}>
          {title}
        </Interactive.Div>
      </Reveal>
      <Reveal at={13}>
        <Interactive.Div name="Rule explanation" style={{fontSize: 32, fontWeight: 400, lineHeight: 1.6, marginTop: 26, color: soft, letterSpacing: '0.02em'}}>
          {detail}
        </Interactive.Div>
      </Reveal>
      <Reveal at={18}>
        <div style={{borderLeft: `1px solid ${accent}`, paddingLeft: 20, marginTop: 42, color: accent, fontSize: 20, fontFamily: mono, letterSpacing: '0.02em'}}>
          {equation}
        </div>
      </Reveal>
    </div>
  </Overlay>
);

const Wipe = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return <AbsoluteFill style={{
    background: '#020810',
    opacity: Math.max(1 - smooth(0, 7, frame), smooth(durationInFrames - 8, durationInFrames - 1, frame)) * 0.86,
    pointerEvents: 'none',
  }} />;
};

export const BaitBall = ({particleCount, seed, trailLength, sound}: BaitBallProps) => {
  const count = Number.isFinite(particleCount) ? Math.round(clamp(particleCount, 180, maximumParticleCount)) : defaultParticleCount;
  const length = Number.isFinite(trailLength) ? clamp(trailLength, 0.2, 1.8) : 1;
  const flock = useMemo(() => new Flock(count, seed), [count, seed]);

  return (
    <AbsoluteFill style={{background: ink, color: text, fontFamily: sans, overflow: 'hidden'}}>
      <Track name="镜头">
        <Sequence name="开场 · 粒子饵球" from={0} durationInFrames={150}>
          <Field shot="opening" flock={flock} trailLength={length} />
          <Overlay>
            <Masthead label="集群运动 / 三维模拟" />
            <div style={{position: 'absolute', left: margin, top: 388}}>
              <Reveal at={4}>
                <div style={{fontFamily: mono, color: '#8fd9ec', fontSize: 19, letterSpacing: '0.38em', marginBottom: 24}}>
                  BAIT BALL
                </div>
              </Reveal>
              <Reveal at={8}>
                <Interactive.Div name="Main title" style={display(112)}>
                  粒子饵球
                </Interactive.Div>
              </Reveal>
              <Reveal at={14}>
                <Interactive.Div name="Opening question" style={{fontSize: 33, fontWeight: 400, color: soft, marginTop: 30, letterSpacing: '0.03em'}}>
                  鱼群如何在转向时保持队形？
                </Interactive.Div>
              </Reveal>
            </div>
          </Overlay>
        </Sequence>

        <Sequence name="分离" from={150} durationInFrames={135}>
          <Field shot="separation" flock={flock} trailLength={length} />
          <RuleCopy index="01" english="SEPARATION" title="分离" detail="离得太近，就向外避让。" equation="转向 ∝ 远离近邻" accent={accents.separation} />
          <Wipe />
        </Sequence>
        <Sequence name="对齐" from={285} durationInFrames={135}>
          <Field shot="alignment" flock={flock} trailLength={length} />
          <RuleCopy index="02" english="ALIGNMENT" title="对齐" detail="朝邻居的平均方向游动。" equation="转向 ∝ 邻居平均速度 − 自身速度" accent={accents.alignment} />
          <Wipe />
        </Sequence>
        <Sequence name="聚合" from={420} durationInFrames={135}>
          <Field shot="cohesion" flock={flock} trailLength={length} />
          <RuleCopy index="03" english="COHESION" title="聚合" detail="向附近鱼群的中心靠拢。" equation="转向 ∝ 邻居质心 − 自身位置" accent={accents.cohesion} />
          <Wipe />
        </Sequence>

        <Sequence name="捕食者逼近 · 粒子收拢" from={555} durationInFrames={180}>
          <Field shot="pressure" flock={flock} trailLength={length} />
          <Overlay scrim="bottom">
            <Masthead label="捕食者逼近" />
            <Reveal at={6} style={{position: 'absolute', left: margin, top: 841}}>
              <Interactive.Div name="Pressure subtitle" style={{fontSize: 40, fontWeight: 400, color: text, letterSpacing: '0.03em', textShadow: '0 2px 30px #020609'}}>
                靠近捕食者的鱼先急转，反应随后传向邻鱼。
              </Interactive.Div>
            </Reveal>
            <Reveal at={10} style={{position: 'absolute', top: mastheadTop, right: margin, display: 'flex', alignItems: 'baseline', gap: 10}}>
              <span style={{fontFamily: mono, fontSize: 24, color: '#e2f4f9', letterSpacing: '0.04em'}}>
                {count.toLocaleString('en-US')}
              </span>
              <span style={{fontSize: 15, color: muted, letterSpacing: '0.24em'}}>条鱼</span>
            </Reveal>
          </Overlay>
          <Wipe />
        </Sequence>
        <Sequence name="粒子拖尾 · 环绕镜头" from={735} durationInFrames={210}>
          <Field shot="reveal" flock={flock} trailLength={length} />
          <Overlay scrim="bottom">
            <Masthead label="BAIT BALL / 粒子拖尾" />
            <Reveal at={6} style={{position: 'absolute', left: margin, bottom: 96}}>
              <Interactive.Div name="Reveal subtitle" style={{color: '#cfe4ec', fontSize: 32, fontWeight: 400, letterSpacing: '0.03em'}}>
                拖尾显示鱼群如何分流、交错与回游。
              </Interactive.Div>
            </Reveal>
          </Overlay>
        </Sequence>
        <Sequence name="结尾 · 三条规则" from={945} durationInFrames={75}>
          <Field shot="ending" flock={flock} trailLength={length} />
          <Overlay>
            <Masthead label="集群运动 / 涌现" />
            <div style={{position: 'absolute', left: margin, top: 411}}>
              <Reveal at={4}>
                <div style={{width: 56, height: 1, background: '#7fdcf0', marginBottom: 30}} />
              </Reveal>
              <Reveal at={8}>
                <Interactive.Div name="Closing title" style={display(88)}>
                  从个体到鱼群
                </Interactive.Div>
              </Reveal>
              <Reveal at={14}>
                <Interactive.Div name="Closing rules" style={{fontSize: 30, fontWeight: 400, marginTop: 30, letterSpacing: '0.26em', display: 'flex', alignItems: 'center', gap: 22}}>
                  <span style={{color: accents.separation}}>分离</span>
                  <i style={{width: 3, height: 3, borderRadius: '50%', background: 'rgba(180,210,222,0.6)'}} />
                  <span style={{color: accents.alignment}}>对齐</span>
                  <i style={{width: 3, height: 3, borderRadius: '50%', background: 'rgba(180,210,222,0.6)'}} />
                  <span style={{color: accents.cohesion}}>聚合</span>
                </Interactive.Div>
              </Reveal>
            </div>
          </Overlay>
        </Sequence>
      </Track>
      {sound ? <Audio name="原创声音设计" src={staticFile('audio/bait-ball.wav')} /> : null}
    </AbsoluteFill>
  );
};
