/**
 * 预设色板。solid-ui 带 color-picker，但 `components/ui` 里没有对应的源码组件，
 * 所以按约定给一排固定颜色，不引第三方色板。
 */

/** 强调色：抽屉里的纯色图标用，背景页也复用这一组。 */
export const ACCENT_COLORS = [
    '#4f8cff',
    '#22c55e',
    '#f59e0b',
    '#ef4444',
    '#a855f7',
    '#06b6d4',
    '#ec4899',
    '#64748b',
] as const;

/** 背景页另外给的一排深色，和主题里的近黑底色同一套明度。 */
const SURFACE_COLORS = ['#060810', '#0b1119', '#101722', '#172436', '#1e293b'] as const;

export const BACKGROUND_COLORS = [...SURFACE_COLORS, ...ACCENT_COLORS] as const;
