import type { BackgroundSource } from './background';

/** 主页格子的水平对齐：整行从左 / 居中 / 从右排。 */
export type CellAlign = 'left' | 'center' | 'right';

/** 主页格子区域的排版参数，长度单位都是 px。 */
export interface LayoutSettings {
  /** 整行格子从左、居中还是从右开始排。 */
  align: CellAlign;
  /** 单个格子的边长（正方形）。 */
  cellSize: number;
  /** 格子之间的横向、纵向间距。 */
  gap: number;
  /** 格子区域距离页面左右两边的距离。 */
  paddingX: number;
  /** 格子区域距离页面顶部的距离。 */
  paddingTop: number;
}

export interface Settings {
  /** Name shown in the greeting. Empty means "朋友". */
  displayName: string;
  showClock: boolean;
  showDate: boolean;
  showGreeting: boolean;
  showPageDots: boolean;
  /** 新标签页的背景来源；默认值见 `lib/settings.ts`。 */
  background: BackgroundSource;
  /** 主页格子区域的排版；默认值见 `lib/settings.ts`。 */
  layout: LayoutSettings;
}
