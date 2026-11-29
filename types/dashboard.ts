/** 列数。 */
export const GRID_COLUMNS = 12;
/** 单个格子的边长（正方形，120×120）。 */
export const GRID_CELL_SIZE = 120;

export interface GridRect {
    x: number;
    y: number;
    w: number;
    h: number;
}

/**
 * 裁剪框：一个正方形，坐标是相对图标预览框的 0–1 比例。
 *
 * 直接把裁剪框里的那块内容铺满图标槽位，所以 `size` 越小，图标放得越大。
 */
export interface IconCrop {
    /** 裁剪框左上角。 */
    x: number;
    y: number;
    /** 裁剪框边长（0–1）。 */
    size: number;
}

/**
 * 图标的裁剪参数：在方形槽位里旋转、缩放，再用裁剪框取一块。
 *
 * 只有 90° 步进，所以旋转之后图片仍然铺满方块、不会露出空角；
 * 缩放从 1 起（`cover` 已经铺满），只允许放大。
 */
export interface IconTransform {
    /** 旋转角度，0–359。 */
    rotate: number;
    scale: number;
    /** 缺省表示不裁，整张铺满。 */
    crop?: IconCrop;
}

/** 裁剪的缩放范围和步进。 */
export const ICON_SCALE_MIN = 1;
export const ICON_SCALE_MAX = 3;
export const ICON_SCALE_STEP = 0.5;
/** 每次点「旋转」转过的角度。 */
export const ICON_ROTATE_STEP = 90;
/** 裁剪框最小边长（相对整块预览框），再小就没法拖了。 */
export const ICON_CROP_MIN = 0.15;

/**
 * cell 图标只有三种来源：
 * - `favicon`：由 cell 的地址解析站点图标（页面声明的 icon 优先，退到 /favicon.ico）；
 *   带 `url` 时表示用户从候选里挑定了某一张，直接用它，不再自动解析；
 *   带 `transform` 时表示这张图被用户裁剪过，按旋转/缩放铺满方形槽位；
 * - `solid`：纯色块，可以带一段文字（`text`）显示在图标位；
 * - `upload`：用户上传的图片（先占位，选择器和存储都还没做）。
 */
export type IconSource =
    | { kind: 'favicon'; url?: string; transform?: IconTransform }
    | { kind: 'solid'; color: string; text?: string }
    | { kind: 'upload' };

/**
 * cell 只有三种：
 * - `link`：一个链接，图标 + 标题，另有"当前页/新标签打开"；
 * - `widget`：系统提供的小组件，由 `widget` id 决定渲染什么，目前只有时间；
 * - `custom`：自定义 cell，由 `template` id 决定模板，未注册的 id 回退到默认模板。
 *
 * 具体的 id 列表和渲染实现分别放在 `lib/dashboard/cell-kinds.ts` 和
 * `entrypoints/newtab/cells/` 的注册表里；这里只定义存下来的形状。
 */
export type CellKind = 'link' | 'widget' | 'custom';

/** 系统内置小组件 id，例如 `clock`。未实现的 id 会渲染占位，不会被丢弃。 */
export type WidgetId = string;

/** 自定义 cell 的模板 id。 */
export type CustomTemplateId = string;

export interface CellBase {
    id: string;
    title: string;
    icon?: IconSource;
    /** 占用的格子：左上角 x/y，宽高 w/h。y 不设上限，页面会随之增长。 */
    grid: GridRect;
}

export interface LinkCell extends CellBase {
    kind: 'link';
    url: string;
}

export interface WidgetCell extends CellBase {
    kind: 'widget';
    widget: WidgetId;
}

export interface CustomCell extends CellBase {
    kind: 'custom';
    template: CustomTemplateId;
}

export type Cell = LinkCell | WidgetCell | CustomCell;

export interface DashboardPage {
    id: string;
    title: string;
    icon?: IconSource;
    cells: Cell[];
}

export interface DashboardData {
    /** 1 = 旧的 `tiles` + `type` 结构，2 = 当前的 `cells` + `kind` 结构。 */
    schemaVersion: 2;
    activePageId: string;
    pages: DashboardPage[];
}

/** 改 cell 的通用字段；kind 专属字段（url/widget/template）在各自的编辑器里处理。 */
export interface CellPatch {
    title?: string;
    icon?: IconSource;
    grid?: GridRect;
    url?: string;
}

export interface PagePatch {
    title?: string;
    icon?: IconSource;
}
