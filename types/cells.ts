import type { Component } from 'solid-js';

import type { CustomCell, WidgetCell } from './dashboard';

/** 系统小组件的 props：组件只拿得到自己的 cell。 */
export interface WidgetProps {
    cell: WidgetCell;
    /** 拖拽期间为 true：只留图标，不渲染文字。 */
    iconOnly?: boolean;
}

/** 系统小组件的注册项；`id` 和 cell 数据里存的 widget id 对应。 */
export interface WidgetDefinition {
    id: string;
    label: string;
    component: Component<WidgetProps>;
}

/** 自定义 cell 模板的 props。 */
export interface CustomTemplateProps {
    cell: CustomCell;
    /** 拖拽期间为 true：只留图标，不渲染文字。 */
    iconOnly?: boolean;
}

export type CustomTemplate = Component<CustomTemplateProps>;
