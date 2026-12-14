import { createEffect, createSignal } from 'solid-js';

import type { Cell, CellPatch } from '@/types/dashboard';
import type { CatalogItem, CustomIconDraft } from '@/types/drawer';

import { useDashboard } from '../../provider/DashboardProvider';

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
