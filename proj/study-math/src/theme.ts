export const COLORS = {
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
  primeCyan: '#38BDF8',
  primeCyanGlow: 'rgba(56, 189, 248, 0.45)',
  criticalGold: '#FBBF24',
  criticalGoldGlow: 'rgba(251, 191, 36, 0.55)',
  zetaViolet: '#A78BFA',
  zetaVioletGlow: 'rgba(167, 139, 250, 0.45)',
  harmonicGreen: '#34D399',
  harmonicGreenGlow: 'rgba(52, 211, 153, 0.45)',
  poleCoral: '#FB7185',
} as const;

export const FONTS = {
  sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  serif: 'Georgia, "Times New Roman", "Songti SC", serif',
  mono: '"SF Mono", Menlo, Monaco, Consolas, monospace',
} as const;

export const SPRING_SMOOTH = {
  damping: 18,
  stiffness: 110,
  mass: 0.9,
};

export const SPRING_SNAPPY = {
  damping: 14,
  stiffness: 160,
  mass: 0.7,
};
