import { storage } from 'wxt/utils/storage';

import type { DashboardData } from '@/types/dashboard';

import { createDefaultDashboard } from './defaults';

/**
 * 看板数据的持久化条目：`browser.storage.local` 的 `dashboard` 键。
 *
 * 新标签页、设置页（导出/导入）都读写这一条，所以定义放在 lib 里。
 *
 * - `init` 只在存储里还没有这一条时跑一次，种下 `defaults.ts` 的首屏预设；
 *   之后用户删光 / 改掉都算他自己的数据，不会再被种回来。开发环境用的是
 *   同一份数据，不再单独维护一份 dev 种子。
 * - `fallback` 用于「读到了空值」这种异常情况，和首屏保持一致。
 */
export const dashboardItem = storage.defineItem<DashboardData>('local:dashboard', {
    init: () => createDefaultDashboard(),
    fallback: createDefaultDashboard(),
    version: 1,
});
