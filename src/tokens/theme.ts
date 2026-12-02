export interface MotionPalette {
  bgDeep: string;
  bgPanel: string;
  bgCard: string;
  borderSubtle: string;
  borderBright: string;
  gridLine: string;
  gridAxis: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentCyan: string;
  accentCyanGlow: string;
  accentGold: string;
  accentGoldGlow: string;
  accentViolet: string;
  accentVioletGlow: string;
  accentGreen: string;
  accentGreenGlow: string;
  accentCoral: string;
}

/**
 * Deep cosmic dark palette optimized for science, math, and technical explainers.
 */
export const DARK_SCIENCE_PALETTE: MotionPalette = {
  bgDeep: '#050814',
  bgPanel: 'rgba(13, 21, 42, 0.78)',
  bgCard: 'rgba(15, 23, 46, 0.86)',
  borderSubtle: 'rgba(148, 163, 184, 0.16)',
  borderBright: 'rgba(148, 163, 184, 0.32)',
  gridLine: 'rgba(148, 163, 184, 0.08)',
  gridAxis: 'rgba(203, 213, 225, 0.45)',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  accentCyan: '#38BDF8',
  accentCyanGlow: 'rgba(56, 189, 248, 0.45)',
  accentGold: '#FBBF24',
  accentGoldGlow: 'rgba(251, 191, 36, 0.55)',
  accentViolet: '#A78BFA',
  accentVioletGlow: 'rgba(167, 139, 250, 0.45)',
  accentGreen: '#34D399',
  accentGreenGlow: 'rgba(52, 211, 153, 0.45)',
  accentCoral: '#FB7185',
};

export const MOTION_FONTS = {
  sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  serif: 'Georgia, "Times New Roman", "Songti SC", serif',
  mono: '"SF Mono", Menlo, Monaco, Consolas, monospace',
} as const;
