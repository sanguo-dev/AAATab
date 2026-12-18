import type { BackgroundSource } from './background';
import type { LanguagePreference } from './i18n';

/** 主页设置图标停在哪个角。 */
export type SettingsIconCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** 页面栏停在新标签页的哪一侧。 */
export type PageRailSide = 'left' | 'right';

/** 主页格子区域的排版参数，长度单位都是 px。 */
export interface LayoutSettings {
  /** 单个格子的边长（正方形）。 */
  cellSize: number;
  /** 格子之间的横向、纵向间距。 */
  gap: number;
  /** 格子区域距离页面左右两边的距离。 */
  paddingX: number;
  /** 格子区域距离页面顶部的距离。 */
  paddingTop: number;
}

/** 禅模式里时间的显示风格；目前只有默认一种，以后再加。 */
export type ZenClockStyle = 'default';

/** 禅模式的配置：进来后显示什么、怎么显示、什么时候自动进来。 */
export interface ZenSettings {
  /** 打开新标签页时直接进入禅模式。 */
  defaultOn: boolean;
  /** 主页无操作多少秒后自动进入禅模式；0 表示不自动进入。 */
  idleSeconds: number;
  /** 是否显示时间。 */
  showTime: boolean;
  /** 时间风格。 */
  clockStyle: ZenClockStyle;
  /** 12 小时制；false 表示 24 小时制。 */
  hour12: boolean;
  /** 时间是否带秒。 */
  showSeconds: boolean;
  /** 是否显示日期。 */
  showDate: boolean;
  /** 是否显示问候语。 */
  showGreeting: boolean;
}

export interface Settings {
  /** 界面语言；`system` 跟随浏览器 UI 语言。 */
  language: LanguagePreference;
  /** Name shown in the greeting. Empty means "朋友". */
  displayName: string;
  /** 主页设置图标停在哪个角；默认左下。 */
  settingsIconCorner: SettingsIconCorner;
  /** 页面栏停在哪一侧；默认右侧。 */
  pageRailSide: PageRailSide;
  /** 新标签页的背景来源；默认值见 `lib/settings.ts`。 */
  background: BackgroundSource;
  /** 设置页的背景来源；和 `background` 一样独立设置，默认值见 `lib/settings.ts`。 */
  optionsBackground: BackgroundSource;
  /** 主页格子区域的排版；默认值见 `lib/settings.ts`。 */
  layout: LayoutSettings;
  /** 禅模式的配置；默认值见 `lib/settings.ts`。 */
  zen: ZenSettings;
}
