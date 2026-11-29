import { storage } from 'wxt/utils/storage';

import type { CellAlign, LayoutSettings, Settings } from '@/types/settings';

export const DEFAULT_SETTINGS: Settings = {
  displayName: '',
  showClock: true,
  showDate: true,
  showGreeting: true,
  showPageDots: true,
  background: { kind: 'default' },
  layout: {
    align: 'center',
    cellSize: 120,
    gap: 12,
    paddingX: 100,
    paddingTop: 240,
  },
};

/**
 * 排版参数的允许范围。
 *
 * `cellSize` 的下限是 96：格子里的图标槽位固定 60px，再加上标题和间距，
 * 再小内容就会溢出格子；以后要把图标也做成跟着缩放的，才可以往下放。
 * `paddingTop` 默认 240，是为了让格子落在搜索框下面（搜索框固定在 120px 处）。
 */
export const LAYOUT_LIMITS = {
  cellSize: { min: 96, max: 200, step: 4 },
  gap: { min: 0, max: 48, step: 2 },
  paddingX: { min: 0, max: 400, step: 4 },
  paddingTop: { min: 0, max: 600, step: 4 },
} as const;

export type LayoutNumberKey = keyof typeof LAYOUT_LIMITS;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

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
    raw.align === 'left' || raw.align === 'right' ? raw.align : 'center';

  return {
    align,
    cellSize: read('cellSize'),
    gap: read('gap'),
    paddingX: read('paddingX'),
    paddingTop: read('paddingTop'),
  };
}

export const settingsItem = storage.defineItem<Settings>('local:settings', {
  fallback: DEFAULT_SETTINGS,
  version: 1,
});
