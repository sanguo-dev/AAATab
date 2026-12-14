import type { SystemWidgetId } from '@/lib/dashboard/cellKinds';
import type { WidgetDefinition } from '@/types/cells';

import ClockWidget from '../components/widgets/ClockWidget';

/**
 * 系统小组件注册表。`SYSTEM_WIDGET_IDS` 里列的 id 都应该在这里有实现；
 * 数据里出现未知 id 时，WidgetCell 渲染占位而不是报错。
 */
const WIDGETS = {
    clock: { id: 'clock', label: '时间', component: ClockWidget },
} satisfies Record<SystemWidgetId, WidgetDefinition>;

export function resolveWidget(id: string): WidgetDefinition | undefined {
    return WIDGETS[id as SystemWidgetId];
}
