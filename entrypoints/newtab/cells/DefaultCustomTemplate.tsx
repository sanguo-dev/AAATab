import { Show } from 'solid-js';

import { useSettings } from '@/lib/use-settings';
import type { CustomTemplateProps } from '@/types/cells';
import { GRID_CELL_SIZE } from '@/types/dashboard';

import CellIcon from './CellIcon';

/** 设计基准：120px 的格子里，图标槽位 60、图标 30、标题 12px、内边距 8、间距 6。 */
const BASE = GRID_CELL_SIZE;

/** 默认自定义模板：图标 + 标题，和普通 cell 的外观一致。 */
export default function DefaultCustomTemplate(props: CustomTemplateProps) {
    const { settings } = useSettings();
    const scale = () => settings().layout.cellSize / BASE;
    const slotSize = () => Math.round(60 * scale());
    const iconSize = () => Math.round(30 * scale());
    const titleFont = () => Math.round(12 * scale());
    const titleLine = () => Math.round(16 * scale());
    const titleWidth = () => Math.round(90 * scale());

    return (
        <section
            class="flex h-full w-full flex-col items-center justify-center rounded-3xl text-center backdrop-blur"
            style={`gap: ${Math.round(6 * scale())}px; padding: ${Math.round(8 * scale())}px;`}
            title={props.cell.title}
        >
            {/* data-cell-anchor 取图标本身（不是图标槽位），删除按钮才贴得准。 */}
            <span
                class="grid flex-none place-items-center rounded-2xl text-primary"
                style={`width: ${slotSize()}px; height: ${slotSize()}px;`}
            >
                <span data-cell-anchor class="block">
                    <CellIcon icon={props.cell.icon} size={iconSize()} />
                </span>
            </span>
            {/* 拖拽期间整个网格只留图标，避免文字跟着漂浮。 */}
            <Show when={!props.iconOnly}>
                <span
                    class="block w-full truncate font-medium text-foreground"
                    style={`max-width: ${titleWidth()}px; font-size: ${titleFont()}px; line-height: ${titleLine()}px;`}
                >
                    {props.cell.title}
                </span>
            </Show>
        </section>
    );
}
