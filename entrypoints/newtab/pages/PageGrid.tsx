import { Minus } from '@lucide/solid';
import { Show, createEffect, createSignal, onSettled } from 'solid-js';
import { browser } from 'wxt/browser';

import { Button } from '@/components/ui/button';
import { Sortable, SortableItem } from '@/components/ui/sortable';
import { isLinkCell } from '@/lib/dashboard/cellKinds';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { useSettings } from '@/lib/settings';
import type { WidgetGrid } from '@/types/cells';
import { type Cell, type DashboardPage } from '@/types/dashboard';
import type { CellMenuCommand } from '@/types/menu';
import type { CellAlign } from '@/types/settings';

import CellContextMenu from '../cells/CellContextMenu';
import CellView from '../cells/CellView';
import { resolveWidget } from '../widgets';

/** 对齐设置 → grid 的 justify-content。 */
const JUSTIFY: Record<CellAlign, string> = {
    left: 'start',
    center: 'center',
    right: 'end',
};

/** 没有声明 grid 的组件，以及所有 link cell。 */
const DEFAULT_GRID: WidgetGrid = { w: 1, h: 1 };

/** 占几格由组件定义决定；link 永远是 1×1。 */
function gridOf(cell: Cell): WidgetGrid {
    if (cell.kind !== 'widget') return DEFAULT_GRID;
    return resolveWidget(cell.widget)?.grid ?? DEFAULT_GRID;
}

interface PageGridProps {
    page: DashboardPage;
    editing: boolean;
    /** 拖拽排序落定：整页 cells 按新顺序交回来。 */
    onReorder: (cells: Cell[]) => void;
    onRemoveCell: (cellId: string) => void;
    onEditIcon: (cell: Cell) => void;
}

export default function PageGrid(props: PageGridProps) {
    const { settings } = useSettings();
    const layout = () => settings().layout;

    const openInCurrentTab = (cell: Cell) => {
        if (!isLinkCell(cell)) return;
        window.location.assign(cell.url);
    };

    const openInNewTab = (cell: Cell) => {
        if (!isLinkCell(cell)) return;
        void browser.tabs.create({ url: cell.url });
    };

    /** 通用右键菜单的唯一出口：菜单项只发命令，做什么由这里决定。 */
    const runCommand = (cell: Cell, command: CellMenuCommand) => {
        switch (command) {
            case 'open-current':
                openInCurrentTab(cell);
                return;
            case 'open-new':
                openInNewTab(cell);
                return;
            case 'edit-icon':
                props.onEditIcon(cell);
                return;
            case 'delete':
                props.onRemoveCell(cell.id);
                return;
        }
    };

    return (
        <div
            class="flex min-h-full w-full flex-col items-center justify-start"
            style={`padding-top: ${layout().paddingTop}px; padding-inline: ${layout().paddingX}px;`}
        >
            <Sortable
                value={props.page.cells}
                getKey={(cell) => cell.id}
                getLabel={(cell) => cell.title}
                onValueChange={(cells) => props.onReorder(cells)}
                orientation="grid"
                class="grid w-full"
                style={`justify-content: ${JUSTIFY[layout().align]}; gap: ${layout().gap}px; grid-template-columns: repeat(auto-fit, ${layout().cellSize}px); grid-auto-rows: ${layout().cellSize}px;`}
            >
                {(cell) => (
                    <GridCell
                        cell={cell}
                        grid={gridOf(cell)}
                        size={layout().cellSize}
                        editing={props.editing}
                        onRemove={() => props.onRemoveCell(cell.id)}
                        onCommand={(command) => runCommand(cell, command)}
                    />
                )}
            </Sortable>
        </div>
    );
}

interface GridCellProps {
    cell: Cell;
    /** 占几列几行：link 恒为 1×1，组件由自己的定义决定。 */
    grid: WidgetGrid;
    /** 单个格子的边长，只用于测量删除按钮的位置。 */
    size: number;
    editing: boolean;
    onRemove: () => void;
    onCommand: (command: CellMenuCommand) => void;
}

/** 图标在 cell 里的布局位置，单位 px，相对 cell 左上角。 */
interface IconAnchor {
    left: number;
    top: number;
    width: number;
    height: number;
}

function GridCell(props: GridCellProps) {
    let cellRef: HTMLDivElement | undefined;

    const [anchor, setAnchor] = createSignal<IconAnchor>();

    /**
     * 量 cell 里 `[data-cell-anchor]`（图标；时钟是时间文字）的位置。
     *
     * 用 offsetLeft/offsetTop 而不是 getBoundingClientRect：编辑态图标自己正在转，
     * 包围盒会被撑大，量出来按钮就会偏；offset 只反映布局，不受 transform 影响。
     */
    const measureAnchor = () => {
        const cell = cellRef;
        if (!cell) return;

        const icon = cell.querySelector<HTMLElement>('[data-cell-anchor]');
        if (!icon) {
            setAnchor(undefined);
            return;
        }

        let left = icon.offsetLeft;
        let top = icon.offsetTop;
        let parent = icon.offsetParent as HTMLElement | null;
        while (parent && parent !== cell) {
            left += parent.offsetLeft;
            top += parent.offsetTop;
            parent = parent.offsetParent as HTMLElement | null;
        }

        setAnchor({ left, top, width: icon.offsetWidth, height: icon.offsetHeight });
    };

    // 首次渲染后量一次；之后进编辑态、或用户改了格子大小，都重新量一遍。
    onSettled(measureAnchor);

    createEffect(
        () => [props.editing, props.size, props.grid.w, props.grid.h],
        () => measureAnchor(),
    );

    return (
        <SortableItem
            value={props.cell.id}
            class="cursor-grab touch-none select-none data-dragging:cursor-grabbing"
            style={`grid-column: span ${props.grid.w}; grid-row: span ${props.grid.h};`}
            /* 图标区不参与 Carousel 的鼠标拖拽翻页，否则会和 cell 的拖拽排序抢 pointerdown。 */
            data-carousel-no-drag=""
            /* 编辑态标记：CSS 靠它让图标一起摆（见 assets/app.css 的 cell-wiggle）。 */
            data-cell-editing={props.editing ? '' : undefined}
        >
            <div
                ref={cellRef}
                class="relative h-full w-full"
                onClick={(event) => {
                    // 编辑态只抖动、不打开链接；拖拽后的 click 由排序库自己吞掉。
                    if (!props.editing) return;
                    event.preventDefault();
                    event.stopPropagation();
                }}
            >
                <CellContextMenu cell={props.cell} onCommand={props.onCommand}>
                    <div class="h-full w-full" style="container-type: size;">
                        <CellView cell={props.cell} />
                    </div>
                </CellContextMenu>

                {/*
                 * 删除按钮贴在图标的右上角：覆盖层和图标一样大、正好压在图标上，
                 * 两者用同一套 cell-wiggle 关键帧绕各自中心转，所以按钮看起来是
                 * 跟着图标一起摆的。
                 */}
                <Show when={props.editing}>
                    <Show
                        when={anchor()}
                        fallback={
                            <DeleteBadge
                                class="absolute right-4.5 top-4.5 z-40"
                                onRemove={props.onRemove}
                            />
                        }
                    >
                        {(box) => (
                            <div
                                class="cell-wiggle pointer-events-none absolute z-40"
                                style={`left: ${box().left}px; top: ${box().top}px; width: ${box().width}px; height: ${box().height}px;`}
                            >
                                <DeleteBadge
                                    class="pointer-events-auto absolute right-0 top-0 z-40 translate-x-1/2 -translate-y-1/2"
                                    onRemove={props.onRemove}
                                />
                            </div>
                        )}
                    </Show>
                </Show>
            </div>
        </SortableItem>
    );
}

interface DeleteBadgeProps {
    class?: string;
    onRemove: () => void;
}

/** 编辑态的删除按钮：白色圆底、灰色减号。 */
function DeleteBadge(props: DeleteBadgeProps) {
    const { t } = useI18n();

    return (
        <Button
            data-cell-delete
            variant="ghost"
            size="icon-xs"
            class={cn(
                'size-5 rounded-full border-0 bg-white text-neutral-500 shadow-sm',
                'hover:bg-white hover:text-neutral-700',
                props.class,
            )}
            aria-label={t('newtab.cell.deleteAria')}
            onClick={(event) => {
                event.stopPropagation();
                props.onRemove();
            }}
        >
            <Minus size={12} stroke-width={2.5} />
        </Button>
    );
}
