import { Show } from 'solid-js';

import { useSettings } from '@/lib/use-settings';
import { GRID_CELL_SIZE, type LinkCell as LinkCellData } from '@/types/dashboard';

import CellIcon from './CellIcon';

/** 设计基准：120px 的格子里，图标 60、标题 12px / 20px、内边距 8、间距 4。 */
const BASE = GRID_CELL_SIZE;

/** link 类 cell：图标 + 标题，链接本身不显示。 */
export default function LinkCell(props: { cell: LinkCellData; iconOnly?: boolean }) {
    const { settings } = useSettings();
    /** 格子大小相对设计基准的比例，图标 / 字号 / 间距都按它等比缩放。 */
    const scale = () => settings().layout.cellSize / BASE;
    const iconSize = () => Math.round(60 * scale());
    const titleFont = () => Math.round(12 * scale());
    const titleHeight = () => Math.round(20 * scale());
    const titleWidth = () => Math.round(90 * scale());

    return (
        <a
            class="flex h-full w-full flex-col items-center justify-center rounded-3xl text-center transition-colors"
            style={`gap: ${Math.round(4 * scale())}px; padding: ${Math.round(8 * scale())}px;`}
            href={props.cell.url}
            target="_blank"
            rel="noreferrer"
            title={props.cell.title}
        >
            {/* data-cell-anchor：编辑态量它来决定删除按钮贴在哪个角。 */}
            <span
                data-cell-anchor
                class="grid flex-none place-items-center text-primary"
                style={`width: ${iconSize()}px; height: ${iconSize()}px;`}
            >
                <CellIcon icon={props.cell.icon} url={props.cell.url} size={iconSize()} />
            </span>
            {/* 拖拽期间整个网格只留图标，避免文字跟着漂浮。 */}
            <Show when={!props.iconOnly}>
                <span
                    class="block truncate font-medium text-foreground"
                    style={`width: ${titleWidth()}px; height: ${titleHeight()}px; margin-top: ${Math.round(8 * scale())}px; font-size: ${titleFont()}px; line-height: ${titleHeight()}px;`}
                >
                    {props.cell.title}
                </span>
            </Show>
        </a>
    );
}
