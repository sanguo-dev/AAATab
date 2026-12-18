import { storage } from 'wxt/utils/storage';

import { isRecord } from '@/lib/utils';
import type { BackgroundSource } from '@/types/background';
import type {
  LayoutSettings,
  PageRailSide,
  Settings,
  SettingsIconCorner,
  ZenClockStyle,
  ZenSettings,
} from '@/types/settings';

export const DEFAULT_SETTINGS: Settings = {
  language: 'system',
  displayName: '',
  settingsIconCorner: 'bottom-left',
  pageRailSide: 'right',
  background: { kind: 'default' },
  optionsBackground: { kind: 'default' },
  layout: {
    cellSize: 120,
    gap: 12,
    paddingX: 100,
    paddingTop: 240,
  },
  zen: {
    defaultOn: false,
    idleSeconds: 0,
    showTime: true,
    clockStyle: 'default',
    hour12: false,
    showSeconds: true,
    showDate: true,
    showGreeting: true,
  },
};

/**
 * 排版参数的允许范围。
 *
 * - `cellSize` 96–200：格子里的图标、标题都按 `cellSize / 120` 等比缩放，
 *   所以下限只看标题字号（12px × 0.8 ≈ 10px），再小就不好认了；
 * - `paddingTop` 下限 120：顶部那条留给搜索框，搜索框高 40、垂直居中，
 *   再小就没空间了；
 * - `paddingX` 下限 100：主页左右至少各留 100px，再小格子和页面边缘就贴上了；
 * - `gap` 只影响排布，不设下限以外的约束。
 */
export const LAYOUT_LIMITS = {
  cellSize: { min: 96, max: 200, step: 4 },
  gap: { min: 0, max: 48, step: 2 },
  paddingX: { min: 100, max: 400, step: 4 },
  paddingTop: { min: 120, max: 600, step: 4 },
} as const;

export type LayoutNumberKey = keyof typeof LAYOUT_LIMITS;

/** 设置图标可停的四个角，同时也是存储校验的白名单。 */
export const SETTINGS_ICON_CORNERS: readonly SettingsIconCorner[] = [
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];

/** 页面栏可停的两侧，同时也是存储校验的白名单。 */
export const PAGE_RAIL_SIDES: readonly PageRailSide[] = ['left', 'right'];

/** 主页空闲多少秒后自动进入禅模式；0 表示关闭。 */
export const ZEN_IDLE_LIMIT = { min: 0, max: 600, step: 10 } as const;

function isSettingsIconCorner(value: unknown): value is SettingsIconCorner {
  return SETTINGS_ICON_CORNERS.includes(value as SettingsIconCorner);
}

function isPageRailSide(value: unknown): value is PageRailSide {
  return PAGE_RAIL_SIDES.includes(value as PageRailSide);
}

/** 背景来源的轻量校验：只认已知 kind 和它必需的字段。 */
function isBackgroundSource(value: unknown): value is BackgroundSource {
  if (!isRecord(value)) return false;

  switch (value.kind) {
    case 'default':
      return true;
    case 'solid':
      return typeof value.color === 'string';
    case 'bing':
      return value.market === undefined || typeof value.market === 'string';
    case 'url':
      return typeof value.url === 'string';
    case 'upload':
      return typeof value.ref === 'string';
    default:
      return false;
  }
}

/**
 * 把存储里读到的 layout 修成合法值。
 *
 * 设置可能来自导入的备份，存储也可能被手改，所以缺字段、类型不对、
 * 超出范围都在这里兜住，渲染层可以直接信。
 */
export function normalizeLayout(value: unknown): LayoutSettings {
  const raw = isRecord(value) ? value : {};

  const read = (key: LayoutNumberKey): number => {
    const next = raw[key];
    const { min, max } = LAYOUT_LIMITS[key];
    if (typeof next !== 'number' || !Number.isFinite(next)) {
      return DEFAULT_SETTINGS.layout[key];
    }
    return Math.min(max, Math.max(min, Math.round(next)));
  };

  return {
    cellSize: read('cellSize'),
    gap: read('gap'),
    paddingX: read('paddingX'),
    paddingTop: read('paddingTop'),
  };
}

/** 禅模式配置的容错：缺字段用默认值，秒数夹到范围内。 */
export function normalizeZen(value: unknown): ZenSettings {
  const raw = isRecord(value) ? value : {};
  const readBoolean = (
    key: 'defaultOn' | 'showTime' | 'hour12' | 'showSeconds' | 'showDate' | 'showGreeting',
  ) => (typeof raw[key] === 'boolean' ? (raw[key] as boolean) : DEFAULT_SETTINGS.zen[key]);

  const seconds = raw.idleSeconds;
  const idleSeconds =
    typeof seconds === 'number' && Number.isFinite(seconds)
      ? Math.min(ZEN_IDLE_LIMIT.max, Math.max(ZEN_IDLE_LIMIT.min, Math.round(seconds)))
      : DEFAULT_SETTINGS.zen.idleSeconds;

  // 目前只有默认风格；以后加风格时在这里做白名单。
  const clockStyle: ZenClockStyle = 'default';

  return {
    defaultOn: readBoolean('defaultOn'),
    idleSeconds,
    showTime: readBoolean('showTime'),
    clockStyle,
    hour12: readBoolean('hour12'),
    showSeconds: readBoolean('showSeconds'),
    showDate: readBoolean('showDate'),
    showGreeting: readBoolean('showGreeting'),
  };
}

/** 读存储 / 导入备份时用：补齐缺字段、丢掉不认识的形状。 */
export function normalizeSettings(value: unknown): Settings {
  const raw = isRecord(value) ? value : {};

  return {
    language:
      raw.language === 'zh-CN' || raw.language === 'en' || raw.language === 'system'
        ? raw.language
        : DEFAULT_SETTINGS.language,
    displayName:
      typeof raw.displayName === 'string' ? raw.displayName : DEFAULT_SETTINGS.displayName,
    settingsIconCorner: isSettingsIconCorner(raw.settingsIconCorner)
      ? raw.settingsIconCorner
      : DEFAULT_SETTINGS.settingsIconCorner,
    pageRailSide: isPageRailSide(raw.pageRailSide)
      ? raw.pageRailSide
      : DEFAULT_SETTINGS.pageRailSide,
    background: isBackgroundSource(raw.background)
      ? raw.background
      : DEFAULT_SETTINGS.background,
    optionsBackground: isBackgroundSource(raw.optionsBackground)
      ? raw.optionsBackground
      : DEFAULT_SETTINGS.optionsBackground,
    layout: normalizeLayout(raw.layout),
    zen: normalizeZen(raw.zen),
  };
}

export const settingsItem = storage.defineItem<Settings>('local:settings', {
  fallback: DEFAULT_SETTINGS,
});
