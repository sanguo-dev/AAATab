import type { JSX } from '@solidjs/web';
import { For } from 'solid-js';

import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { useI18n, type MessageKey } from '@/lib/i18n';
import type { Cell, CellKind } from '@/types/dashboard';
import type { CellMenuCommand } from '@/types/menu';

interface CellMenuEntry {
    command: CellMenuCommand;
    labelKey: MessageKey;
    variant?: 'destructive';
}

/** 每种 cell 各自多出来的菜单项。 */
const KIND_ENTRIES: Record<CellKind, CellMenuEntry[]> = {
    link: [
        { command: 'open-current', labelKey: 'newtab.cell.openCurrent' },
        { command: 'open-new', labelKey: 'newtab.cell.openNew' },
        { command: 'edit-icon', labelKey: 'newtab.cell.editIcon' },
    ],
    // 小组件由系统渲染，没有链接可打开，也没有自己的图标可编辑。
    widget: [],
    custom: [{ command: 'edit-icon', labelKey: 'newtab.cell.editIcon' }],
};

/** 通用菜单项：所有 cell 都有。 */
const COMMON_ENTRIES: CellMenuEntry[] = [
    { command: 'delete', labelKey: 'newtab.cell.delete', variant: 'destructive' },
];

/**
 * 通用右键菜单模型 = 该 kind 专属项 + 通用项。
 * 加一种 cell 只需要在这里补一条 `KIND_ENTRIES`，渲染层不用改。
 */
function buildCellMenu(cell: Cell): CellMenuEntry[] {
    return [...KIND_ENTRIES[cell.kind], ...COMMON_ENTRIES];
}

interface CellContextMenuProps {
    cell: Cell;
    onCommand: (command: CellMenuCommand) => void;
    children: JSX.Element;
}

/**
 * 通用的 cell 右键菜单：内容来自 `buildCellMenu`，这里只负责把菜单项渲染出来。
 */
export default function CellContextMenu(props: CellContextMenuProps) {
    const { t } = useI18n();

    return (
        <ContextMenu>
            <ContextMenuTrigger
                data-cell-menu
                class="block h-full w-full"
                onContextMenu={(event) => event.stopPropagation()}
            >
                {props.children}
            </ContextMenuTrigger>
            {/*
             * 弹层必须挂到 body 上。UI SDK 在支持 top layer 的浏览器里默认不传
             * container，弹层就留在原地渲染（只是显示在顶层），DOM 上仍是 cell 的
             * 子节点 —— 点菜单项时的 pointerdown 会冒泡到 cell，触发拖拽并把
             * pointerup 误判成"点了链接"，导致整页跳转。
             */}
            <ContextMenuContent container={document.body}>
                <For each={buildCellMenu(props.cell)}>
                    {(entry) => (
                        <ContextMenuItem
                            variant={entry.variant}
                            onSelect={() => props.onCommand(entry.command)}
                        >
                            {t(entry.labelKey)}
                        </ContextMenuItem>
                    )}
                </For>
            </ContextMenuContent>
        </ContextMenu>
    );
}
