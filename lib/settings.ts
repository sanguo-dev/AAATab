import { storage } from 'wxt/utils/storage';

import type { BackgroundSource } from '@/types/background';
import type { CellAlign, LayoutSettings, Settings } from '@/types/settings';

export const DEFAULT_SETTINGS: Settings = {
  displayName: '',
  showClock: true,
  showDate: true,
  showGreeting: true,
  showPageDots: true,
  background: { kind: 'default' },
  layout: {
    align: 'left',
    cellSize: 120,
    gap: 12,
    paddingX: 100,
    paddingTop: 240,
  },
};

/**
 * 排版参数的允许范围。
 *
 * - `cellSize` 96–200：格子里的图标、标题都按 `cellSize / 120` 等比缩放，
 *   所以下限只看标题字号（12px × 0.8 ≈ 10px），再小就不好认了；
 * - `paddingTop` 下限 120：顶部那条留给搜索框，搜索框高 40、垂直居中，
 *   再小就没空间了；
 * - `paddingX` / `gap` 只影响排布，不设下限以外的约束。
 */
export const LAYOUT_LIMITS = {
  cellSize: { min: 96, max: 200, step: 4 },
  gap: { min: 0, max: 48, step: 2 },
  paddingX: { min: 0, max: 400, step: 4 },
  paddingTop: { min: 120, max: 600, step: 4 },
} as const;

export type LayoutNumberKey = keyof typeof LAYOUT_LIMITS;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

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
 * 老版本的 settings 里没有这个字段，用户也可能手改存储，所以缺字段、类型不对、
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

  const align: CellAlign =
    raw.align === 'center' || raw.align === 'right' ? raw.align : DEFAULT_SETTINGS.layout.align;

  return {
    align,
    cellSize: read('cellSize'),
    gap: read('gap'),
    paddingX: read('paddingX'),
    paddingTop: read('paddingTop'),
  };
}

/** 读存储 / 导入备份时用：补齐缺字段、丢掉不认识的形状。 */
export function normalizeSettings(value: unknown): Settings {
  const raw = isRecord(value) ? value : {};
  const readBoolean = (key: 'showClock' | 'showDate' | 'showGreeting' | 'showPageDots') =>
    typeof raw[key] === 'boolean' ? (raw[key] as boolean) : DEFAULT_SETTINGS[key];

  return {
    displayName:
      typeof raw.displayName === 'string' ? raw.displayName : DEFAULT_SETTINGS.displayName,
    showClock: readBoolean('showClock'),
    showDate: readBoolean('showDate'),
    showGreeting: readBoolean('showGreeting'),
    showPageDots: readBoolean('showPageDots'),
    background: isBackgroundSource(raw.background)
      ? raw.background
      : DEFAULT_SETTINGS.background,
    layout: normalizeLayout(raw.layout),
  };
}

export const settingsItem = storage.defineItem<Settings>('local:settings', {
  fallback: DEFAULT_SETTINGS,
  version: 1,
});
