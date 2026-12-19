import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PALETTE} from '../lib/shapes';
import {clamp01, easeOutCubic} from '../lib/timing';

export type CaptionPillProps = {
  text: string;
  visible: boolean;
  /** 0 -> 1 local fade-in/out multiplier */
  opacity?: number;
};

export const CaptionPill: React.FC<CaptionPillProps> = ({
  text,
  visible,
  opacity = 1,
}) => {
  const alpha = clamp01(opacity);
  if (!visible || !text || alpha <= 0.01) return null;

  const lift = (1 - easeOutCubic(alpha)) * 12;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 68,
      }}
    >
      <div
        style={{
          backgroundColor: PALETTE.captionBg,
          color: PALETTE.captionText,
          padding: '14px 36px',
          borderRadius: 14,
          border: '1px solid rgba(255, 255, 255, 0.08)',
          fontFamily:
            '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", -apple-system, sans-serif',
          fontSize: 38,
          fontWeight: 500,
          letterSpacing: '0.04em',
          lineHeight: 1.35,
          opacity: alpha,
          translate: `0px ${lift}px`,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
