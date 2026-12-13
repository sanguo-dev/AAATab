import type { Component } from 'solid-js';

import type { WidgetCell } from './dashboard';

/** 系统小组件的 props：组件只拿得到自己的 cell。 */
export interface WidgetProps {
    cell: WidgetCell;
}

/** 组件占用的格子数（列 × 行）。 */
export interface WidgetGrid {
    w: number;
    h: number;
}

/** 系统小组件的注册项；`id` 和 cell 数据里存的 widget id 对应。 */
export interface WidgetDefinition {
    id: string;
    label: string;
    component: Component<WidgetProps>;
    /** 组件自己声明占几格；不写就是 1×1。只存在于组件定义，不进 cell 数据。 */
    grid?: WidgetGrid;
}
