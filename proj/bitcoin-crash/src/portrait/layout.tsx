import React from 'react';
import {AbsoluteFill, Interactive, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, Mask, Rise, glass, ramp, type} from '../visuals';

export const SAFE_LEFT = 104;
export const SAFE_RIGHT = 180;
export const CONTENT_WIDTH = 1080 - SAFE_LEFT - SAFE_RIGHT;
export const SAFE_TOP = 238;
export const SAFE_BOTTOM = 448;

export const PortraitStage: React.FC<{children: React.ReactNode; accent?: string}> = ({children, accent = C.red}) => <AbsoluteFill style={{fontFamily: FONT, color: C.ink, backgroundColor: C.bg}}>
  <AbsoluteFill style={{
    background: `radial-gradient(ellipse at 82% 28%, ${accent}22, transparent 38%), radial-gradient(ellipse at 20% 66%, #14223B, transparent 57%)`,
  }}/>
  <AbsoluteFill style={{
    backgroundImage: 'linear-gradient(#94A3B811 1px, transparent 1px), linear-gradient(90deg, #94A3B811 1px, transparent 1px)',
    backgroundSize: '72px 72px',
    maskImage: 'radial-gradient(ellipse at 55% 46%, #000 7%, transparent 71%)',
  }}/>
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #050814 2%, transparent 32%, transparent 67%, #050814 94%)'}}/>
  {children}
</AbsoluteFill>;

export const Field: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) =>
  <div style={{position: 'absolute', left: SAFE_LEFT, width: CONTENT_WIDTH, top, ...style}}>{children}</div>;

export const PortraitHeading: React.FC<{
  kicker: string; title: React.ReactNode; sub?: string; accent?: string; size?: number;
}> = ({kicker, title, sub, accent = C.red, size = 78}) => <Field top={355}>
  <Rise start={1} dist={12} style={{display: 'flex', gap: 14, alignItems: 'center', color: accent, fontSize: 29, fontWeight: 660, letterSpacing: 2}}>
    <span style={{display: 'block', width: 32, height: 3, borderRadius: 4, background: accent, boxShadow: `0 0 14px ${accent}77`}}/>{kicker}
  </Rise>
  <Mask start={5} style={{...type(size, 780), marginTop: 19}}>{title}</Mask>
  {sub && <Rise start={13} dist={12} style={{fontSize: 36, color: C.muted, lineHeight: 1.35, marginTop: 24}}>{sub}</Rise>}
</Field>;

export const PortraitNote: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 1246}) =>
  <Field top={top}><Rise start={23} dist={8} style={{display: 'flex', alignItems: 'baseline', gap: 12, color: C.muted, fontSize: 29, lineHeight: 1.45, textWrap: 'pretty'}}>
    <span aria-hidden style={{display: 'block', alignSelf: 'flex-start', flex: '0 0 6px', height: 6, marginTop: 18, borderRadius: 6, background: C.muted}}/>{children}
  </Rise></Field>;

export const Stat: React.FC<{
  value: string; label: string; accent?: string; size?: number; start?: number;
}> = ({value, label, accent = C.ink, size = 94, start = 0}) => <Rise start={start} style={{minWidth: 0}}>
  <div style={{...type(size, 760), fontVariantNumeric: 'tabular-nums', color: accent, textShadow: `0 0 36px ${accent}43`}}>{value}</div>
  <div style={{marginTop: 8, fontSize: 31, lineHeight: 1.3, color: C.muted, textWrap: 'pretty'}}>{label}</div>
</Rise>;

export const Card: React.FC<{children: React.ReactNode; accent?: string; style?: React.CSSProperties}> = ({children, accent, style}) =>
  <div style={{...glass(accent, 0.66), borderRadius: 22, ...style}}>{children}</div>;

export const PortraitCaption: React.FC<{text: string; duration: number}> = ({text, duration}) => {
  const frame = useCurrentFrame();
  const lines = text.replace(/(17\.9 亿美元，|科技公司接连警告，|10 个交易日|54,000 美元失守，|卖盘增加 →) ?/u, '$1\n');
  return <Field top={1920 - SAFE_BOTTOM - 128}>
    <div style={{...glass(), overflow: 'hidden', padding: '15px 23px 19px', background: '#080F1FEE', borderRadius: 16}}>
      <Interactive.Div name="字幕" style={{
        color: C.ink, fontFamily: FONT, textAlign: 'center', fontWeight: 620,
        fontSize: 43, lineHeight: 1.13, whiteSpace: 'pre-line', textWrap: 'balance',
        opacity: ramp(frame, 0, 7),
      }}>{lines}</Interactive.Div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 2, width: `${100 * Math.min(1, frame / Math.max(1, duration - 1))}%`, background: C.blue, opacity: 0.7}}/>
    </div>
  </Field>;
};

export const Mono: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.muted}) =>
  <span style={{fontFamily: MONO, color, fontVariantNumeric: 'tabular-nums'}}>{children}</span>;
