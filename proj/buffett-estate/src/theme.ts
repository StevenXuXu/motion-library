/**
 * Monochrome Halftone Newsprint / Zine Design System
 * Directly modeled on the reference 45-degree coarse halftone screenprint aesthetic.
 */
export const HALFTONE_THEME = {
  /** Warm archival newsprint paper base */
  paper: '#F4F2EC',
  /** Bright clean paper highlight */
  paperBright: '#FAF9F5',
  /** Slightly aged secondary panel paper */
  paperMuted: '#EAE7DE',
  /** Pure carbon print ink */
  ink: '#0C0C0C',
  /** Deep charcoal ink for secondary copy */
  inkSoft: '#2E2E2C',
  /** Muted graphite for captions & citations */
  inkMuted: '#5C5B57',
  /** Crisp halftone rule border */
  rule: '#141414',
  /** Hairline divider */
  hairline: 'rgba(12, 12, 12, 0.22)',
} as const;

export const EDITORIAL_FONTS = {
  /** Broadsheet headlines & pull quotes */
  serif:
    '"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", Georgia, "Times New Roman", serif',
  /** Clean readable UI & Chinese subtitles */
  sans:
    '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Helvetica Neue", Arial, sans-serif',
  /** Ticker figures, dates, dispatch issue numbers */
  mono:
    '"SF Mono", "JetBrains Mono", Menlo, Monaco, "Courier New", monospace',
} as const;
