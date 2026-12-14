import { LayoutGrid } from '@lucide/solid';
import { Show, createEffect, createSignal } from 'solid-js';

import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import { useI18n } from '@/lib/i18n';
import type { Cell, CellPatch } from '@/types/dashboard';
import type { CatalogItem, CustomIconDraft } from '@/types/drawer';

import { useDashboard } from '../dashboard/DashboardProvider';
import AddCellDrawer from './AddCellDrawer';
import CustomIconPage from './CustomIconPage';

type DrawerMode = 'add' | 'custom' | 'edit' | null;

const createCellId = () => `cell-${crypto.randomUUID()}`;

/**
 * 抽屉的状态与操作。
 *
 * - `add`：全局右键「添加图标」进来，还没有 cell；
 * - `custom`：抽屉里点「自定义」进来的二级页面；
 * - `edit`：cell 右键「编辑图标」进来，带着那个 cell。
 */
export function useCellDrawer() {
    const { data, addCell, updateCell } = useDashboard();
    const [mode, setMode] = createSignal<DrawerMode>(null);
    const [cell, setCell] = createSignal<Cell | null>(null);

    const openAdd = () => {
        setCell(null);
        setMode('add');
    };

    const openCustom = () => {
        setCell(null);
        setMode('custom');
    };

    /** 二级页面的「返回」：一律回到一级页面，并清掉编辑目标。 */
    const backToCatalog = () => {
        setCell(null);
        setMode('add');
    };

    const openEdit = (target: Cell) => {
        setCell(target);
        setMode('edit');
    };

    const close = () => {
        setMode(null);
        setCell(null);
    };

    const activePage = () => {
        const value = data();
        return value.pages.find((page) => page.id === value.activePageId);
    };

    /** 从抽屉里点一个图标：作为 link cell 加到当前页。 */
    const addLink = (item: CatalogItem) => {
        const page = activePage();
        if (!page) return;

        addCell(page.id, {
            id: createCellId(),
            kind: 'link',
            title: item.title,
            url: item.url,
        });
    };

    /** 「自定义添加」完成：新建一个带图标 / 纯色的 link cell。 */
    const addCustom = (draft: CustomIconDraft) => {
        const page = activePage();
        if (!page || !draft.url) return;

        addCell(page.id, {
            id: createCellId(),
            kind: 'link',
            title: draft.title,
            url: draft.url,
            ...(draft.icon ? { icon: draft.icon } : {}),
        });
        close();
    };

    /** 「编辑图标」完成：改标题 / 图标；链接 cell 顺带改地址。 */
    const saveEdit = (draft: CustomIconDraft) => {
        const target = cell();
        const page = activePage();
        if (!target || !page) return;

        const patch: CellPatch = { title: draft.title };
        if (draft.icon) patch.icon = draft.icon;
        if (target.kind === 'link' && draft.url) patch.url = draft.url;

        updateCell(page.id, target.id, patch);
        close();
    };

    /**
     * 换页时关掉抽屉，避免停在上一个页面的 cell 上。
     *
     * 必须自己判断"页号真的变了"：这个 effect 的 compute 依赖 `data()`，
     * 而添加 / 删除 cell 同样会改 `data()`，回调也会跟着重跑。少了这个判断，
     * 从抽屉里加一个图标就会把抽屉自己关掉。
     */
    let lastPageId = data().activePageId;
    createEffect(
        () => data().activePageId,
        () => {
            const pageId = data().activePageId;
            if (pageId === lastPageId) return;

            lastPageId = pageId;
            close();
        },
    );

    // 正在编辑的 cell 被删掉时一起关上，别留一个已经不存在的对象。
    createEffect(
        () => {
            if (mode() !== 'edit') return;
            const target = cell();
            if (!target) return;
            const page = activePage();
            return {
                exists: page?.cells.some((item) => item.id === target.id) ?? false,
            };
        },
        (state) => {
            if (state && !state.exists) close();
        },
    );

    return {
        mode,
        cell,
        isOpen: () => mode() !== null,
        openAdd,
        openCustom,
        backToCatalog,
        openEdit,
        close,
        addLink,
        addCustom,
        saveEdit,
    };
}

export type CellDrawerController = ReturnType<typeof useCellDrawer>;

/**
 * 新标签页的抽屉：把「添加图标」和「自定义 / 编辑图标」组合在一个组件里。
 * 状态、添加 / 编辑、换页和 cell 被删时的收尾都在 `useCellDrawer`。
 */
export default function CellDrawer(props: { drawer: CellDrawerController }) {
    const { t } = useI18n();
    const drawer = props.drawer;

    return (
        <Drawer
            side="right"
            open={drawer.isOpen()}
            onOpenChange={(open) => {
                if (!open) drawer.close();
            }}
        >
            <DrawerContent class="h-dvh max-h-dvh w-96 bg-background">
                <DrawerHeader class={drawer.mode() === 'add' ? 'pb-2' : 'sr-only'}>
                    <DrawerTitle class="flex items-center gap-2">
                        {/* 28px 的占位和二级页面的返回键同宽，两个页面的标题才能对齐。 */}
                        <span class="grid size-7 place-items-center">
                            <LayoutGrid size={16} class="text-muted-foreground" />
                        </span>
                        <span>
                            {drawer.mode() === 'edit'
                                ? t('newtab.drawer.editTitle')
                                : t('newtab.drawer.addTitle')}
                        </span>
                    </DrawerTitle>
                </DrawerHeader>

                <Show when={drawer.mode() === 'add'}>
                    <AddCellDrawer onAddLink={drawer.addLink} onCustom={drawer.openCustom} />
                </Show>

                <Show when={drawer.mode() === 'custom'}>
                    <CustomIconPage
                        mode="add"
                        onBack={drawer.backToCatalog}
                        onSubmit={drawer.addCustom}
                    />
                </Show>

                <Show when={drawer.mode() === 'edit'}>
                    <Show
                        when={drawer.cell()}
                        fallback={
                            <div class="min-h-0 flex-1 p-4 text-sm text-muted-foreground">
                                {t('newtab.drawer.missingCell')}
                            </div>
                        }
                    >
                        {(cell) => (
                            <CustomIconPage
                                mode="edit"
                                cell={cell()}
                                onBack={drawer.backToCatalog}
                                onSubmit={drawer.saveEdit}
                            />
                        )}
                    </Show>
                </Show>
            </DrawerContent>
        </Drawer>
    );
}
