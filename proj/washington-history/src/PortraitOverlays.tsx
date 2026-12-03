import {AbsoluteFill, Interactive, useCurrentFrame} from 'remotion';
import {cameraPose, clamp, fade, projectedLandmark} from './geography';
import {arrivalRippleProgress, outroPinProgress, sampleMusic} from './music';
import type {HistoryProps} from './Overlays';
import {LANDMARKS, SHOTS, TOTAL_FRAMES} from './timeline';

const INK = '#263e3c';
const GOLD = '#a77b42';
const SERIF = '"Songti SC", "Noto Serif CJK SC", "STSong", Georgia, serif';
const SANS = '"PingFang SC", "Microsoft YaHei", sans-serif';

// 1080×1920: all typography stays within x=96…900, y=208…1600.
// Leave 180px for the action rail and 320px for platform captions/navigation.
export const PortraitMapMatte = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'linear-gradient(180deg,#eee9dd 0%,#eee9dd 18%,transparent 32%,transparent 54%,#eee9dd 70%,#eee9dd 100%)'}} />
);

export const PortraitIntroTitle = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fade(frame, SHOTS.intro.duration, 30, 30), color: INK}}>
      <Interactive.Div name="竖版开场英文标题" style={{position: 'absolute', left: 96, top: 364, width: 804, fontFamily: 'Georgia,serif', fontSize: 122, letterSpacing: -5}}>
        Washington<span style={{color: GOLD}}>.</span>
      </Interactive.Div>
      <Interactive.Div name="竖版开场中文标题" style={{position: 'absolute', left: 96, top: 522, width: 804, fontFamily: SERIF, fontSize: 84, letterSpacing: 5}}>
        一座首都的记忆
      </Interactive.Div>
      <Interactive.Div name="竖版开场题记" style={{position: 'absolute', left: 96, top: 1324, width: 804, fontFamily: SANS, fontSize: 44, lineHeight: 1.6, color: '#586f69'}}>
        四座地标，一段跨越世纪的旅程。
      </Interactive.Div>
      <Interactive.Div name="竖版英文题记" style={{position: 'absolute', left: 96, top: 1456, width: 804, fontFamily: 'Georgia,serif', fontSize: 28, fontStyle: 'italic', color: GOLD}}>
        The National Mall &amp; beyond
      </Interactive.Div>
      <div style={{position: 'absolute', left: 96, top: 1276, width: 72, height: 2, background: GOLD}} />
      <div style={{position: 'absolute', left: 96, top: 321, fontFamily: SANS, fontSize: 22, letterSpacing: 5, color: GOLD}}>A JOURNEY THROUGH HISTORY</div>
    </AbsoluteFill>
  );
};

export const PortraitHistoryCardInner = ({title, english, year, event, line1, line2, secondary, source, number, duration}: HistoryProps) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fade(frame, duration, 24, 22), color: INK, fontFamily: SANS, translate: `0 ${(1 - clamp(frame / 28)) * 20}px`}}>
      <div style={{position: 'absolute', left: 96, top: 340, width: 804}}>
        <div style={{fontSize: 23, letterSpacing: 3, color: GOLD, marginBottom: 20}}>{number} / HISTORIC LANDMARK</div>
        <div style={{fontFamily: SERIF, fontSize: 84, lineHeight: 1.2, letterSpacing: 3}}>{title}</div>
        <div style={{fontFamily: 'Georgia,serif', fontSize: 25, letterSpacing: 2, color: '#6f7970', marginTop: 19}}>{english}</div>
      </div>
      <div style={{position: 'absolute', left: 96, top: 1094, width: 804}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 24}}>
          <span style={{fontFamily: 'Georgia,serif', fontSize: 104, lineHeight: 1, letterSpacing: -3, color: GOLD}}>{year}</span>
          <span style={{fontSize: 24, color: '#798278'}}>历史坐标</span>
        </div>
        <div style={{fontFamily: SERIF, fontSize: 40, lineHeight: 1.4, marginTop: 16}}>{event}</div>
        <div style={{height: 1, marginTop: 22, marginBottom: 23, background: '#cfc5ae', width: Math.round(804 * (1 - Math.pow(1 - clamp(frame / 28), 3)))}} />
        <div style={{fontSize: 44, lineHeight: 1.5, color: '#485c55'}}>{line1}<div style={{marginTop: 8}}>{line2}</div></div>
        <div style={{fontSize: 27, lineHeight: 1.4, marginTop: 20, letterSpacing: 1, color: GOLD}}>{secondary}</div>
        <div style={{fontSize: 18, lineHeight: 1.4, marginTop: 14, letterSpacing: 0.5, color: '#798278'}}>{source}</div>
      </div>
    </AbsoluteFill>
  );
};

export const PortraitOutroTitle = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fade(frame - 80, SHOTS.outro.duration - 80, 35, 8), color: INK}}>
      <Interactive.Div name="竖版收尾标题" style={{position: 'absolute', left: 96, top: 370, width: 804, fontFamily: SERIF, fontSize: 64, lineHeight: 1.5, letterSpacing: 3}}>
        历史，仍在这里回响。
      </Interactive.Div>
      <Interactive.Div name="竖版收尾英文" style={{position: 'absolute', left: 96, top: 488, width: 804, fontFamily: 'Georgia,serif', fontSize: 24, letterSpacing: 2, color: GOLD}}>
        FOUR LANDMARKS. ONE LIVING HISTORY.
      </Interactive.Div>
    </AbsoluteFill>
  );
};

export const PortraitAtlasOverlay = ({bgm = true}: {bgm?: boolean}) => {
  const frame = useCurrentFrame();
  const music = sampleMusic(frame, bgm);
  const active = LANDMARKS.findIndex(l => frame >= l.from + 70 && frame < l.from + l.duration);
  const ripple = active < 0 ? null : arrivalRippleProgress(frame, active, bgm, 44);
  const pin = (index: number, opacity: number) => {
    const p = projectedLandmark(frame, index, 1080, 1080, true);
    if (!p.visible || p.x < 120 || p.x > 876 || p.y < 240 || p.y > 740) return null;
    return <div key={index} style={{position: 'absolute', left: p.x - 24, top: p.y + 340 - 54, opacity}}>
      {ripple !== null && active === index && <div style={{position: 'absolute', left: 24, top: 24, width: 48, height: 48, borderRadius: '50%', border: `2px solid rgba(167,123,66,${0.7 * (1 - ripple)})`, translate: '-50% -50%', scale: 1 + ripple * 1.5}} />}
      <div style={{width: 48, height: 48, borderRadius: '50%', background: INK, border: '2px solid #dfc797', color: '#fff9e9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Georgia,serif', fontSize: 23}}>0{index + 1}</div>
      <div style={{height: 16, width: 1, background: GOLD, margin: '0 auto'}} />
    </div>;
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none', color: INK, fontFamily: SANS}}>
      <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 100px 15px rgba(238,233,221,.6)'}} />
      <div style={{position: 'absolute', left: 96, top: 208, width: 804, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <span style={{fontFamily: 'Georgia,serif', fontSize: 29, letterSpacing: 3}}>WASHINGTON, D.C.</span>
        <span style={{fontSize: 25, letterSpacing: 3, color: '#6f7d71'}}>首都历史巡游</span>
        {bgm && <div style={{display: 'flex', alignItems: 'center', gap: 5, height: 25, opacity: fade(frame, TOTAL_FRAMES, 18, 24)}}>{music.bands.map((b, i) => <span key={i} style={{width: 3, height: 5 + b * 20, background: GOLD}} />)}</div>}
      </div>
      <div style={{position: 'absolute', left: 96, top: 270, width: 804, display: 'flex', gap: 16}}>
        {LANDMARKS.map((l, i) => <div key={l.id} style={{flex: 1, borderTop: `2px solid ${frame >= l.from + 90 ? GOLD : '#c7c9b9'}`, paddingTop: 9, fontFamily: 'Georgia,serif', fontSize: 21, color: i === active ? GOLD : '#869180'}}>0{i + 1}</div>)}
      </div>
      <svg width="48" height="66" viewBox="0 0 70 90" style={{position: 'absolute', left: 844, top: 596}}>
        <g transform={`rotate(${-cameraPose(frame).bearing * 180 / Math.PI},35,48)`}>
          <text x="35" y="22" textAnchor="middle" fill={INK} fontFamily="Georgia,serif" fontSize="26">N</text>
          <path d="M35 33 L47 76 L35 67 Z" fill="#7e8d7a" /><path d="M35 33 L23 76 L35 67 Z" fill={INK} />
        </g>
      </svg>
      {active >= 0 && pin(active, clamp((frame - LANDMARKS[active].from - 72) / 20) * clamp((LANDMARKS[active].from + LANDMARKS[active].duration - frame) / 18))}
      {frame >= SHOTS.outro.from + 90 && LANDMARKS.map((_, i) => pin(i, outroPinProgress(frame, i, bgm)))}
      {frame >= SHOTS.outro.from + 90 && <div style={{position: 'absolute', left: 96, top: 1200, width: 804, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 32, rowGap: 34}}>
        {LANDMARKS.map((l, i) => <div key={l.id} style={{opacity: outroPinProgress(frame, i, bgm), borderTop: '1px solid #c7beaa', paddingTop: 18}}>
          <div style={{fontFamily: SERIF, fontSize: 35, whiteSpace: 'nowrap'}}><span style={{fontFamily: 'Georgia,serif', color: GOLD, marginRight: 14}}>0{i + 1}</span>{l.title}</div>
          <div style={{fontFamily: 'Georgia,serif', fontSize: 26, color: GOLD, marginTop: 10}}>{l.year}</div>
        </div>)}
      </div>}
      <div style={{position: 'absolute', left: 96, top: 1576, width: 804, fontSize: 17, letterSpacing: 0.4, color: '#849080', display: 'flex', justifyContent: 'space-between'}}>
        <span>DC GIS / DC OPEN DATA · 建筑艺术化重建</span><span>38°53′ N · 77°02′ W</span>
      </div>
      <div style={{position: 'absolute', left: 96, top: 1624, width: 804, height: 2, background: '#d4cebb'}}><div style={{height: 2, width: `${frame / (TOTAL_FRAMES - 1) * 100}%`, background: GOLD}} /></div>
    </AbsoluteFill>
  );
};
