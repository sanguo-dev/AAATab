import { Minus } from '@lucide/solid';
import {
    closestCenter,
    createDragContext,
    createSortable,
    type DragContextReturn,
} from '@solid-primitives/drag-drop';
import { For, Show, createEffect, createSignal, onSettled } from 'solid-js';
import { browser } from 'wxt/browser';

import { Button } from '@/components/ui/button';
import { isLinkCell } from '@/lib/dashboard/cell-kinds';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { useSettings } from '@/lib/use-settings';
import { type Cell, type DashboardPage } from '@/types/dashboard';
import type { CellMenuCommand } from '@/types/menu';
import type { CellAlign } from '@/types/settings';

import CellContextMenu from './cells/CellContextMenu';
import CellView from './cells/CellView';

/** 对齐设置 → flex 的 justify-content。 */
const JUSTIFY: Record<CellAlign, string> = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
};

/** 指针位移小于这个值就当作点击，而不是拖拽。 */
const CLICK_SLOP = 6;

interface PageGridProps {
    page: DashboardPage;
    editing: boolean;
    onReorderCell: (cellId: string, toIndex: number) => void;
    onRemoveCell: (cellId: string) => void;
    onEditIcon: (cell: Cell) => void;
}

export default function PageGrid(props: PageGridProps) {
    const { settings } = useSettings();
    const layout = () => settings().layout;
    /** 单个格子的尺寸由设置决定；图标本身还是固定大小，格子只负责外框。 */
    const cellBox = () => `width: ${layout().cellSize}px; height: ${layout().cellSize}px;`;

    let ctx!: DragContextReturn;
    const [dragActive, setDragActive] = createSignal(false);
    ctx = createDragContext({
        collisionDetection: closestCenter,
        onDragStart: () => {
            setDragActive(false);
        },
        onDragMove: (_item, transform) => {
            if (Math.hypot(transform.x, transform.y) > CLICK_SLOP) setDragActive(true);
        },
        onDragEnd: (item, over) => {
            setDragActive(false);
            if (!over) return;

            const transform = ctx.transform();
            const moved = !!transform && Math.hypot(transform.x, transform.y) > CLICK_SLOP;
            if (!moved) return;

            const toIndex = props.page.cells.findIndex((cell) => cell.id === over.id);
            if (toIndex < 0) return;

            props.onReorderCell(String(item.id), toIndex);
        },
        onDragCancel: () => {
            setDragActive(false);
        },
    });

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
        <ctx.Provider>
            <div
                class="flex min-h-full w-full flex-col items-center justify-start"
                style={`padding-top: ${layout().paddingTop}px; padding-inline: ${layout().paddingX}px;`}
            >
                <div
                    class="relative flex w-full select-none flex-wrap items-center"
                    style={`justify-content: ${JUSTIFY[layout().align]}; gap: ${layout().gap}px;`}
                >
                    <Show when={dragActive()}>
                        <div
                            class="pointer-events-none absolute inset-0 z-0 flex flex-wrap items-center"
                            style={`justify-content: ${JUSTIFY[layout().align]}; gap: ${layout().gap}px;`}
                            aria-hidden="true"
                        >
                            <For each={props.page.cells}>
                                {() => (
                                    <div
                                        class="flex-none rounded-3xl border border-foreground/10 bg-foreground/5"
                                        style={cellBox()}
                                    />
                                )}
                            </For>
                        </div>
                    </Show>

                    <For each={props.page.cells}>
                        {(cell) => (
                            <SortableCell
                                cell={cell}
                                size={layout().cellSize}
                                editing={props.editing}
                                dragActive={dragActive}
                                onRemove={() => props.onRemoveCell(cell.id)}
                                onCommand={(command) => runCommand(cell, command)}
                            />
                        )}
                    </For>
                </div>
            </div>
        </ctx.Provider>
    );
}

interface SortableCellProps {
    cell: Cell;
    /** 格子边长，来自主页布局设置。 */
    size: number;
    editing: boolean;
    dragActive: () => boolean;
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

function SortableCell(props: SortableCellProps) {
    const sortable = createSortable(props.cell.id, props.cell);
    let cellRef: HTMLDivElement | undefined;
    let swallowClick = false;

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
        () => [props.editing, props.size],
        () => measureAnchor(),
    );

    const dragging = () => props.dragActive() && sortable.isDragging();

    const style = () => {
        const transform = sortable.transform();
        const parts = [`width: ${props.size}px; height: ${props.size}px`, 'position: relative'];

        if (transform && dragging()) {
            parts.push(
                `transform: translate3d(${transform.x}px, ${transform.y}px, 0)`,
                'z-index: 30',
            );
        }

        return parts.join(';');
    };

    const startPoint = { x: 0, y: 0 };
    /** 这次按下是否真的落在链接上：只有它才允许在 pointerup 里补跳转。 */
    let startedOnLink = false;

    const handlePointerDown = (event: PointerEvent) => {
        swallowClick = false;
        startPoint.x = event.clientX;
        startPoint.y = event.clientY;

        const target = event.target;
        startedOnLink =
            isLinkCell(props.cell) && target instanceof Element && !!target.closest('a[href]');
    };

    const handlePointerUp = (event: PointerEvent) => {
        // 只处理左键：右键归菜单，中键交给 <a> 自己的新标签行为，否则会开两个。
        if (event.button !== 0) return;
        if (!sortable.isDragging()) return;

        const transform = sortable.transform();
        const moved =
            (!!transform && Math.hypot(transform.x, transform.y) > CLICK_SLOP) ||
            Math.hypot(event.clientX - startPoint.x, event.clientY - startPoint.y) > CLICK_SLOP;

        // 拖拽结束后的 click 要吞掉，避免打开链接。
        swallowClick = true;
        if (moved || props.editing) return;

        // 库在 pointerdown 上调了 preventDefault，链接的点开由这里补回来。
        // 只有按下时确实在链接上才算；弹层、按钮等子节点上的 pointerup 不跳转。
        if (!startedOnLink) return;

        const cell = props.cell;
        if (!isLinkCell(cell)) return;

        event.preventDefault();

        // 主页图标默认新标签打开；要留在当前页走右键菜单的「当前页打开」。
        void browser.tabs.create({ url: cell.url });
    };

    const handleClick = (event: MouseEvent) => {
        event.stopPropagation();
        if (props.editing || swallowClick) {
            event.preventDefault();
            swallowClick = false;
        }
    };

    return (
        <div
            ref={(element) => {
                cellRef = element;
            }}
            class="relative flex-none"
            style={style()}
            /* 图标区不参与 Carousel 的鼠标拖拽翻页，否则会和 cell 的拖拽排序抢 pointerdown。 */
            data-carousel-no-drag=""
            /* 编辑态标记：CSS 靠它让图标一起摆（见 assets/app.css 的 cell-wiggle）。 */
            data-cell-editing={props.editing ? '' : undefined}
        >
            {/*
             * 拖拽监听器只挂在这个内层元素上（拖拽库用的是原生 pointerdown）。
             * 删除按钮是它的兄弟节点而不是子节点：Solid 的 pointerdown 是委托到
             * document 的，按钮上的 stopPropagation 会比拖拽库晚执行，放在里面
             * 就会先开始拖拽、把按钮的 click 吞掉，表现为"点删除没反应"。
             */}
            <div
                ref={sortable.ref}
                class={`h-full w-full cursor-grab touch-none ${
                    dragging() ? 'z-30 cursor-grabbing' : ''
                }`}
                onClick={handleClick}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
            >
                <Show when={props.dragActive() && sortable.isActiveDropzone()}>
                    <div
                        class="pointer-events-none absolute inset-0 z-20 rounded-3xl border-2 border-dashed border-primary/60 bg-primary/10"
                        aria-hidden="true"
                    />
                </Show>

                <CellContextMenu cell={props.cell} onCommand={props.onCommand}>
                    <div class="h-full w-full" style="container-type: size;">
                        <CellView cell={props.cell} iconOnly={props.dragActive()} />
                    </div>
                </CellContextMenu>
            </div>

            {/*
             * 删除按钮贴在图标的右上角：覆盖层和图标一样大、正好压在图标上，
             * 两者用同一套 cell-wiggle 关键帧绕各自中心转，所以按钮看起来是
             * 跟着图标一起摆的。
             *
             * 拖拽时 cell 只剩图标、布局会变，按钮先藏起来；这里用 visibility
             * 而不是卸载元素——卸载再挂回来会让动画从头开始，和图标错开相位。
             */}
            <Show when={props.editing}>
                <Show
                    when={anchor()}
                    fallback={
                        <DeleteBadge
                            class={cn(
                                'absolute right-4.5 top-4.5 z-40',
                                props.dragActive() && 'invisible',
                            )}
                            onRemove={props.onRemove}
                        />
                    }
                >
                    {(box) => (
                        <div
                            class={cn(
                                'cell-wiggle pointer-events-none absolute z-40',
                                props.dragActive() && 'invisible',
                            )}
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
